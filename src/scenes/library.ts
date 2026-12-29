import { Surface, rgb, rng } from '../art/raster.ts'
import { WOOD, STONE, INK, NIGHT } from '../art/palette.ts'
import * as N from '../art/nature.ts'
import { drawHero, idleFrame } from '../art/hero.ts'
import type { SceneFactory, Hotspot } from './types.ts'
import { leafSpot, drawLeaf, drawMarker } from './common.ts'
import * as I from './interior.ts'

const c = rgb

const OWL = [
  '.oo.....oo.',
  '.oNoooooNo.',
  '.oNNNNNNNo.',
  'oNwwNNNwwNo',
  'oNweNNNewNo',
  'oNwwNyNwwNo',
  'oNNNNyNNNNo',
  'oNnNwwwNnNo',
  'onnwnwnwnno',
  '.onwwnwwno.',
  '.onnwwwnno.',
  '..ooyoyoo..',
]

function floatingBook(s: Surface, x: number, y: number, cover: string, t: number) {
  const flap = Math.sin(t * 5) > 0 ? 0 : 1
  s.art(x - 7, y - 4 + flap, ['oo...........oo', 'owwoo.....oowwo', 'owwwwoo.oowwwwo', 'oCwwwwwowwwwwCo', '.oCCwwwowwwCCo.', '..ooCCCoCCCoo..', '....oooooooo...'], { o: INK, w: '#fff2ce', C: cover })
}

export const libraryScene: SceneFactory = (env) => {
  const { W, H, cx, floor, half, top } = I.room(env)
  const narrow = half < 130
  const bg = new Surface(W, H)
  bg.rect(0, 0, W, floor, c('#3b2442'))
  for (let x = 0; x < W; x += 18) {
    bg.rect(x, 0, 1, floor, c('#2f1c38'))
    bg.rect(x + 9, 0, 1, floor, c('#46294c'))
  }
  for (let y = floor - 30; y > 0; y -= 34) for (let x = 9; x < W; x += 36) bg.art(x - 2, y, ['..a..', '.a.a.', 'a...a', '.a.a.', '..a..'], { a: '#553462' })
  I.floorBoards(bg, floor, ['#2a1612', '#4a2a20', '#5c3626', '#75472e'], 21)

  // arched window on the night
  const ww = narrow ? 46 : 60
  const wh = narrow ? 66 : 92
  const wx = cx - ww / 2
  const wy = floor - wh - (narrow ? 10 : 18)
  const inWindow = (i: number, j: number) => j >= ww / 2 || (i - ww / 2 + 0.5) ** 2 + (j - ww / 2) ** 2 <= (ww / 2) ** 2
  const sky = new Surface(ww, wh)
  N.skyBands(sky, NIGHT, [0.16, 0.3, 0.45, 0.58, 0.7, 0.8, 0.9], wh)
  sky.ellipse(ww - 16, ww / 2 - 4, 8, 8, c('#ffe8b0'))
  sky.ellipse(ww - 13, ww / 2 - 6, 6, 6, c(NIGHT[2]))
  N.mountains(sky, [{ x: ww * 0.3, y: wh - 30, hw: ww * 0.55 }, { x: ww * 0.85, y: wh - 22, hw: ww * 0.4 }], wh - 8, { lit: '#4a2f58', shade: '#362346', edge: '#70415f', snow: '#c9a0bc', snowShade: '#8d6a92' }, 3)
  const ridge = N.ridge(wh - 10, 3, 0.1, 6)
  N.hill(sky, ridge, '#3a1f30', '#5c3040')
  N.forestRow(sky, ridge, [['#4a2030', '#6d3038', false], ['#22302c', '#34463a', true], ['#5c3020', '#80452a', false]], 8, 7, 11, 4)
  const frame = (dx: number) => {
    for (let j = -4; j < wh + 4; j++) {
      for (let i = -4; i < ww + 4; i++) {
        const inside = i >= 0 && i < ww && j >= 0 && j < wh && inWindow(i, j)
        const near = [-4, 4].some((d) => (i + d >= 0 && i + d < ww && j >= 0 && inWindow(i + d, j)) || (i >= 0 && i < ww && j + d >= 0 && j + d < wh && inWindow(i, j + d)))
        if (!inside && near) bg.px(dx + i, wy + j, c(STONE[3]))
      }
    }
  }
  frame(wx)
  bg.rect(wx - 8, wy + wh + 3, ww + 16, 5, c(STONE[4]))
  bg.rect(wx - 8, wy + wh + 7, ww + 16, 1, c(STONE[1]))

  // bookcases
  const caseW = narrow ? Math.max(30, Math.round(half - ww / 2 - 14)) : Math.min(62, Math.round(half - ww / 2 - 18))
  const caseY = Math.max(top - 2, floor - 132)
  const lx = cx - half + 2
  const rx = cx + half - 2 - caseW
  I.bookcase(bg, lx, caseY, caseW, floor - caseY + 6, 41)
  I.bookcase(bg, rx, caseY, caseW, floor - caseY + 6, 57)
  for (let x = lx - caseW - 6; x > -caseW; x -= caseW + 4) I.bookcase(bg, x, caseY + 8, caseW, floor - caseY - 2, 100 + x)
  for (let x = rx + caseW + 6; x < W; x += caseW + 4) I.bookcase(bg, x, caseY + 8, caseW, floor - caseY - 2, 200 + x)
  // ladder against the left case
  const ladX = lx + caseW - 16
  bg.stroke(ladX + 8, floor - 74, ladX - 2, floor + 16, 3, 3, c(WOOD[4]))
  bg.stroke(ladX + 20, floor - 74, ladX + 10, floor + 16, 3, 3, c(WOOD[4]))
  for (let k = 1; k < 9; k++) bg.rect(ladX + 8 - k * 1.1, floor - 74 + k * 10, 13, 2, c(WOOD[5]))

  // the circle on the floor
  const rugY = floor + 30
  const rugRx = Math.min(56, half - 26)
  I.rug(bg, cx, rugY, rugRx, 19, ['#80242a', '#4a2d58', '#80242a', '#2f1e3d', '#4a2d58'])
  // reading desk and open tome
  const deskX = cx + rugRx - 14
  const deskY = floor + 24
  bg.rect(deskX + 10, deskY - 12, 5, 16, c(WOOD[2]))
  bg.rect(deskX + 5, deskY + 2, 15, 3, c(WOOD[2]))
  bg.poly([[deskX - 1, deskY - 10], [deskX + 26, deskY - 16], [deskX + 26, deskY - 11], [deskX - 1, deskY - 5]], c(WOOD[4]))
  bg.line(deskX - 1, deskY - 10, deskX + 26, deskY - 16, c(WOOD[5]))
  bg.art(deskX + 1, deskY - 20, ['.......ooooooooo....', '...oooowwwwwowwwo...', '.oowwwwwwwwwowwwwoo.', 'owwkkkwwwwwwowkkwwwo', 'owwwwwwwwwkwowwwwwwo', 'owwkkwkkwoooowkkkwo.', 'owwwwoooRRRooooooo..', 'ooooRRRR............'], { o: INK, w: '#fff2ce', k: '#8a6228', R: '#a83a36' })
  // crystal orb (the AI shelf)
  const orbX = cx - rugRx + 13
  const orbY = floor + 10
  bg.rect(orbX - 2, orbY + 6, 5, 16, c(WOOD[2]))
  bg.rect(orbX - 7, orbY + 20, 15, 3, c(WOOD[3]))
  bg.rect(orbX - 6, orbY + 3, 13, 4, c('#b8793f'))
  // globe on a high stool, roomy layouts only
  if (!narrow) {
    const gx = cx + half - 44
    bg.rect(gx - 1, floor + 14, 3, 18, c(WOOD[3]))
    bg.rect(gx - 8, floor + 31, 17, 3, c(WOOD[4]))
    bg.ellipse(gx, floor + 4, 12, 12, c(INK))
    bg.ellipse(gx, floor + 4, 11, 11, c('#3c7785'))
    bg.ellipse(gx - 3, floor, 5, 4, c('#738a41'))
    bg.ellipse(gx + 5, floor + 8, 3, 4, c('#738a41'))
    bg.ellipse(gx - 5, floor - 4, 2, 2, c('#c3e3c4'))
    for (let a = -1.9; a < 1.3; a += 0.06) bg.rect(gx + Math.round(Math.cos(a) * 14), floor + 4 + Math.round(Math.sin(a) * 14), 2, 2, c('#ffcb3d'))
    I.framedArt(bg, cx - ww / 2 - 34, floor - 70, 22, 26, 'star')
  }
  // candle stands
  const candles: [number, number][] = [
    [cx - ww / 2 - 9, wy + wh - 6],
    [cx + ww / 2 + 9, wy + wh - 6],
  ]
  for (const [x, y] of candles) {
    bg.rect(x - 1, y + 8, 3, floor - y - 4, c('#8c532d'))
    bg.rect(x - 5, floor + 3, 11, 3, c('#b8793f'))
    bg.rect(x - 5, y + 7, 11, 2, c('#b8793f'))
    bg.box(x - 2, y - 1, 5, 9, c('#f5dfaa'), c(INK))
  }

  const owlX = rx + 4
  const owlY = Math.max(top + 2, caseY - 12)
  const hero = { x: cx, y: floor + 34 }
  const books = [
    { x: cx - ww / 2 - 20, y: floor - (narrow ? 78 : 106), col: '#a83a36', p: 0 },
    { x: cx + ww / 2 + 18, y: floor - (narrow ? 62 : 90), col: '#2f7470', p: 2.1 },
    { x: cx - ww / 2 - 6, y: floor - (narrow ? 34 : 46), col: '#b8793f', p: 4 },
  ]
  const leaf = leafSpot('leaf-library', cx - half + Math.round(caseW / 2) + 2, floor + 38)
  const hs = (id: string, label: string, x: number, y: number, w: number, h: number): Hotspot => ({ id, label, x, y, w, h, kind: 'thing' })
  const hotspots: Hotspot[] = [
    hs('math', 'Mathematics shelves', lx, caseY + 18, caseW, floor - caseY - 26),
    hs('physics', 'Physics shelves', rx, caseY + 18, caseW, floor - caseY - 26),
    hs('ai', 'The thinking stone (AI)', orbX - 9, orbY - 12, 19, 28),
    hs('journal', 'Open the journal', deskX, deskY - 22, 27, 24),
    hs('owl', 'Say hello to the owl', owlX - 1, owlY - 1, 13, 14),
    leaf,
  ]

  return {
    hotspots,
    anchors: {},
    draw(out, t, state) {
      out.d.set(bg.d)
      // sky through the arch
      const pane = new Surface(ww, wh)
      pane.d.set(sky.d)
      const q = rng(12)
      for (let i = 0; i < 18; i++) {
        const x = Math.floor(q() * ww)
        const y = Math.floor(q() * wh * 0.5)
        if (Math.sin(t * (1 + q() * 2) + i) > -0.2) pane.px(x, y, c('#fff2ce'))
      }
      N.fallingLeaves(pane, t, 5, 14, wh, 0.6)
      for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) if (inWindow(i, j)) out.px(wx + i, wy + j, pane.d[j * ww + i])
      out.rect(cx - 1, wy, 2, wh, c(STONE[2]))
      for (const y of [wy + ww / 2, wy + ww / 2 + Math.round((wh - ww / 2) / 2)]) out.rect(wx, y, ww, 2, c(STONE[2]))

      // magic circle runes
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.25
        const x = cx + Math.round(Math.cos(a) * (rugRx - 17))
        const y = rugY + Math.round(Math.sin(a) * 9)
        const lit = Math.sin(t * 2.2 - i * 0.8) > 0.2
        out.rect(x - 1, y, 3, 1, c(lit ? '#ffe474' : '#8d5a8a'))
        if (i % 2) out.px(x, y - 1, c(lit ? '#fff2ce' : '#8d5a8a'))
      }
      out.glow(cx, rugY, rugRx - 8, 16, c('#c98cff'), 2 + Math.sin(t * 1.4) * 1.2)

      for (const [x, y] of candles) {
        out.glow(x, y - 4, 20, 20, c('#ffb45a'), 5 + Math.sin(t * 8 + x) * 0.8)
        N.flame(out, x, y - 1, 3, 6, t + x)
      }

      drawHero(out, env.sheet, idleFrame(t), hero.x, hero.y)

      // orb
      out.glow(orbX, orbY - 3, 18, 18, c('#7fe0c8'), 6 + Math.sin(t * 2) * 2)
      out.ellipse(orbX, orbY - 3, 8, 8, c(INK))
      out.ellipse(orbX, orbY - 3, 7, 7, c('#2f7470'))
      out.ellipse(orbX - 1, orbY - 4, 5, 5, c('#52b0a0'))
      const nodes: [number, number][] = [[-3, -1], [2, -4], [3, 2], [-1, 3], [0, -1]].map(([x, y], i) => [orbX + x + Math.round(Math.sin(t * 1.5 + i * 2)), orbY - 3 + y])
      for (let i = 0; i < 4; i++) out.line(nodes[i][0], nodes[i][1], nodes[4][0], nodes[4][1], c('#a8ecd2'))
      for (const [x, y] of nodes) out.px(x, y, c('#fff2ce'))
      out.px(orbX - 4, orbY - 7, c('#fff2ce'))

      // light rising from the tome
      for (let i = 0; i < 7; i++) {
        const k = (t * 0.45 + i / 7) % 1
        N.sparkle(out, deskX + 6 + ((i * 7) % 15) + Math.round(Math.sin(k * 6 + i) * 3), deskY - 20 - Math.round(k * 34), k < 0.6 ? 1 : 0, i % 2 ? '#ffe474' : '#fff2ce')
      }
      out.glow(deskX + 12, deskY - 18, 18, 14, c('#ffe474'), 5 + Math.sin(t * 3))

      for (const b of books) {
        const y = b.y + Math.round(Math.sin(t * 1.6 + b.p) * 3)
        floatingBook(out, b.x, y, b.col, t + b.p)
        N.sparkle(out, b.x - 9, y + 6, t * 4 + b.p, '#e9c6ff')
        N.sparkle(out, b.x + 9, y - 6, t * 4 + b.p + 3, '#ffe474')
      }

      out.rect(owlX - 3, owlY + 12, 17, 3, c(WOOD[4]))
      out.art(owlX, owlY + (t % 3.4 > 3.25 ? 1 : 0), t % 3.4 > 3.1 ? OWL.map((r, i) => (i === 4 ? 'oNkkNNNkkNo' : r)) : OWL, { o: INK, N: '#8c532d', n: '#653821', w: '#f5dfaa', e: INK, y: '#ffcb3d', k: INK })

      drawLeaf(out, leaf, t, state)
      for (const h of hotspots) if (h.kind === 'thing') drawMarker(out, h.x + h.w / 2, h.id === 'math' || h.id === 'physics' ? h.y - 2 : h.id === 'owl' ? h.y + 15 : h.y - 7, t, state.hover === h.id)
    },
  }
}
