import { Surface, rgb, rng } from '../art/raster.ts'
import { SKY, WOOD, STONE, INK, TEAL } from '../art/palette.ts'
import * as N from '../art/nature.ts'
import * as B from '../art/buildings.ts'
import { drawHero } from '../art/hero.ts'
import type { SceneFactory, Hotspot } from './types.ts'
import { leafSpot, drawLeaf, drawMarker } from './common.ts'
import * as I from './interior.ts'

const c = rgb

const ROBOT = [
  '..oooooooooo..',
  '.oAAAAAAAAAAo.',
  '.oAbbbbbbbbAo.',
  '.oAbttbbttbAo.',
  '.oAbttbbttbAo.',
  '.oAbbbbbbbbAo.',
  '.oaaaaaaaaaao.',
  '..oooooooooo..',
  '...oRRRRRRo...',
  '..ooaaaaaaoo..',
  '.oAoaayyaaoAo.',
  '.oAoaaaaaaoAo.',
  '..o.oooooo.o..',
  '....oko.oko...',
  '...oooo.oooo..',
]

function crt(s: Surface, x: number, y: number) {
  s.box(x, y, 34, 28, c('#e5c48a'), c(INK))
  s.rect(x + 1, y + 1, 32, 2, c('#fff2ce'))
  s.rect(x + 1, y + 24, 32, 3, c('#b98d63'))
  s.box(x + 3, y + 3, 28, 20, c('#16202a'), c(INK))
  s.rect(x + 27, y + 25, 3, 1, c('#d0503b'))
  s.rect(x + 13, y + 28, 8, 4, c('#b98d63'))
  s.box(x + 8, y + 31, 18, 3, c('#e5c48a'), c(INK))
}

function gear(s: Surface, x: number, y: number, r: number, a: number, col: string, hi: string) {
  for (let i = 0; i < 8; i++) {
    const t = a + (i * Math.PI) / 4
    s.rect(x + Math.round(Math.cos(t) * r) - 1, y + Math.round(Math.sin(t) * r) - 1, 4, 4, c(INK))
  }
  s.ellipse(x, y, r, r, c(INK))
  for (let i = 0; i < 8; i++) {
    const t = a + (i * Math.PI) / 4
    s.rect(x + Math.round(Math.cos(t) * r), y + Math.round(Math.sin(t) * r), 2, 2, c(col))
  }
  s.ellipse(x, y, r - 1, r - 1, c(col))
  s.ellipse(x - 1, y - 1, r - 4, r - 4, c(hi))
  s.ellipse(x, y, Math.max(2, r - 6), Math.max(2, r - 6), c(INK))
}

export const labScene: SceneFactory = (env) => {
  const { W, H, cx, floor, half, top } = I.room(env)
  const bg = new Surface(W, H)
  const r = rng(3)
  bg.rect(0, 0, W, floor, c('#3a2838'))
  for (let y = floor - 8, row = 0; y > -8; y -= 8, row++) {
    for (let x = -(row % 2) * 8; x < W; x += 16) {
      const k = r()
      const col = k < 0.2 ? '#5c4050' : k < 0.85 ? '#523848' : '#47303f'
      bg.rect(x + 1, y + 1, 15, 7, c(col))
      bg.rect(x + 1, y + 1, 15, 1, c('#6a4c5c'))
    }
  }
  // metal floor tiles
  for (let y = floor, row = 0; y < H; row++) {
    const th = Math.min(20, 8 + row * 2)
    const tw = 22 + row * 4
    for (let x = cx - Math.ceil(cx / tw + 1) * tw, col = 0; x < W; x += tw, col++) {
      const base = (row + col) % 2 ? '#4a4a5e' : '#3f3f52'
      bg.rect(x, y, tw, th, c(base))
      bg.rect(x, y, tw, 1, c('#66667a'))
      bg.rect(x, y, 1, th, c('#2b2a3a'))
      bg.px(x + 3, y + 3, c('#8a8a9e'))
      bg.px(x + tw - 4, y + 3, c('#8a8a9e'))
    }
    y += th
  }
  bg.dither(0, floor, W, 3, c(INK), 10)
  bg.rect(0, floor - 4, W, 4, c('#2b1a2e'))
  bg.rect(0, floor - 4, W, 1, c('#8c532d'))

  // copper pipes under the ceiling
  const pipeY = Math.max(2, Math.min(top + 6, floor - 104))
  bg.rect(0, 0, W, pipeY - 2, c('#2b1a2e'))
  const pipe = (y: number, th: number) => {
    bg.rect(0, y - 1, W, th + 2, c(INK))
    bg.rect(0, y, W, th, c('#b8793f'))
    bg.rect(0, y, W, 2, c('#e5a85c'))
    bg.rect(0, y + th - 2, W, 2, c('#8c532d'))
    for (let x = 24; x < W; x += 70) bg.box(x, y - 3, 8, th + 6, c('#8c532d'), c(INK))
  }
  pipe(pipeY, 6)
  pipe(pipeY + 12, 3)

  const narrow = half < 130
  // chalkboard
  const bw = narrow ? 50 : 70
  const bx = cx - half + 6
  const by = floor - 76
  bg.box(bx, by, bw, 46, c(WOOD[4]), c(INK))
  bg.rect(bx + 3, by + 3, bw - 6, 40, c('#25443a'))
  const chalk = c('#e8f0d8')
  const faint = c('#7fa08c')
  bg.line(bx + 8, by + 8, bx + 8, by + 34, chalk)
  bg.line(bx + 8, by + 34, bx + bw - 8, by + 34, chalk)
  let prev = by + 32
  for (let i = 0; i < bw - 18; i++) {
    const y = by + 32 - Math.round(Math.pow(i / (bw - 18), 2) * 22)
    bg.line(bx + 8 + i, prev, bx + 9 + i, y, c('#ffe474'))
    prev = y
  }
  for (const [dx, dy, w] of [[13, 7, 9], [13, 11, 6], [26, 7, 4], [13, 38, 14], [31, 38, 8]]) bg.rect(bx + dx, by + dy, w, 1, faint)
  bg.ellipse(bx + bw - 14, by + 11, 5, 5, faint)
  bg.ellipse(bx + bw - 14, by + 11, 4, 4, c('#25443a'))
  bg.line(bx + bw - 14, by + 11, bx + bw - 10, by + 8, chalk)
  bg.rect(bx + 2, by + 45, bw - 4, 3, c(WOOD[3]))
  bg.rect(bx + 10, by + 43, 5, 2, chalk)
  bg.rect(bx + 19, by + 43, 5, 2, c('#ffb247'))

  // server rack
  const rx = cx + half - 36
  const ry = floor - 72
  bg.box(rx, ry, 30, 78, c('#2b2a3a'), c(INK))
  bg.rect(rx + 1, ry + 1, 28, 2, c('#66667a'))
  for (let y = ry + 6; y < floor - 2; y += 11) {
    bg.box(rx + 3, y, 24, 9, c('#3f3f52'), c(INK))
    bg.rect(rx + 4, y + 1, 22, 1, c('#66667a'))
    for (let x = rx + 15; x < rx + 25; x += 2) bg.rect(x, y + 3, 1, 4, c('#1d1730'))
  }

  // desk and monitors
  const dx = cx - 40
  const deskY = floor - 14
  bg.rect(dx + 2, deskY + 6, 5, 20, c(WOOD[2]))
  bg.rect(dx + 75, deskY + 6, 5, 20, c(WOOD[2]))
  bg.box(dx + 54, deskY + 5, 22, 18, c(WOOD[3]), c(INK))
  bg.rect(dx + 63, deskY + 9, 5, 1, c('#ffcb3d'))
  bg.rect(dx + 63, deskY + 17, 5, 1, c('#ffcb3d'))
  bg.box(dx - 2, deskY, 86, 7, c(WOOD[4]), c(INK))
  bg.rect(dx - 1, deskY + 1, 84, 1, c(WOOD[5]))
  crt(bg, dx + 6, deskY - 33)
  crt(bg, dx + 42, deskY - 33)
  bg.box(dx + 26, deskY - 2, 30, 4, c('#e5c48a'), c(INK))
  for (let x = dx + 28; x < dx + 54; x += 3) bg.px(x, deskY - 1, c('#8a6228'))
  bg.box(dx + 1, deskY - 8, 6, 8, c('#a83a36'), c(INK))
  bg.rect(dx - 1, deskY - 6, 3, 3, c(INK))
  B.pot(bg, dx + 76, deskY - 1)
  // cables snaking to the rack
  let cy = deskY + 24
  for (let x = dx + 66; x < rx + 8; x++) {
    const y = cy + Math.round(Math.sin((x - dx) * 0.11) * 4)
    bg.rect(x, y, 2, 2, c('#1d1730'))
    bg.px(x, y + 6, c('#a83a36'))
  }

  // flask shelf
  const sx = cx + 46
  const sy = floor - 46
  const flasks = [
    { x: sx + 2, col: '#52b0a0', hi: '#a8ecd2' },
    { x: sx + 14, col: '#ab3433', hi: '#ee7a50' },
    { x: sx + 26, col: '#e6a21e', hi: '#ffe474' },
  ]
  const shelfW = Math.min(36, rx - sx - 3)
  const shown = flasks.filter((f) => f.x + 10 < sx + shelfW + 3)
  bg.box(sx, sy, shelfW, 4, c(WOOD[4]), c(INK))
  for (const f of shown) {
    bg.rect(f.x + 2, sy - 15, 4, 7, c(INK))
    bg.rect(f.x + 3, sy - 15, 2, 7, c('#c3e3c4'))
    bg.poly([[f.x - 1, sy], [f.x + 2, sy - 9], [f.x + 6, sy - 9], [f.x + 9, sy]], c(INK))
    bg.poly([[f.x + 1, sy - 1], [f.x + 3, sy - 8], [f.x + 5, sy - 8], [f.x + 7, sy - 1]], c('#c3e3c4'))
    bg.poly([[f.x + 1, sy - 1], [f.x + 2, sy - 5], [f.x + 6, sy - 5], [f.x + 7, sy - 1]], c(f.col))
    bg.px(f.x + 3, sy - 4, c(f.hi))
  }

  const extras = !narrow
  const holeX = cx - half + bw + 26
  if (extras && holeX < dx - 6) {
    const view = new Surface(29, 29)
    N.skyBands(view, SKY.slice(2), [0.2, 0.42, 0.62, 0.8, 0.9], 29)
    N.mountains(view, [{ x: 10, y: 10, hw: 17 }, { x: 24, y: 15, hw: 12 }], 29, { lit: '#9a6488', shade: '#764a73', edge: '#c3859a', snow: '#ffe8cc', snowShade: '#d3a0ae' }, 2)
    const hy = floor - 62
    bg.ellipse(holeX, hy, 18, 18, c(INK))
    bg.ellipse(holeX, hy, 17, 17, c('#b8793f'))
    bg.ellipse(holeX, hy, 14, 14, c(INK))
    for (let j = -13; j <= 13; j++) for (let i = -13; i <= 13; i++) if (i * i + j * j <= 175) bg.px(holeX + i, hy + j, view.get(i + 14, j + 14))
    bg.rect(holeX, hy - 13, 1, 27, c(WOOD[2]))
    bg.rect(holeX - 13, hy, 27, 1, c(WOOD[2]))
    for (let a = 0; a < 8; a++) bg.rect(holeX + Math.round(Math.cos(a * 0.785) * 15.5) - 1, hy + Math.round(Math.sin(a * 0.785) * 15.5) - 1, 2, 2, c('#ffe474'))
  }
  if (floor - pipeY > 136) {
    I.jarShelf(bg, cx - Math.min(96, half - 6), floor - 112, 60, 17)
    I.jarShelf(bg, cx + Math.min(30, half - 66), floor - 126, 56, 23)
    I.framedArt(bg, cx - 12, floor - 128, 30, 24, 'star')
  }
  if (W > 260) I.bookcase(bg, cx + half + 6, floor - 66, 34, 70, 31)

  const hero = { x: cx - 8, y: floor + 36 }
  const botX = cx + 34
  const botY = floor + 38
  const lampY = pipeY + 16
  const gearX = cx - (narrow ? 58 : 66)
  const gearY = floor + 2 - (narrow ? 98 : 96)

  const leaf = leafSpot('leaf-lab', cx - half + 16, floor + 26)
  const hs = (id: string, label: string, x: number, y: number, w: number, h: number): Hotspot => ({ id, label, x, y, w, h, kind: 'thing' })
  const hotspots: Hotspot[] = [
    hs('monitor', 'Look at the terminals', dx + 6, deskY - 33, 70, 30),
    hs('board', 'Read the chalkboard', bx, by, bw, 46),
    hs('flasks', 'Inspect the flasks', sx, sy - 16, shelfW, 18),
    hs('robot', 'Talk to the helper robot', botX - 9, botY - 18, 19, 19),
    leaf,
  ]

  return {
    hotspots,
    anchors: {},
    draw(out, t, state) {
      out.d.set(bg.d)
      // turning gears
      if (gearY - 14 > pipeY + 14) {
        gear(out, gearX, gearY, 11, t * 0.6, '#b8793f', '#e5a85c')
        gear(out, gearX + 18, gearY + 9, 8, -t * 0.85 + 0.3, '#766970', '#9c8e8c')
      }
      // left screen: code scrolling by
      const lx = dx + 6 + 5
      const ly = deskY - 33 + 5
      const scroll = Math.floor(t * 3)
      const cols = ['#a8ecd2', '#ffcb3d', '#52b0a0', '#ee7a50', '#fff2ce']
      for (let i = 0; i < 5; i++) {
        const q = rng(100 + ((i + scroll) % 17))
        const indent = Math.floor(q() * 3) * 3
        let x = lx + indent
        while (x < lx + 22) {
          const w = 2 + Math.floor(q() * 6)
          out.rect(x, ly + i * 3 + 1, Math.min(w, lx + 23 - x), 1, c(cols[Math.floor(q() * cols.length)]))
          x += w + 2
          if (q() < 0.3) break
        }
      }
      if (t % 1 > 0.5) out.rect(lx + 1, ly + 16, 3, 1, c('#fff2ce'))
      // right screen: a curve being plotted
      const gx = dx + 42 + 5
      for (let y = 0; y < 16; y += 5) out.rect(gx, ly + y + 2, 24, 1, c('#1f4a50'))
      const head = (t * 9) % 30
      for (let i = 0; i < 24 && i < head; i++) {
        const y = ly + 9 - Math.round(Math.sin(i * 0.45 + Math.floor(t * 9 / 30)) * 6 * Math.min(1, i / 8))
        out.rect(gx + i, y, 1, 2, c(i > head - 3 ? '#fff2ce' : TEAL[3]))
      }
      out.glow(dx + 42, deskY - 18, 44, 24, c('#7fe0c8'), 2.5)
      // rack lights
      for (let y = ry + 6, i = 0; y < floor - 2; y += 11, i++) {
        for (let j = 0; j < 4; j++) {
          const on = Math.sin(t * (2 + ((i * 3 + j) % 5)) + i * 2 + j) > 0
          out.rect(rx + 5 + j * 2, y + 4, 1, 2, c(on ? (j === 3 ? '#ffcb3d' : '#a8ecd2') : '#1f4a50'))
        }
      }
      // bubbles
      for (const [k, f] of shown.entries()) {
        for (let i = 0; i < 4; i++) {
          const p = (t * 0.7 + i / 4 + k * 0.3) % 1
          const y = sy - 3 - Math.round(p * 20)
          out.px(f.x + 3 + Math.round(Math.sin(p * 9 + i) * (p > 0.6 ? 2 : 1)), y, c(p < 0.35 ? '#fff2ce' : f.hi))
        }
      }
      // lamp
      const lampX = cx + 14
      out.rect(lampX, pipeY + 6, 1, lampY - pipeY - 2, c(INK))
      out.box(lampX - 7, lampY + 4, 15, 6, c('#4a6468'), c(INK))
      out.rect(lampX - 3, lampY + 10, 7, 2, c('#fff2ce'))
      out.glow(lampX, lampY + 18, 30, 22, c('#ffd56e'), 5)

      drawHero(out, env.sheet, Math.floor(t / 3) % 3 === 2 ? 'idle0' : 'upIdle', hero.x, hero.y)

      const bob = Math.round(Math.sin(t * 2.6) * 1.5)
      out.dither(botX - 7, botY - 1, 15, 3, c(INK), 9)
      out.rect(botX - 1, botY - 21 + bob, 2, 4, c(INK))
      out.rect(botX - 2, botY - 23 + bob, 4, 3, c(t % 1.2 > 0.6 ? '#ffcb3d' : '#a83a36'))
      out.art(botX - 7, botY - 17 + bob, ROBOT, { o: INK, A: STONE[4], a: STONE[3], b: '#2b2a3a', t: t % 3.7 > 3.55 ? '#2b2a3a' : '#a8ecd2', R: '#a83a36', y: '#ffcb3d', k: STONE[1] })

      drawLeaf(out, leaf, t, state)
      for (const h of hotspots) if (h.kind === 'thing') drawMarker(out, h.x + h.w / 2, h.id === 'robot' ? h.y - 12 : h.y - 8, t, state.hover === h.id)
    },
  }
}
