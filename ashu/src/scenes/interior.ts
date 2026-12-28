/** Pieces shared by the indoor rooms. */
import { Surface, rgb, rng } from '../art/raster.ts'
import { INK, WOOD, STONE } from '../art/palette.ts'
import type { SceneEnv } from './types.ts'

const c = rgb

/** Where to put furniture: centred in the free area, floor at about two thirds. */
export function room({ w: W, h: H, focus }: SceneEnv) {
  const cx = Math.round(focus.x + focus.w / 2)
  const floor = Math.round(focus.y + focus.h * (focus.h > focus.w * 1.05 ? 0.64 : 0.67))
  const half = Math.round(Math.min(focus.w, 320) / 2)
  return { W, H, cx, floor, half, top: focus.y }
}

export function plankWall(s: Surface, bottom: number, seed: number) {
  const r = rng(seed)
  for (let y = bottom - 12, row = 0; y > -12; y -= 12, row++) {
    s.rect(0, y, s.w, 12, c('#8a5230'))
    s.rect(0, y, s.w, 1, c('#a86a3d'))
    s.rect(0, y + 10, s.w, 2, c('#63391f'))
    for (let x = Math.floor(r() * 60); x < s.w; x += 50 + Math.floor(r() * 60)) {
      s.rect(x, y, 1, 11, c('#63391f'))
      s.px(x + 3, y + 5, c(WOOD[0]))
      s.px(x - 3, y + 5, c(WOOD[0]))
    }
    for (let i = 0; i < s.w / 22; i++) s.rect(Math.floor(r() * s.w), y + 2 + Math.floor(r() * 7), 3 + Math.floor(r() * 9), 1, c(r() < 0.5 ? '#7a4628' : '#97603a'))
    if (row % 2) for (let i = 0; i < s.w / 90; i++) {
      const x = Math.floor(r() * s.w)
      s.ellipse(x, y + 5, 3, 2, c('#63391f'))
      s.ellipse(x, y + 5, 1, 1, c('#45251a'))
    }
  }
}

export function floorBoards(s: Surface, top: number, tones: string[], seed: number) {
  const r = rng(seed)
  let y = top
  let row = 0
  while (y < s.h) {
    const th = Math.min(18, 7 + row * 2)
    s.rect(0, y, s.w, th, c(tones[2]))
    s.rect(0, y, s.w, 1, c(tones[3]))
    s.rect(0, y + th - 1, s.w, 1, c(tones[0]))
    for (let x = Math.floor(r() * 50); x < s.w; x += 44 + Math.floor(r() * 50)) {
      s.rect(x, y, 1, th - 1, c(tones[0]))
      s.px(x + 3, y + 3, c(tones[0]))
      s.px(x - 3, y + 3, c(tones[0]))
    }
    for (let i = 0; i < s.w / 16; i++) s.rect(Math.floor(r() * s.w), y + 2 + Math.floor(r() * (th - 4)), 3 + Math.floor(r() * 10), 1, c(tones[r() < 0.6 ? 1 : 3]))
    y += th
    row++
  }
  s.dither(0, top, s.w, 3, c(INK), 10)
  s.dither(0, top + 3, s.w, 3, c(INK), 5)
}

export function beam(s: Surface, y: number) {
  s.rect(0, y - 40, s.w, 40, c(WOOD[1]))
  s.rect(0, y, s.w, 9, c(WOOD[2]))
  s.rect(0, y, s.w, 1, c(WOOD[4]))
  s.rect(0, y + 8, s.w, 2, c(INK))
  for (let x = 14; x < s.w; x += 52) {
    s.rect(x, y + 3, 2, 2, c(STONE[3]))
    s.rect(x + 2, y + 5, 2, 2, c(INK))
  }
  s.dither(0, y + 10, s.w, 4, c(INK), 7)
  // rafters climbing into the roof
  for (let x = 30; x < s.w; x += 104) {
    s.rect(x, 0, 7, y, c(WOOD[2]))
    s.rect(x, 0, 1, y, c(WOOD[3]))
    s.rect(x + 6, 0, 1, y, c(INK))
    s.stroke(x - 16, y, x + 1, y - 17, 4, 4, c(WOOD[2]))
    s.stroke(x + 23, y, x + 6, y - 17, 4, 4, c(WOOD[2]))
  }
}

/** A high shelf of jars and trailing plants for tall rooms. */
export function jarShelf(s: Surface, x: number, y: number, w: number, seed: number) {
  const r = rng(seed)
  for (let i = x + 4; i < x + w - 8; i += 10 + Math.floor(r() * 4)) {
    const k = r()
    if (k < 0.35) {
      const h = 8 + Math.floor(r() * 5)
      s.box(i, y - h, 8, h, c(['#3c7785', '#b8793f', '#80242a', '#4c6e39'][Math.floor(r() * 4)]), c(INK))
      s.rect(i + 1, y - h - 2, 6, 3, c(WOOD[4]))
      s.rect(i + 2, y - h + 2, 1, h - 4, c('#fff2ce'))
    } else if (k < 0.7) {
      s.box(i, y - 7, 9, 7, c('#b5561f'), c(INK))
      s.ellipse(i + 4, y - 10, 5, 4, c('#325234'))
      s.ellipse(i + 3, y - 11, 3, 2, c('#4c6e39'))
      for (let j = 0; j < 9 + r() * 12; j++) {
        s.px(i + 8 + Math.round(Math.sin(j * 0.7)), y - 6 + j, c('#325234'))
        if (j % 3 === 0) s.rect(i + 8 + (j % 6 ? 1 : -2), y - 6 + j, 2, 2, c('#738a41'))
      }
    } else {
      books(s, i, y, 9, 11, seed + i)
    }
  }
  s.box(x, y, w, 4, c(WOOD[4]), c(INK))
  s.rect(x + 1, y + 1, w - 2, 1, c(WOOD[5]))
  for (const bx of [x + 4, x + w - 7]) s.poly([[bx, y + 4], [bx + 3, y + 4], [bx, y + 10]], c(WOOD[2]))
}

export function wallClock(s: Surface, x: number, y: number) {
  s.ellipse(x, y, 10, 10, c(INK))
  s.ellipse(x, y, 9, 9, c(WOOD[4]))
  s.ellipse(x, y, 7, 7, c('#fff2ce'))
  s.line(x, y, x, y - 5, c(INK))
  s.line(x, y, x + 3, y + 2, c(INK))
  for (const [dx, dy] of [[0, -6], [6, 0], [0, 6], [-6, 0]]) s.px(x + dx, y + dy, c('#a83a36'))
  s.rect(x - 1, y + 10, 3, 6, c(WOOD[2]))
  s.ellipse(x, y + 17, 2, 2, c('#ffcb3d'))
}

const SPINES = ['#a83a36', '#d65f24', '#e6a21e', '#4c6e39', '#2f7470', '#684072', '#8c532d', '#f2d9a6', '#7e2a2d', '#325234']

export function books(s: Surface, x: number, base: number, width: number, maxH: number, seed: number) {
  const r = rng(seed)
  let i = 0
  while (i < width - 2) {
    const w = 2 + Math.floor(r() * 3)
    if (i + w > width) break
    if (r() < 0.08) {
      i += 3
      continue
    }
    const h = Math.round(maxH * (0.66 + r() * 0.34))
    const col = SPINES[Math.floor(r() * SPINES.length)]
    s.rect(x + i, base - h, w, h, c(col))
    s.rect(x + i + w - 1, base - h, 1, h, c(INK))
    s.rect(x + i, base - h, w - 1, 1, c('#fff2ce'))
    if (w > 2) s.rect(x + i, base - h + 3, w - 1, 1, c('#ffcb3d'))
    i += w
  }
}

export function bookcase(s: Surface, x: number, y: number, w: number, h: number, seed: number) {
  s.box(x, y, w, h, c(WOOD[3]), c(INK))
  s.rect(x + 1, y + 1, w - 2, 2, c(WOOD[4]))
  s.rect(x + 4, y + 5, w - 8, h - 9, c('#2a1612'))
  const shelves = Math.max(2, Math.floor((h - 9) / 17))
  const sh = Math.floor((h - 9) / shelves)
  for (let i = 0; i < shelves; i++) {
    const base = y + 5 + sh * (i + 1) - 3
    books(s, x + 5, base, w - 10, sh - 4, seed + i * 7)
    s.rect(x + 3, base, w - 6, 3, c(WOOD[4]))
    s.rect(x + 3, base + 2, w - 6, 1, c(WOOD[1]))
  }
}

export function rug(s: Surface, cx: number, cy: number, rx: number, ry: number, rings: string[]) {
  s.ellipse(cx, cy + 2, rx + 1, ry + 1, c('#3a1c14'))
  rings.forEach((col, i) => s.ellipse(cx, cy, rx - i * 4, ry - i * 2, c(col)))
  for (let a = 0; a < 40; a++) {
    const t = (a / 40) * Math.PI * 2
    s.rect(cx + Math.round(Math.cos(t) * (rx - 6)), cy + Math.round(Math.sin(t) * (ry - 3)), 2, 1, c('#fff2ce'))
  }
}

export function framedArt(s: Surface, x: number, y: number, w: number, h: number, kind: 'leaf' | 'peak' | 'star') {
  s.box(x, y, w, h, c('#d9a05e'), c(INK))
  s.box(x + 2, y + 2, w - 4, h - 4, c(kind === 'star' ? '#27203f' : '#f5dfaa'), c(WOOD[1]))
  const cx = x + Math.floor(w / 2)
  const cy = y + Math.floor(h / 2)
  if (kind === 'leaf') {
    s.art(cx - 3, cy - 4, ['...R...', '.R.R.R.', '.RRRRR.', 'RRRORRR', '.RRORR.', '..ROR..', '...k...'], { R: '#c9443a', O: '#f18a2c', k: '#45251a' })
  } else if (kind === 'peak') {
    s.poly([[x + 4, y + h - 4], [cx - 2, y + 5], [cx + 5, y + h - 4]], c('#764a73'))
    s.poly([[cx - 4, y + 9], [cx - 2, y + 5], [cx + 1, y + 9]], c('#fff2ce'))
    s.poly([[cx - 1, y + h - 4], [cx + 6, y + 9], [x + w - 4, y + h - 4]], c('#9a6488'))
  } else {
    const pts: [number, number][] = [[-6, -2], [-1, -6], [5, -3], [2, 3], [-4, 5], [7, 5]]
    for (let i = 0; i + 1 < pts.length; i++) s.line(cx + pts[i][0], cy + pts[i][1], cx + pts[i + 1][0], cy + pts[i + 1][1], c('#8d6a92'))
    for (const [dx, dy] of pts) {
      s.rect(cx + dx - 1, cy + dy, 3, 1, c('#fff2ce'))
      s.rect(cx + dx, cy + dy - 1, 1, 3, c('#fff2ce'))
    }
  }
}

export function hangingLantern(s: Surface, x: number, ceil: number, drop: number) {
  s.rect(x, ceil, 1, drop, c(INK))
  s.box(x - 5, ceil + drop, 11, 13, c('#ffd56e'), c(INK))
  s.rect(x - 4, ceil + drop + 7, 9, 5, c('#f6ad45'))
  s.rect(x, ceil + drop + 1, 1, 11, c(WOOD[2]))
  s.rect(x - 6, ceil + drop - 2, 13, 3, c('#3a2a40'))
  s.rect(x - 3, ceil + drop + 13, 7, 2, c('#3a2a40'))
}

export function garland(s: Surface, y: number, seed: number) {
  const r = rng(seed)
  const cols = ['#d65f24', '#e6a21e', '#ab3433', '#f18a2c']
  for (let x = 0; x < s.w; x++) {
    const yy = y + Math.round(Math.abs(Math.sin(x * 0.045)) * 7)
    s.px(x, yy, c(WOOD[1]))
    if (x % 9 === 0) {
      const col = c(cols[Math.floor(r() * cols.length)])
      s.rect(x - 1, yy + 1, 3, 1, col)
      s.rect(x - 2, yy + 2, 5, 2, col)
      s.rect(x - 1, yy + 4, 3, 1, col)
      s.px(x, yy + 5, col)
      s.rect(x, yy + 1, 1, 4, c('#8b4d13'))
    }
  }
}

export function table(s: Surface, x: number, base: number, w: number) {
  s.rect(x + 3, base - 13, 4, 13, c(WOOD[2]))
  s.rect(x + w - 7, base - 13, 4, 13, c(WOOD[2]))
  s.box(x, base - 18, w, 6, c(WOOD[4]), c(INK))
  s.rect(x + 1, base - 17, w - 2, 1, c(WOOD[5]))
}
