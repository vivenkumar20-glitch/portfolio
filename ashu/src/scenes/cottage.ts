import { Surface, rgb } from '../art/raster.ts'
import { SKY, WOOD, STONE, INK, GREEN } from '../art/palette.ts'
import * as N from '../art/nature.ts'
import * as B from '../art/buildings.ts'
import { drawHero, idleFrame } from '../art/hero.ts'
import type { SceneFactory, Hotspot } from './types.ts'
import { leafSpot, drawLeaf, drawMarker } from './common.ts'
import * as I from './interior.ts'

const c = rgb
const CAT = [
  '....oo...oo.......',
  '...oOOo.oOOo......',
  '...oOOOoOOOo......',
  '..oOOOOOOOOOooooo.',
  '..oOeeOOOeeOOOOOOo',
  '..owOOOpOOOwOQOQOo',
  '...owwwkwwwOOQOQOo',
  '.ooooooooooOOOOOOo',
  'oOOOOOOwwwwOOOOOo.',
  '.ooooooooooooooo..',
]

export const cottageScene: SceneFactory = (env) => {
  const { W, H, cx, floor, half, top } = I.room(env)
  const bg = new Surface(W, H)
  I.plankWall(bg, floor, 4)
  const beamY = Math.max(0, Math.min(top + 6, floor - 104))
  I.beam(bg, beamY)
  // wainscot
  bg.rect(0, floor - 18, W, 18, c(WOOD[2]))
  for (let x = 6; x < W; x += 14) {
    bg.rect(x, floor - 15, 9, 12, c(WOOD[3]))
    bg.rect(x, floor - 15, 9, 1, c(WOOD[4]))
    bg.rect(x, floor - 4, 9, 1, c(WOOD[1]))
  }
  bg.rect(0, floor - 20, W, 2, c(WOOD[4]))
  I.floorBoards(bg, floor, ['#45251a', '#7a4828', '#8c5530', '#a86a3d'], 9)
  if (floor - beamY > 100) I.garland(bg, beamY + 12, 3)

  if (floor - beamY > 136) {
    const sy = floor - 118
    I.jarShelf(bg, cx - Math.min(90, half - 8), sy, 62, 5)
    I.jarShelf(bg, cx + Math.min(20, half - 70), sy - 16, 58, 8)
    I.wallClock(bg, cx - 4, sy - 4)
    if (half > 124) {
      I.framedArt(bg, cx - half + 8, sy - 18, 30, 24, 'star')
      I.framedArt(bg, cx + half - 30, sy - 8, 26, 22, 'leaf')
    }
  }

  // window looking out on the valley
  const wx = cx - Math.min(74, half - 34)
  const wy = floor - 80
  const ww = 58
  const wh = 46
  const view = new Surface(ww, wh)
  N.skyBands(view, SKY.slice(2), [0.2, 0.4, 0.6, 0.78, 0.9], wh)
  N.mountains(view, [{ x: 16, y: 12, hw: 26 }, { x: 46, y: 17, hw: 22 }], 38, { lit: '#9a6488', shade: '#764a73', edge: '#c3859a', snow: '#ffe8cc', snowShade: '#d3a0ae' }, 5)
  const hillY = N.ridge(33, 3, 0.08, 3)
  N.hill(view, hillY, '#8c4a32', '#c06a34')
  N.forestRow(view, hillY, N.NEAR_TONES, 5, 7, 11, 4)
  N.hill(view, () => 41, '#a97d2c', '#cfa23a')
  N.drawMaple(view, N.makeMaple(38, 'orange', 8), 47, 45, 0, 0)

  // fireplace
  const fx = cx + Math.min(44, half - 58)
  const fy = floor
  bg.box(fx - 26, fy - 56, 52, 56, c(STONE[2]), c(INK))
  for (let y = fy - 54, row = 0; y < fy - 2; y += 8, row++) {
    bg.rect(fx - 25, y + 7, 50, 1, c(STONE[1]))
    for (let x = fx - 25 + (row % 2) * 6; x < fx + 24; x += 13) {
      bg.rect(x, y, 1, 7, c(STONE[1]))
      bg.rect(x + 2, y + 1, 6, 1, c(STONE[3]))
    }
  }
  bg.ellipse(fx, fy - 26, 16, 12, c(INK))
  bg.rect(fx - 16, fy - 26, 33, 26, c(INK))
  bg.ellipse(fx, fy - 25, 13, 9, c('#2a1216'))
  bg.rect(fx - 13, fy - 25, 27, 22, c('#2a1216'))
  bg.stroke(fx - 11, fy - 6, fx + 9, fy - 9, 4, 4, c(WOOD[3]))
  bg.rect(fx - 10, fy - 5, 22, 4, c(WOOD[2]))
  bg.rect(fx - 10, fy - 5, 3, 4, c(WOOD[5]))
  bg.rect(fx - 30, fy - 3, 61, 4, c(STONE[3]))
  // chimney breast and mantel
  bg.box(fx - 18, fy - 98, 36, 36, c(STONE[1]), c(INK))
  for (let y = fy - 96; y < fy - 64; y += 8) for (let x = fx - 16; x < fx + 14; x += 11) bg.rect(x + ((y >> 3) & 1) * 4, y, 7, 6, c(STONE[2]))
  bg.box(fx - 31, fy - 62, 63, 7, c(WOOD[4]), c(INK))
  bg.rect(fx - 30, fy - 61, 61, 1, c(WOOD[5]))
  // mantel trinkets
  bg.box(fx - 25, fy - 72, 3, 10, c('#f5dfaa'), c(INK))
  bg.art(fx - 17, fy - 74, ['..ooooo..', '.oyyyyyo.', 'oywwwwwyo', 'oywwkwwyo', 'oywwkkwyo', 'oywwwwwyo', '.oyyyyyo.', '..ooooo..', '.oo...oo.'], { o: INK, y: '#b8793f', w: '#fff2ce', k: INK })
  bg.art(fx + 8, fy - 70, N.PUMPKIN.slice(1), N.P)
  I.framedArt(bg, fx - 11, fy - 92, 22, 18, 'peak')

  // bookcase and pictures
  const bx = cx - Math.min(108, half - 2)
  if (half > 124) I.bookcase(bg, cx - half + 6, floor - 66, 34, 68, 2)
  I.framedArt(bg, wx + ww + 12 < fx - 34 ? Math.round((wx + ww + fx - 31) / 2) - 8 : cx - 8, floor - 72, 16, 18, 'leaf')
  void bx

  // curtains and window frame
  bg.box(wx - 4, wy - 4, ww + 8, wh + 8, c(WOOD[4]), c(INK))
  bg.rect(wx - 1, wy - 1, ww + 2, wh + 2, c(INK))
  const curtain = (x: number, flip: boolean) => {
    for (let j = 0; j < wh + 12; j++) {
      const pinch = Math.abs(j - wh * 0.62) < 7 ? 5 - Math.floor(Math.abs(j - wh * 0.62) / 2) : 0
      const w = 13 - pinch - (j < wh * 0.62 ? Math.floor(j / 12) : 0)
      for (let i = 0; i < w; i++) {
        const col = i % 4 === 0 ? '#7e2a2d' : i % 4 === 2 ? '#c9493c' : '#a83a36'
        bg.px(flip ? x - i : x + i, wy - 5 + j, c(col))
      }
    }
    bg.rect(flip ? x - 9 : x, wy - 5 + Math.round(wh * 0.62), 10, 3, c('#ffcb3d'))
  }
  const rod = () => {
    bg.rect(wx - 14, wy - 8, ww + 28, 3, c(INK))
    bg.rect(wx - 16, wy - 9, 4, 5, c('#ffcb3d'))
    bg.rect(wx + ww + 12, wy - 9, 4, 5, c('#ffcb3d'))
  }
  const curtains = new Surface(W, H)
  curtains.rect(wx - 4, wy + wh + 1, ww + 8, 5, c(WOOD[4]))
  curtains.rect(wx - 4, wy + wh + 1, ww + 8, 1, c(WOOD[5]))
  curtains.art(wx + 7, wy + wh - 8, ['.g.G.', 'gGgGg', '.gGg.', 'QQQQQ', '.OOO.', '.QQQ.'], { g: GREEN[3], G: GREEN[4], Q: '#a8431f', O: '#e06a22' })

  // rug, table, floor things
  const rugY = floor + 30
  I.rug(bg, cx - 4, rugY, Math.min(62, half - 20), 20, ['#7e2a2d', '#a83a36', '#e6a21e', '#325234', '#a83a36'])
  I.table(bg, cx - Math.min(100, half - 6), floor + 26, 34)
  const tx = cx - Math.min(100, half - 6)
  bg.box(tx + 4, floor - 1, 14, 9, c('#fff2ce'), c(INK))
  bg.rect(tx + 11, floor, 1, 7, c('#b08b66'))
  for (let y = floor + 2; y < floor + 7; y += 2) {
    bg.rect(tx + 6, y, 4, 1, c('#8a6228'))
    bg.rect(tx + 13, y, 3, 1, c('#8a6228'))
  }
  bg.box(tx + 22, floor + 1, 7, 8, c('#d65f24'), c(INK))
  bg.rect(tx + 28, floor + 3, 3, 3, c(INK))
  B.pot(bg, cx + Math.min(84, half - 14), floor + 12)
  if (W > 260) {
    B.pot(bg, cx + half + 14, floor + 40)
    I.bookcase(bg, cx + half - 4, floor - 74, 34, 78, 11)
  }
  if (H - floor > 80) {
    bg.art(cx - 66, floor + 62, N.PUMPKIN, N.P)
    N.leafPile(bg, cx + 70, floor + 70, 14, 4)
  }

  const lampX = half > 124 ? cx + 4 : cx - half + 11
  const lampDrop = Math.max(6, Math.round((floor - beamY) * 0.1))
  I.hangingLantern(curtains, lampX, beamY + 8, lampDrop)
  // foreground-over-window layer
  const over = curtains
  curtain(wx - 12, false)
  curtain(wx + ww + 11, true)
  rod()

  const hero = { x: cx - 16, y: floor + 30 }
  const catX = cx + 10
  const catY = floor + 26
  const leaf = leafSpot('leaf-cottage', cx + Math.min(96, half - 12), floor - 30)
  const hs = (id: string, label: string, x: number, y: number, w: number, h: number): Hotspot => ({ id, label, x, y, w, h, kind: 'thing' })
  const hotspots: Hotspot[] = [
    hs('window', 'Look out of the window', wx, wy, ww, wh),
    hs('fire', 'Warm up by the fire', fx - 22, fy - 40, 44, 40),
    hs('cat', 'Pet the cat', catX - 2, catY - 2, 24, 16),
    hs('journal', 'Read the open notebook', tx, floor - 4, 34, 18),
    leaf,
  ]

  return {
    hotspots,
    anchors: {},
    draw(out, t, state) {
      out.d.set(bg.d)
      // through the glass
      const pane = new Surface(ww, wh)
      pane.d.set(view.d)
      N.fallingLeaves(pane, t, 6, 5, wh, 0.7)
      out.blit(pane, wx, wy)
      out.rect(wx + ww / 2 - 1, wy, 2, wh, c(WOOD[4]))
      out.rect(wx, wy + wh / 2 - 6, ww, 2, c(WOOD[4]))
      out.blit(over, 0, 0)

      out.glow(fx, fy - 8, 50, 36, c('#ffa04a'), 6 + Math.sin(t * 9) * 0.8 + Math.sin(t * 13) * 0.5)
      N.flame(out, fx, fy - 6, 19, 24, t)
      out.glow(lampX, beamY + 14 + lampDrop, 24, 22, c('#ffd56e'), 7 + Math.sin(t * 3) * 0.6)
      N.flame(out, fx - 24, fy - 72, 3, 5, t + 3)

      // steam from the mug
      for (let i = 0; i < 5; i++) {
        const k = (t * 0.5 + i / 5) % 1
        out.px(tx + 25 + Math.round(Math.sin(k * 7 + i) * 2), floor - Math.round(k * 12), c(k < 0.6 ? '#fff2ce' : '#d9b6b0'))
      }

      drawHero(out, env.sheet, idleFrame(t), hero.x, hero.y)

      // the cat breathes
      const breathe = t % 2.6 > 1.3 ? 1 : 0
      out.dither(catX, catY + 9, 20, 3, c('#3a1c14'), 10)
      out.art(catX, catY + breathe, CAT.slice(0, CAT.length - breathe), { o: INK, O: '#f09a3c', Q: '#c4611f', w: '#fff2ce', e: '#3a1c14', p: '#e4664c', k: '#8a3a2a' })
      const z = (t * 0.45) % 1
      if (z < 0.8) out.art(catX + 2 - Math.round(z * 6), catY - 6 - Math.round(z * 12), ['www', '.w.', 'www'], { w: '#fff2ce' })

      drawLeaf(out, leaf, t, state)
      for (const h of hotspots) if (h.kind === 'thing') drawMarker(out, h.x + h.w / 2, h.id === 'fire' ? fy - 36 : h.id === 'window' ? wy - 16 : h.y - 8, t, state.hover === h.id)
    },
  }
}
