import { Surface, rgb, rng } from '../art/raster.ts'
import { SKY, INK, WOOD } from '../art/palette.ts'
import * as N from '../art/nature.ts'
import * as B from '../art/buildings.ts'
import { drawHero, idleFrame } from '../art/hero.ts'
import type { SceneFactory, Hotspot } from './types.ts'
import { drawMarker } from './common.ts'

const c = rgb
const RAVEN = ['.....oo....', '....obbo...', '....obwbyy.', '...obbbbo..', '.oobbbbbo..', 'obbbbBbbo..', '.ooobbbo...', '....o..o...']
const LETTER = ['ooooooooo', 'owowwwowo', 'owwowowwo', 'owwwowwwo', 'owwwwwwwo', 'ooooooooo']

/** The post corner: where word gets sent from the valley. */
export const postScene: SceneFactory = ({ w: W, h: H, focus: F, sheet }) => {
  const cx = Math.round(F.x + F.w / 2)
  const hy = Math.round(F.y + F.h * 0.5)
  const ground = Math.round(F.y + F.h * 0.8)
  const bg = new Surface(W, H)
  N.skyBands(bg, SKY, [0.14, 0.28, 0.43, 0.57, 0.71, 0.83, 0.93], hy + 8)
  N.sun(bg, cx + 52, hy - 16, 12)
  const n = Math.max(3, Math.round(W / 90))
  const r = rng(6)
  N.mountains(bg, Array.from({ length: n }, (_, i) => ({ x: ((i + 0.3 + r() * 0.4) / n) * W, y: hy - 30 - r() * 28, hw: (W / n) * 0.95 })), hy + 8, { lit: '#9a6488', shade: '#764a73', edge: '#c3859a', snow: '#ffe8cc', snowShade: '#d3a0ae' }, 12)
  const back = N.ridge(hy + 2, 6, 0.024, 71)
  N.hill(bg, back, '#7a4248', '#a05a48')
  N.forestRow(bg, back, N.FAR_TONES, 72, 9, 15, 4)
  const near = N.ridge(hy + 16, 4, 0.03, 73)
  N.hill(bg, near, '#8c4a32', '#c06a34')
  N.forestRow(bg, near, N.NEAR_TONES, 74, 11, 17, 6)
  const top = N.ridge(hy + 24, 2, 0.04, 75)
  N.meadow(bg, top, 76)
  N.path(bg, [[0, ground + 12, 18], [cx - 20, ground + 6, 20], [cx + 30, ground + 14, 18], [W, ground + 4, 18]], 5)
  N.litterLeaves(bg, { x: 0, y: hy + 30, w: W, h: H - hy - 30 }, Math.round((W * (H - hy)) / 220), 77)
  for (let x = cx - 100; x < cx + 100; x += 50) bg.blit(B.fence(46), x, ground - 24)
  N.leafPile(bg, cx + 46, ground + 2, 14, 3)
  N.leafPile(bg, cx - 64, ground + 26, 18, 4)
  bg.art(cx + 56, ground - 6, N.MUSHROOM_BIG, N.P)
  bg.art(cx + 70, ground - 2, N.MUSHROOM_SMALL, N.P)
  bg.art(cx - 34, ground - 2, N.PUMPKIN, N.P)
  // a post with a perch beside the mailbox
  bg.rect(cx + 30, ground - 38, 3, 42, c(WOOD[3]))
  bg.rect(cx + 22, ground - 38, 20, 3, c(WOOD[4]))
  bg.rect(cx + 22, ground - 35, 20, 1, c(INK))
  const box = B.mailbox()
  // drawn at twice the size of the village sprite's footprint
  const big = new Surface(box.w * 2 - 6, box.h * 2 - 8)
  for (let y = 0; y < big.h; y++) for (let x = 0; x < big.w; x++) big.d[y * big.w + x] = box.d[Math.floor((y / big.h) * box.h) * box.w + Math.floor((x / big.w) * box.w)]

  const tree = N.makeMaple(Math.min(112, Math.round(F.h * 0.66)), 'gold', 88)
  const tree2 = N.makeMaple(Math.min(96, Math.round(F.h * 0.55)), 'orange', 99)
  const mx = cx - 4
  const hs = (id: string, label: string, x: number, y: number, w: number, h: number): Hotspot => ({ id, label, x, y, w, h, kind: 'thing' })
  const hotspots: Hotspot[] = [hs('mailbox', 'Check the mailbox', mx - big.w / 2, ground - big.h + 4, big.w, big.h), hs('raven', 'Greet the raven', cx + 26, ground - 48, 14, 12)]
  hotspots.forEach((h) => (h.x = Math.round(h.x)))

  return {
    hotspots,
    anchors: {},
    draw(out, t, state) {
      out.d.set(bg.d)
      N.birds(out, t, F.y + 18, 9)
      N.drawMaple(out, tree, cx - Math.min(96, F.w / 2 - 14), ground + 8, t)
      N.drawMaple(out, tree2, cx + Math.min(112, F.w / 2 + 2), ground + 2, t + 2)
      out.blit(big, mx - big.w / 2, ground - big.h + 4)
      out.art(cx + 27, ground - 46 + (t % 3 > 2.8 ? 1 : 0), RAVEN, { o: INK, b: '#3a2a4a', B: '#5a4470', w: '#fff2ce', y: '#ffb247' })
      drawHero(out, sheet, t % 6 > 4.8 ? (t % 0.5 > 0.25 ? 'wave' : 'idle0') : idleFrame(t), cx - 34, ground + 9)
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.16 + i / 3) % 1
        out.art(Math.round(mx + 6 + k * 90), Math.round(ground - 40 - Math.sin(k * 3.14) * 34 + Math.sin(t * 3 + i) * 2), LETTER, { o: INK, w: '#fff2ce' })
      }
      N.fallingLeaves(out, t, 16, 55)
      for (const h of hotspots) drawMarker(out, h.x + h.w / 2, h.y - 8, t, state.hover === h.id)
    },
  }
}
