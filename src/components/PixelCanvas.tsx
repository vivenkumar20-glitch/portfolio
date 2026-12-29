import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import type { Ref } from 'react'
import { useImperativeHandle } from 'react'
import { Surface } from '../art/raster.ts'

export interface CanvasHandle {
  paint: () => void
  visible: () => boolean
}

interface Props {
  w: number
  h: number
  draw: (s: Surface) => void
  label: string
  onTap?: (x: number, y: number) => void
  ref?: Ref<CanvasHandle>
}

/** A small canvas that always scales by a whole number of device pixels. */
export function PixelCanvas({ w, h, draw, label, onTap, ref }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const seen = useRef(true)
  const surface = useMemo(() => new Surface(w, h), [w, h])
  const drawRef = useRef(draw)
  drawRef.current = draw

  const paint = () => {
    const cv = canvas.current
    if (!cv) return
    if (cv.width !== w || cv.height !== h) {
      cv.width = w
      cv.height = h
    }
    drawRef.current(surface)
    cv.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(surface.d.buffer), w, h), 0, 0)
  }
  useImperativeHandle(ref, () => ({ paint, visible: () => seen.current }))

  useLayoutEffect(() => {
    const el = wrap.current!
    const fit = () => {
      const dpr = window.devicePixelRatio || 1
      const k = Math.max(1, Math.floor((el.clientWidth * dpr) / w)) / dpr
      canvas.current!.style.width = `${Math.min(w * k, el.clientWidth)}px`
      canvas.current!.style.height = `${(Math.min(w * k, el.clientWidth) / w) * h}px`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, h])

  useEffect(() => {
    paint()
  })

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (seen.current = e.isIntersecting))
    io.observe(canvas.current!)
    return () => io.disconnect()
  }, [])

  return (
    <div className="pixel-canvas" ref={wrap}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        className={onTap ? 'tappable' : undefined}
        onPointerUp={
          onTap
            ? (e) => {
                const r = e.currentTarget.getBoundingClientRect()
                onTap(Math.floor(((e.clientX - r.left) / r.width) * w), Math.floor(((e.clientY - r.top) / r.height) * h))
              }
            : undefined
        }
      />
    </div>
  )
}
