import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode, Ref } from 'react'
import { Surface } from '../art/raster.ts'
import { SCENES } from '../scenes/index.ts'
import type { SceneName } from '../scenes/index.ts'
import { goldenHour } from '../scenes/common.ts'
import type { Hotspot, Scene } from '../scenes/types.ts'

export interface Inset {
  top: number
  right: number
  bottom: number
  left: number
}
export interface StageHandle {
  /** walk the hero to a place on the map; returns seconds needed */
  walk(to: string): number
  /** play the "press start" departure */
  start(): void
}

/** Device pixels per art pixel. Always a whole number, so every pixel matches. */
export function chooseScale(cssW: number, cssH: number, dpr: number) {
  const dw = cssW * dpr
  const dh = cssH * dpr
  const ratio = cssW < 700 ? dw / 212 : Math.min(dw / 460, dh / 262)
  let s = Math.max(1, Math.floor(ratio + 0.4))
  while (s > 1 && dw / s < 200) s--
  return s
}

const STILL = 12 // the moment shown when motion is reduced

interface Props {
  name: SceneName
  sheet: Surface
  inset: Inset
  reduced: boolean
  collected: ReadonlySet<string>
  golden: boolean
  at?: string
  label: string
  onHotspot: (id: string, el: HTMLElement) => void
  overlay?: (anchors: Scene['anchors'], cssPerPx: number, height: number) => ReactNode
  ref?: Ref<StageHandle>
}

export function PixelStage({ name, sheet, inset, reduced, collected, golden, at, label, onHotspot, overlay, ref }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0, dpr: 1 })

  useLayoutEffect(() => {
    const el = host.current!
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight, dpr: window.devicePixelRatio || 1 }
      setSize((p) => (p.w === next.w && p.h === next.h && p.dpr === next.dpr ? p : next))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const scale = size.w ? chooseScale(size.w, size.h, size.dpr) : 1
  const W = Math.ceil((size.w * size.dpr) / scale)
  const H = Math.ceil((size.h * size.dpr) / scale)
  const k = scale / size.dpr // css pixels per art pixel
  const fx = Math.round(inset.left / k)
  const fy = Math.round(inset.top / k)
  const fw = W - fx - Math.round(inset.right / k)
  const fh = H - fy - Math.round(inset.bottom / k)

  // `at` only matters when the map is first built, not on every change
  const atRef = useRef(at)
  atRef.current = at
  const scene = useMemo(
    () => (size.w && size.h ? SCENES[name]({ w: W, h: H, focus: { x: fx, y: fy, w: fw, h: fh }, sheet, at: atRef.current }) : null),
    [name, sheet, W, H, fx, fy, fw, fh, size.w, size.h],
  )

  const live = useRef({ collected, golden, hover: null as string | null, started: null as number | null, t0: 0, name: '' as string, target: 0, pointer: 0 })
  live.current.collected = collected
  live.current.golden = golden
  if (live.current.name !== name) {
    live.current.name = name
    live.current.t0 = performance.now()
    live.current.started = null
    live.current.hover = null
  }
  const clock = () => (reduced ? STILL : (performance.now() - live.current.t0) / 1000)
  const redraw = useRef<() => void>(() => {})

  useImperativeHandle(ref, () => ({
    walk: (to) => (reduced || !scene?.walk ? 0 : scene.walk(to, clock())),
    start: () => {
      live.current.started = clock()
    },
  }))

  useEffect(() => {
    const cv = canvas.current
    if (!cv || !scene) return
    cv.width = W
    cv.height = H
    const ctx = cv.getContext('2d', { alpha: false })!
    const frame = new Surface(W, H)
    const image = new ImageData(new Uint8ClampedArray(frame.d.buffer), W, H)
    let raf = 0
    let last = 0
    let visible = true
    const paint = () => {
      const s = live.current
      const t = clock()
      scene.draw(frame, t, {
        collected: s.collected,
        hover: s.hover,
        pointerX: s.pointer,
        started: s.started === null ? null : t - s.started,
      })
      if (s.golden) goldenHour(frame, t)
      ctx.putImageData(image, 0, 0)
    }
    redraw.current = paint
    paint()
    if (reduced) return
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - last < 32) return // 30 fps is plenty for pixel art
      last = now
      live.current.pointer += (live.current.target - live.current.pointer) * 0.12
      paint()
    }
    raf = requestAnimationFrame(loop)
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(cv)
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') live.current.target = (e.clientX / window.innerWidth) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', move)
    }
  }, [scene, W, H, reduced])

  useEffect(() => {
    redraw.current()
  }, [collected, golden])

  const hover = (id: string | null) => {
    live.current.hover = id
    if (reduced) redraw.current()
  }

  const rectFor = (h: Hotspot) => {
    const w = Math.max(44, h.w * k)
    const hh = Math.max(44, h.h * k)
    const left = Math.min(Math.max(0, (h.x + h.w / 2) * k - w / 2), size.w - w)
    const top = Math.min(Math.max(0, (h.y + h.h / 2) * k - hh / 2), size.h - hh)
    return { left, top, width: w, height: hh }
  }

  const arrows = (e: React.KeyboardEvent) => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return
    const list = [...host.current!.querySelectorAll<HTMLButtonElement>('.hotspot')]
    const i = list.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    e.preventDefault()
    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
    list[(i + step + list.length) % list.length].focus()
  }

  return (
    <div className="stage" ref={host} onKeyDown={arrows} data-scene={name}>
      <canvas ref={canvas} aria-hidden="true" style={{ width: W * k || 0, height: H * k || 0 }} />
      <p className="sr-only">{label}</p>
      {scene?.hotspots
        .filter((h) => !(h.kind === 'leaf' && collected.has(h.id)))
        .map((h) => (
          <button
            key={`${name}-${h.id}`}
            type="button"
            className={`hotspot ${h.kind}`}
            data-id={h.id}
            style={rectFor(h)}
            aria-label={h.label}
            onClick={(e) => onHotspot(h.id, e.currentTarget)}
            onPointerEnter={() => hover(h.id)}
            onPointerLeave={() => hover(null)}
            onFocus={() => hover(h.id)}
            onBlur={() => hover(null)}
          >
            {h.kind !== 'leaf' && <span className="tag">{h.label}</span>}
          </button>
        ))}
      {scene && overlay?.(scene.anchors, k, size.h)}
    </div>
  )
}
