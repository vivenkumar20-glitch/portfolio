import { Surface, rgb, rng } from './raster.ts'
import { INK, WOOD, STONE, GOLD, GLOW, TEAL } from './palette.ts'
import { P, MUSHROOM_SMALL, FLOWER, FLOWER_RED, TUFT } from './nature.ts'

const c = rgb
const ROOF_RED = ['#4e1a22', '#7e2a2d', '#a93f33', '#cc6342']
const ROOF_PLUM = ['#2f1e3d', '#4a2d58', '#684072', '#8d5a8a']
const COPPER = ['#1f4a50', '#2f7470', '#4f9c88', '#8fd0ae']

function shingles(s: Surface, cols: string[], top: number, bottom: number, edgeX: (y: number) => [number, number]) {
  for (let y = top; y < bottom; y++) {
    const [a, b] = edgeX(y)
    const row = Math.floor((y - top) / 4)
    const k = (y - top) % 4
    for (let x = Math.round(a); x < Math.round(b); x++) {
      const u = (x + (row % 2) * 3) % 6
      let col = cols[2]
      if (k === 3) col = u === 0 || u === 5 ? cols[0] : cols[1]
      else if (u === 0) col = cols[1]
      else if (k === 0) col = cols[1]
      else if (k === 1 && u < 4) col = cols[3]
      s.px(x, y, c(col))
    }
  }
}

function glassPane(s: Surface, x: number, y: number, w: number, h: number) {
  s.rect(x, y, w, h, c('#f6ad45'))
  s.rect(x, y, w, Math.ceil(h * 0.55), c(GLOW))
  for (let i = 0; i < Math.min(w, h) - 1; i++) s.px(x + i + 1, y + h - 3 - i, c('#fff2ce'))
}

function cottageWindow(s: Surface, x: number, y: number) {
  // shutters
  for (const sx of [x - 5, x + 16]) {
    s.box(sx, y, 5, 16, c('#a83a36'), c(INK))
    for (let j = 3; j < 14; j += 3) s.rect(sx + 1, y + j, 3, 1, c('#7e2a2d'))
  }
  s.box(x, y - 1, 16, 18, c(WOOD[5]), c(INK))
  glassPane(s, x + 2, y + 1, 12, 14)
  s.rect(x + 7, y + 1, 2, 14, c(WOOD[2]))
  s.rect(x + 2, y + 7, 12, 1, c(WOOD[2]))
  // flower box
  s.box(x - 2, y + 17, 20, 5, c(WOOD[3]), c(INK))
  for (let i = 0; i < 6; i++) {
    const fx = x + i * 3
    s.rect(fx, y + 15, 2, 3, c('#4c6e39'))
    s.rect(fx, y + 14 + (i % 2), 2, 2, c(i % 3 === 0 ? '#ffcb3d' : i % 3 === 1 ? '#d0503b' : '#fff2ce'))
  }
}

/** 100 x 88, base line at the bottom edge. */
export function cottage(): Surface {
  const W = 100
  const s = new Surface(W, 90)
  // chimney
  s.rect(70, 8, 14, 32, c(STONE[2]))
  for (let y = 11; y < 40; y += 4) {
    s.rect(70, y, 14, 1, c(STONE[1]))
    for (let x = 72 + (y % 8 ? 0 : 3); x < 83; x += 6) s.rect(x, y - 3, 1, 3, c(STONE[1]))
  }
  s.rect(70, 8, 2, 32, c(STONE[3]))
  s.rect(81, 8, 3, 32, c(STONE[1]))
  s.box(68, 4, 18, 6, c(STONE[3]), c(INK))
  // log walls
  const wx = 12
  const wy = 46
  const ww = 76
  const r = rng(4)
  for (let y = wy; y < 82; y += 6) {
    s.rect(wx, y, ww, 1, c(WOOD[5]))
    s.rect(wx, y + 1, ww, 3, c(WOOD[4]))
    s.rect(wx, y + 4, ww, 1, c(WOOD[3]))
    s.rect(wx, y + 5, ww, 1, c(WOOD[1]))
    for (let i = 0; i < 9; i++) s.rect(wx + 4 + Math.floor(r() * (ww - 10)), y + 2 + Math.floor(r() * 2), 2 + Math.floor(r() * 4), 1, c(WOOD[3]))
    for (const ex of [wx - 1, wx + ww]) {
      s.ellipse(ex, y + 2, 3, 2, c(WOOD[5]))
      s.ellipse(ex, y + 2, 1, 1, c(WOOD[2]))
      s.rect(ex - 2, y + 5, 5, 1, c(WOOD[1]))
    }
  }
  // stone footing
  s.rect(wx - 3, 82, ww + 6, 8, c(STONE[2]))
  for (let x = wx - 3; x < wx + ww + 3; x += 8) {
    s.rect(x, 82, 1, 4, c(STONE[0]))
    s.rect(x + 4, 86, 1, 4, c(STONE[0]))
    s.rect(x + 1, 82, 5, 1, c(STONE[3]))
  }
  s.rect(wx - 3, 86, ww + 6, 1, c(STONE[0]))
  // roof
  const edge = (y: number): [number, number] => {
    const k = (y - 14) / 34
    return [20 - k * 17, W - 20 + k * 17]
  }
  shingles(s, ROOF_RED, 14, 48, edge)
  for (let y = 14; y < 48; y++) {
    const [a, b] = edge(y)
    s.rect(a, y, 2, 1, c(WOOD[5]))
    s.rect(b - 2, y, 2, 1, c(WOOD[3]))
  }
  s.box(17, 10, W - 34, 6, c(WOOD[4]), c(INK))
  s.rect(18, 11, W - 36, 1, c(WOOD[5]))
  s.box(2, 47, W - 4, 4, c(WOOD[3]), c(INK))
  s.dither(wx, 51, ww, 4, c(INK), 8)
  // attic window
  s.ellipse(50, 30, 9, 9, c(INK))
  s.ellipse(50, 30, 8, 8, c(WOOD[5]))
  s.ellipse(50, 30, 6, 6, c(GLOW))
  s.rect(49, 24, 2, 13, c(WOOD[2]))
  s.rect(44, 29, 13, 2, c(WOOD[2]))
  // door
  s.ellipse(50, 61, 10, 7, c(INK))
  s.rect(40, 61, 21, 25, c(INK))
  s.ellipse(50, 61, 8, 5, c(WOOD[3]))
  s.rect(42, 61, 17, 25, c(WOOD[3]))
  for (let x = 45; x < 58; x += 4) s.rect(x, 58, 1, 28, c(WOOD[1]))
  s.rect(42, 57, 2, 29, c(WOOD[4]))
  s.rect(42, 66, 17, 2, c(STONE[0]))
  s.rect(42, 79, 17, 2, c(STONE[0]))
  s.rect(54, 72, 2, 2, c(GOLD))
  s.box(38, 86, 25, 4, c(STONE[3]), c(INK))
  cottageWindow(s, 19, 60)
  cottageWindow(s, 65, 60)
  s.outline(c(INK), true)
  return s
}

/** 100 x 96 */
export function lab(): Surface {
  const W = 104
  const s = new Surface(W, 100)
  const walls = { x: 10, y: 46, w: 82, h: 52 }
  s.rect(walls.x, walls.y, walls.w, walls.h, c('#8d7a80'))
  const r = rng(9)
  for (let y = walls.y, row = 0; y < 98; y += 7, row++) {
    s.rect(walls.x, y + 6, walls.w, 1, c('#564a55'))
    for (let x = walls.x - (row % 2) * 6; x < walls.x + walls.w; x += 12) {
      const tone = r()
      const x0 = Math.max(walls.x, x + 1)
      const x1 = Math.min(walls.x + walls.w, x + 12)
      if (tone < 0.3) s.rect(x0, y, x1 - x0, 6, c('#7f6c75'))
      else if (tone > 0.82) s.rect(x0, y, x1 - x0, 6, c('#99868a'))
      s.rect(x0, y, x1 - x0, 1, c('#aa9798'))
      if (x >= walls.x) s.rect(x, y, 1, 6, c('#564a55'))
    }
  }
  s.rect(walls.x + walls.w - 5, walls.y, 5, walls.h, c('#66566a'))
  // observatory dome
  s.ellipse(34, 40, 24, 24, c(INK))
  s.ellipse(34, 40, 23, 23, c(COPPER[1]))
  s.ellipse(30, 36, 17, 17, c(COPPER[2]))
  s.ellipse(26, 30, 7, 6, c(COPPER[3]))
  for (let x = 16; x <= 52; x += 9) {
    for (let y = 18; y < 42; y++) if (s.get(x + Math.round((34 - x) * ((42 - y) / 40)), y)) s.px(x + Math.round((34 - x) * ((42 - y) / 40)), y, c(COPPER[0]))
  }
  s.rect(37, 16, 7, 27, c(INK))
  s.rect(38, 17, 5, 25, c('#1d1730'))
  s.px(39, 22, c('#fff2ce'))
  s.px(41, 31, c('#fff2ce'))
  // telescope poking out
  s.stroke(40, 28, 56, 12, 6, 5, c(WOOD[4]))
  s.stroke(53, 15, 58, 10, 8, 8, c(GOLD))
  // parapet
  s.box(walls.x - 4, 40, walls.w + 8, 9, c('#b8793f'), c(INK))
  s.rect(walls.x - 3, 41, walls.w + 6, 2, c('#e5a85c'))
  for (let x = walls.x; x < walls.x + walls.w; x += 8) s.rect(x, 45, 2, 2, c(INK))
  // antenna mast and dish
  s.rect(78, 10, 2, 31, c(STONE[1]))
  for (let y = 16; y < 40; y += 6) s.line(74, y + 5, 83, y, c(STONE[1]))
  s.rect(74, 39, 10, 2, c(STONE[0]))
  s.ellipse(86, 20, 6, 9, c(INK))
  s.ellipse(86, 20, 5, 8, c(STONE[4]))
  s.ellipse(87, 21, 3, 5, c(STONE[3]))
  s.line(79, 20, 86, 20, c(STONE[0]))
  // porthole window
  s.ellipse(30, 68, 14, 14, c(INK))
  s.ellipse(30, 68, 13, 13, c('#b8793f'))
  s.ellipse(30, 68, 10, 10, c(TEAL[1]))
  s.ellipse(30, 66, 8, 7, c(TEAL[2]))
  for (let a = 0; a < 8; a++) s.rect(30 + Math.round(Math.cos(a * 0.785) * 12) - 1, 68 + Math.round(Math.sin(a * 0.785) * 12) - 1, 2, 2, c('#ffe474'))
  s.line(24, 72, 36, 60, c(TEAL[3]))
  s.line(24, 68, 30, 62, c(TEAL[3]))
  // metal door
  s.box(56, 62, 24, 36, c('#4a6468'), c(INK))
  s.rect(58, 64, 9, 32, c('#5d7d7e'))
  s.rect(69, 64, 9, 32, c('#52706f'))
  s.rect(67, 63, 2, 34, c(INK))
  for (let y = 66; y < 96; y += 9) for (const x of [59, 65, 70, 76]) s.px(x, y, c('#c4b5a6'))
  s.rect(63, 80, 2, 4, c(GOLD))
  s.rect(71, 80, 2, 4, c(GOLD))
  // atom sign above the door
  s.box(59, 50, 18, 11, c('#2b1a2e'), c(INK))
  s.rect(62, 55, 12, 1, c(TEAL[2]))
  s.line(64, 52, 71, 58, c(TEAL[2]))
  s.line(64, 58, 71, 52, c(TEAL[2]))
  s.rect(67, 54, 2, 2, c('#ffe474'))
  // copper pipes
  s.rect(92, 52, 4, 46, c('#b8793f'))
  s.rect(92, 52, 1, 46, c('#e5a85c'))
  s.rect(86, 52, 10, 4, c('#b8793f'))
  for (let y = 60; y < 96; y += 14) s.rect(91, y, 6, 3, c('#8c532d'))
  s.box(walls.x - 3, 96, walls.w + 6, 4, c(STONE[3]), c(INK))
  s.outline(c(INK), true)
  return s
}

function archWindow(s: Surface, cx: number, y: number, w: number, h: number) {
  const hw = Math.floor(w / 2)
  s.ellipse(cx, y + hw, hw + 2, hw + 2, c(INK))
  s.rect(cx - hw - 2, y + hw, w + 4, h - hw + 2, c(INK))
  s.ellipse(cx, y + hw, hw + 1, hw + 1, c(STONE[4]))
  s.rect(cx - hw - 1, y + hw, w + 2, h - hw + 1, c(STONE[4]))
  s.ellipse(cx, y + hw, hw - 1, hw - 1, c(GLOW))
  s.rect(cx - hw + 1, y + hw, w - 2, h - hw - 1, c(GLOW))
  s.rect(cx - hw + 1, y + h - Math.floor(h / 3), w - 2, Math.floor(h / 3) - 1, c('#f6ad45'))
  s.rect(cx, y + 1, 1, h - 2, c(WOOD[2]))
  s.rect(cx - hw + 1, y + hw + 1, w - 2, 1, c(WOOD[2]))
  s.rect(cx - hw + 1, y + h - Math.floor(h / 3), w - 2, 1, c(WOOD[2]))
  s.rect(cx - hw - 3, y + h + 1, w + 7, 2, c(STONE[3]))
}

/** 100 x 118 */
export function library(): Surface {
  const s = new Surface(100, 120)
  const stoneWall = (x: number, y: number, w: number, h: number) => {
    s.rect(x, y, w, h, c('#d9b886'))
    for (let j = y, row = 0; j < y + h; j += 6, row++) {
      s.rect(x, j + 5, w, 1, c('#b08b66'))
      for (let i = x + (row % 2) * 5 + 4; i < x + w - 2; i += 11) s.rect(i, j, 1, 5, c('#b08b66'))
      s.rect(x + 2, j, 4, 1, c('#f2d9a6'))
    }
    s.rect(x, y, 3, h, c('#eed3a0'))
    s.rect(x + w - 5, y, 5, h, c('#a9835f'))
  }
  const cone = (cx: number, top: number, bottom: number, hw: number) => {
    shingles(s, ROOF_PLUM, top, bottom, (y) => {
      const k = Math.pow((y - top) / (bottom - top), 1.15)
      return [cx - 1 - k * hw, cx + 1 + k * hw]
    })
    s.box(cx - hw - 2, bottom - 1, hw * 2 + 4, 5, c(GOLD), c(INK))
    s.rect(cx - hw - 1, bottom + 1, hw * 2 + 2, 2, c('#bd7617'))
    s.rect(cx - 1, top - 7, 2, 8, c(GOLD))
    s.ellipse(cx, top - 8, 2, 2, c('#ffe474'))
  }
  // wings
  stoneWall(8, 72, 22, 46)
  stoneWall(70, 72, 22, 46)
  cone(19, 48, 72, 13)
  cone(81, 48, 72, 13)
  // tower
  stoneWall(28, 48, 44, 70)
  cone(50, 10, 48, 26)
  archWindow(s, 50, 56, 18, 26)
  archWindow(s, 18, 82, 8, 16)
  archWindow(s, 80, 82, 8, 16)
  // door
  s.ellipse(50, 99, 12, 9, c(INK))
  s.rect(38, 99, 25, 19, c(INK))
  s.ellipse(50, 99, 10, 7, c(WOOD[3]))
  s.rect(40, 99, 21, 19, c(WOOD[3]))
  s.rect(50, 92, 1, 26, c(INK))
  for (const x of [44, 56]) s.rect(x, 95, 1, 23, c(WOOD[1]))
  s.rect(47, 106, 2, 3, c(GOLD))
  s.rect(52, 106, 2, 3, c(GOLD))
  // book banner
  s.box(31, 84, 8, 18, c('#80242a'), c(INK))
  s.rect(33, 88, 4, 6, c('#fff2ce'))
  s.rect(35, 88, 1, 6, c('#b08b66'))
  s.box(62, 84, 8, 18, c('#80242a'), c(INK))
  s.ellipse(66, 91, 2, 2, c('#ffcb3d'))
  // ivy
  const r = rng(12)
  for (let i = 0; i < 190; i++) {
    const t = r()
    const x = Math.round(70 + r() * 8 - 4 + Math.sin(t * 9) * 3 + (1 - t) * 0)
    const y = Math.round(118 - t * 52)
    s.rect(x + 14 * (1 - t), y, 2, 2, c(r() < 0.5 ? '#4c6e39' : r() < 0.5 ? '#325234' : '#b5561f'))
  }
  s.box(34, 117, 33, 3, c(STONE[3]), c(INK))
  s.outline(c(INK), true)
  return s
}

export function mailbox(): Surface {
  const s = new Surface(26, 34)
  s.rect(10, 17, 5, 16, c(WOOD[3]))
  s.rect(10, 17, 1, 16, c(WOOD[5]))
  s.ellipse(12, 10, 10, 7, c('#b83f36'))
  s.rect(2, 10, 21, 9, c('#b83f36'))
  s.ellipse(11, 8, 6, 3, c('#dc5a40'))
  s.rect(2, 17, 21, 2, c('#7e2a2d'))
  s.rect(20, 2, 2, 11, c(WOOD[1]))
  s.rect(21, 2, 5, 5, c(GOLD))
  s.rect(6, 11, 10, 6, c('#fff2ce'))
  s.line(6, 11, 10, 14, c('#b08b66'))
  s.line(15, 11, 11, 14, c('#b08b66'))
  s.outline(c(INK), true)
  return s
}

export function fence(len: number): Surface {
  const s = new Surface(len, 16)
  s.rect(1, 5, len - 2, 2, c(WOOD[4]))
  s.rect(1, 10, len - 2, 2, c(WOOD[3]))
  for (let x = 1; x < len - 3; x += 10) {
    s.rect(x, 2, 3, 12, c(WOOD[3]))
    s.rect(x, 2, 1, 12, c(WOOD[5]))
    s.px(x + 1, 1, c(WOOD[4]))
  }
  s.outline(c(INK), true)
  return s
}

/** A plank bridge seen from above, crossing the river north to south. */
export function bridge(w: number, h: number): Surface {
  const s = new Surface(w, h)
  s.rect(3, 0, w - 6, h, c(WOOD[4]))
  for (let y = 0; y < h; y += 4) {
    s.rect(3, y, w - 6, 1, c(WOOD[5]))
    s.rect(3, y + 3, w - 6, 1, c(WOOD[2]))
  }
  for (const x of [0, w - 4]) {
    s.rect(x, 1, 4, h - 2, c(WOOD[2]))
    s.rect(x, 1, 1, h - 2, c(WOOD[4]))
    for (let y = 0; y < h; y += Math.max(6, Math.floor(h / 3))) s.box(x, y, 4, 6, c(WOOD[5]), c(INK))
    s.box(x, h - 6, 4, 6, c(WOOD[5]), c(INK))
  }
  s.outline(c(INK), true)
  return s
}

export function pot(s: Surface, x: number, y: number) {
  s.art(x, y - 9, TUFT, P)
  s.art(x + 2, y - 11, FLOWER_RED, P)
  s.box(x, y - 5, 8, 6, c('#b5561f'), c(INK))
  s.rect(x + 1, y - 4, 6, 1, c('#e8822b'))
}

export function lanternPost(): Surface {
  const s = new Surface(15, 38)
  const iron = c('#3a2a40')
  s.rect(6, 14, 3, 22, iron)
  s.rect(6, 14, 1, 22, c('#6b5570'))
  s.rect(4, 34, 7, 3, iron)
  s.rect(4, 13, 7, 2, iron)
  s.rect(3, 5, 9, 8, iron)
  s.rect(4, 5, 7, 8, c(GLOW))
  s.rect(4, 9, 7, 4, c('#f6ad45'))
  s.rect(7, 5, 1, 8, iron)
  s.rect(2, 3, 11, 2, iron)
  s.rect(4, 2, 7, 1, iron)
  s.rect(6, 0, 3, 2, iron)
  s.outline(c(INK), true)
  return s
}

export { MUSHROOM_SMALL, FLOWER }
