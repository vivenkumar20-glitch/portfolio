import { Surface, rgb } from '../art/raster.ts'
import { sparkle } from '../art/nature.ts'
import type { Hotspot, SceneState } from './types.ts'

const LEAF = [
  '.....o.....',
  '....oYo....',
  '..o.oyo.o..',
  '..yoyYyoy..',
  'oooyyYyyooo',
  'oyyyyYyyyyo',
  '.oyyyYyyyo.',
  '..ooyYyoo..',
  '.oyyoYoyyo.',
  '.ooo.o.ooo.',
  '.....o.....',
]

export function leafSpot(id: string, x: number, y: number): Hotspot {
  return { id, label: 'Golden leaf: collect it', x: Math.round(x) - 8, y: Math.round(y) - 8, w: 17, h: 17, kind: 'leaf' }
}

export function drawLeaf(out: Surface, spot: Hotspot, t: number, state: SceneState) {
  if (state.collected.has(spot.id)) return
  const x = spot.x + 3
  const y = spot.y + 3 + Math.round(Math.sin(t * 2.4) * 1.4)
  out.glow(x + 5, y + 5, 11, 11, rgb('#fff2ce'), state.hover === spot.id ? 9 : 4)
  out.art(x, y, LEAF, { o: '#5a3210', y: '#ffcb3d', Y: '#fff0a0' })
  sparkle(out, x + 11, y, t * 5)
  sparkle(out, x - 1, y + 9, t * 5 + 3)
}

/** A bobbing arrow that says "this can be looked at". */
export function drawMarker(out: Surface, x: number, y: number, t: number, active: boolean) {
  const yy = Math.round(y + Math.sin(t * 3 + x) * 1.5)
  const rows = active ? ['ooooooo', 'oYYYYYo', '.oYYYo.', '..oYo..', '...o...'] : ['ooooo', 'owwwo', '.owo.', '..o..']
  out.art(Math.round(x) - (active ? 3 : 2), yy, rows, { o: '#1e0f14', w: '#fff2ce', Y: '#ffcb3d' })
}

/** The reward for finding every leaf: the air turns gold. */
export function goldenHour(out: Surface, t: number) {
  // a flat warm regrade of every pixel: lighter reds and greens, less blue
  const d = out.d
  for (let i = 0; i < d.length; i++) {
    const v = d[i]
    const r = Math.min(255, (v & 255) * 1.1 + 18)
    const g = Math.min(255, ((v >>> 8) & 255) * 1.07 + 10)
    const b = ((v >>> 16) & 255) * 0.82
    d[i] = (v & 0xff000000) | (b << 16) | (g << 8) | r
  }
  for (let i = 0; i < 40; i++) {
    const x = (i * 97 + t * (5 + (i % 5))) % (out.w + 20)
    const y = (i * 53 + t * (9 + (i % 7) * 2)) % (out.h + 10)
    const flip = Math.floor(t * 4 + i) % 2
    out.art(Math.round(x + Math.sin(t + i) * 6) - 10, Math.round(y) - 5, flip ? ['.y.', 'yYy', '.o.'] : ['yy.', '.Yy', '..o'], { y: '#ffcb3d', Y: '#fff6cf', o: '#bd7617' })
    if (i % 4 === 0) sparkle(out, Math.round((i * 61 + 13) % out.w), Math.round((i * 89 + 31) % out.h), t * 3 + i, '#ffe474')
  }
}
