import { useCallback, useEffect, useRef, useState } from 'react'
import { Surface, rgb, clamp } from '../art/raster.ts'
import type { Pt } from '../art/raster.ts'
import { chooseScale } from './PixelStage.tsx'

const SHAPE: Pt[] = [[0, -1], [0.24, -0.52], [0.58, -0.7], [0.5, -0.26], [0.98, -0.28], [0.7, 0.06], [0.92, 0.34], [0.36, 0.3], [0.42, 0.66], [0.07, 0.48], [0, 1], [-0.07, 0.48], [-0.42, 0.66], [-0.36, 0.3], [-0.92, 0.34], [-0.7, 0.06], [-0.98, -0.28], [-0.5, -0.26], [-0.58, -0.7], [-0.24, -0.52]]
const FILLS = ['#ab421e', '#d65f24', '#bd7617', '#80242a']
const CELL = 26

/** A wall of pixel maple leaves that sweeps across between scenes. */
export function useLeafWipe(reduced: boolean) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const raf = useRef(0)
  const timer = useRef(0)
  const [busy, setBusy] = useState(false)

  const run = useCallback(
    (swap: () => void) => {
      const cv = canvas.current
      cancelAnimationFrame(raf.current)
      clearTimeout(timer.current)
      if (reduced || !cv || document.hidden) {
        setBusy(false)
        swap()
        return
      }
      const vw = window.innerWidth
      const vh = window.innerHeight
      const dpr = window.devicePixelRatio || 1
      const s = chooseScale(vw, vh, dpr)
      const W = Math.ceil((vw * dpr) / s)
      const H = Math.ceil((vh * dpr) / s)
      cv.width = W
      cv.height = H
      cv.style.width = `${(W * s) / dpr}px`
      cv.style.height = `${(H * s) / dpr}px`
      const ctx = cv.getContext('2d')!
      const frame = new Surface(W, H)
      const image = new ImageData(new Uint8ClampedArray(frame.d.buffer), W, H)
      const cols = Math.ceil(W / CELL) + 1
      const rows = Math.ceil(H / CELL) + 1
      const draw = (p: number, closing: boolean) => {
        frame.clear()
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const delay = (i / cols + j / rows) / 2
            const local = clamp(p * 1.8 - delay * 0.8, 0, 1)
            const size = closing ? local : 1 - local
            if (size <= 0.02) continue
            const jitter = (i * 37 + j * 91) % 17
            const cx = i * CELL + (j % 2 ? CELL / 2 : 0) + (jitter % 7) - 3
            const cy = j * CELL + (jitter % 5) - 2
            const rad = size * CELL * (1.12 + (jitter % 6) * 0.07)
            const tilt = ((jitter % 9) - 4) * 0.19
            const cos = Math.cos(tilt)
            const sin = Math.sin(tilt)
            if (size > 0.9) frame.rect(cx - CELL / 2 - 1, cy - CELL / 2 - 1, CELL + 2, CELL + 2, rgb('#3a1a1f'))
            const at = (x: number, y: number, r: number) => [cx + (x * cos - y * sin) * r, cy + (x * sin + y * cos) * r] as Pt
            const pts = (grow: number) => SHAPE.map(([x, y]) => at(x, y, rad + grow))
            frame.poly(pts(2), rgb('#1e0f14'))
            frame.poly(pts(0), rgb(FILLS[(i * 3 + j) % FILLS.length]))
            const [ax, ay] = at(0, -0.6, rad)
            const [bx, by] = at(0, 0.7, rad)
            frame.line(ax, ay, bx, by, rgb('#f2a23a'))
          }
        }
        ctx.putImageData(image, 0, 0)
      }
      setBusy(true)
      const COVER = 340
      const REVEAL = 380
      let start = 0
      let swapped = false
      const doSwap = () => {
        if (swapped) return
        swapped = true
        swap()
      }
      const finish = () => {
        cancelAnimationFrame(raf.current)
        doSwap()
        ctx.clearRect(0, 0, W, H)
        setBusy(false)
      }
      // if frames are not being delivered, never leave the page covered
      timer.current = window.setTimeout(finish, 1800)
      const step = (now: number) => {
        if (!start) start = now
        const e = now - start
        if (e < COVER) draw(e / COVER, true)
        else if (e < COVER + REVEAL) {
          doSwap()
          draw((e - COVER) / REVEAL, false)
        } else {
          clearTimeout(timer.current)
          finish()
          return
        }
        raf.current = requestAnimationFrame(step)
      }
      raf.current = requestAnimationFrame(step)
    },
    [reduced],
  )

  useEffect(
    () => () => {
      cancelAnimationFrame(raf.current)
      clearTimeout(timer.current)
    },
    [],
  )

  const element = <canvas ref={canvas} className={`leaf-wipe${busy ? ' busy' : ''}`} aria-hidden="true" />
  return { run, element, busy }
}
