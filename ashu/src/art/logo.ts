import { Surface, rgb } from './raster.ts'
import { INK } from './palette.ts'

const GLYPHS: Record<string, string[]> = {
  A: ['..XXXX..', '.XXXXXX.', 'XXX..XXX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX'],
  S: ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', 'XX......', 'XXXXXXX.', '.XXXXXXX', '......XX', 'XX....XX', 'XXXXXXXX', '.XXXXXX.'],
  H: ['XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXXXXXXX', 'XXXXXXXX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX'],
  U: ['XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XX....XX', 'XXX..XXX', 'XXXXXXXX', '.XXXXXX.'],
}

/** One chunky, bevelled, extruded game-logo letter. */
export function logoLetter(ch: string, bs: number): Surface {
  const g = GLYPHS[ch]
  const w = 8 * bs
  const h = 10 * bs
  const pad = 4
  const s = new Surface(w + pad * 2, h + pad * 2 + 5)
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && g[Math.floor(y / bs)][Math.floor(x / bs)] === 'X'
  // clipped corners soften the blocks
  const inside = (x: number, y: number) => {
    if (!solid(x, y)) return false
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = x + dx * 2
      const cy = y + dy * 2
      if (!solid(cx, y) && !solid(x, cy) && (!solid(x + dx, y) || !solid(x, y + dy))) return false
    }
    return true
  }
  for (let d = 5; d >= 1; d--) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (inside(x, y)) s.px(x + pad, y + pad + d, rgb(d > 3 ? '#571a22' : '#80242a'))
  }
  const bands = ['#ffe98a', '#fbc737', '#f5a82e', '#ea7f27', '#d65f24']
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue
      let col = bands[Math.min(4, Math.floor((y / h) * 5))]
      if (!inside(x, y - 1) || !inside(x, y - 2)) col = '#fff6cf'
      else if (!inside(x - 1, y)) col = '#ffe474'
      else if (!inside(x, y + 1) || !inside(x + 1, y)) col = '#c4531f'
      s.px(x + pad, y + pad, rgb(col))
    }
  }
  s.outline(rgb(INK), true)
  s.outline(rgb(INK), true)
  return s
}

export function makeLogo(word: string, bs: number) {
  const letters = [...word].map((c) => logoLetter(c, bs))
  const step = 9 * bs + 1
  return { letters, step, w: step * (word.length - 1) + letters[0].w, h: letters[0].h }
}
