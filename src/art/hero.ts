import { Surface, rgb } from './raster.ts'
import { FRAME, FW, FH } from './sheet.ts'
import type { FrameName } from './sheet.ts'

/** x is the centre of the feet, y the ground line. */
export function drawHero(dst: Surface, sheet: Surface, name: FrameName, x: number, y: number, flip = false, shadow = true) {
  if (shadow) {
    const sx = Math.round(x)
    const sy = Math.round(y) - 1
    dst.dither(sx - 8, sy - 1, 17, 3, rgb('#3a1c14'), 10)
    dst.dither(sx - 6, sy - 2, 13, 5, rgb('#3a1c14'), 7)
  }
  const [c, r] = FRAME[name]
  dst.blit(sheet, x - FW / 2, y - FH + 1, flip, c * FW, r * FH, FW, FH)
}

export function idleFrame(t: number): FrameName {
  const blink = t % 4.3 > 4.14
  if (blink) return 'blink'
  return t % 1.6 > 0.8 ? 'idle1' : 'idle0'
}

export function walkFrame(dx: number, dy: number, t: number): { name: FrameName; flip: boolean } {
  const i = Math.floor(t * 8) % 4
  if (Math.abs(dx) > Math.abs(dy) * 1.2) return { name: `side${i}` as FrameName, flip: dx < 0 }
  return { name: `${dy < 0 ? 'up' : 'down'}${i}` as FrameName, flip: false }
}
