import { Surface, rgb, rng } from '../art/raster.ts'
import { SKY } from '../art/palette.ts'
import * as N from '../art/nature.ts'
import * as B from '../art/buildings.ts'
import { drawHero, idleFrame, walkFrame } from '../art/hero.ts'
import { makeLogo } from '../art/logo.ts'
import type { SceneFactory, Hotspot } from './types.ts'
import { leafSpot, drawLeaf } from './common.ts'

const bounce = (k: number) => {
  if (k <= 0) return 0
  if (k >= 1) return 1
  const n = 7.5625
  if (k < 1 / 2.75) return n * k * k
  if (k < 2 / 2.75) return n * (k -= 1.5 / 2.75) * k + 0.75
  if (k < 2.5 / 2.75) return n * (k -= 2.25 / 2.75) * k + 0.9375
  return n * (k -= 2.625 / 2.75) * k + 0.984375
}

export const titleScene: SceneFactory = ({ w: W, h: H, sheet }) => {
  const portrait = H > W * 1.05
  const M = 16 // parallax margin
  const LW = W + M * 2
  const hy = Math.round(H * (portrait ? 0.5 : 0.52)) // horizon
  const heroY = Math.round(H * (portrait ? 0.775 : H < 340 ? 0.8 : 0.825))
  const riverTop = hy + Math.round(H * 0.075)
  const riverH = Math.max(14, Math.round(H * (portrait ? 0.04 : 0.065)))

  const sky = new Surface(W, H)
  N.skyBands(sky, SKY, [0.14, 0.28, 0.43, 0.57, 0.71, 0.83, 0.93], hy + 10)
  N.sun(sky, Math.round(W * (portrait ? 0.68 : 0.63)), hy - Math.round(H * 0.1), portrait ? 11 : 14)

  const r = rng(5)
  const clouds = Array.from({ length: portrait ? 5 : 7 }, (_, i) => ({
    s: N.makeCloud(Math.round(34 + r() * (portrait ? 34 : 56)), 20 + i),
    x: r() * (W + 120),
    y: Math.round(H * 0.04 + r() * hy * 0.66),
    v: 1.2 + r() * 2.2,
  }))

  const far = new Surface(LW, H)
  const peaks = portrait
    ? [{ x: LW * 0.2, y: hy - H * 0.13, hw: W * 0.45 }, { x: LW * 0.78, y: hy - H * 0.1, hw: W * 0.4 }, { x: LW * 0.52, y: hy - H * 0.07, hw: W * 0.35 }]
    : [{ x: LW * 0.14, y: hy - H * 0.2, hw: W * 0.2 }, { x: LW * 0.37, y: hy - H * 0.31, hw: W * 0.24 }, { x: LW * 0.86, y: hy - H * 0.27, hw: W * 0.22 }, { x: LW * 0.63, y: hy - H * 0.13, hw: W * 0.18 }]
  N.mountains(far, peaks, hy + 8, { lit: '#a0678a', shade: '#7a4d74', edge: '#c98a9a', snow: '#ffe8cc', snowShade: '#d3a0ae' }, 11)

  const mid = new Surface(LW, H)
  const midPeaks = [0.02, 0.27, 0.5, 0.74, 0.97].map((fx, i) => ({ x: LW * fx, y: hy - H * [0.085, 0.05, 0.03, 0.07, 0.1][i], hw: LW * 0.17 }))
  N.mountains(mid, midPeaks, hy + 12, { lit: '#74466a', shade: '#59365a', edge: '#96587a' }, 23)

  const forest = new Surface(LW, H)
  const back = N.ridge(hy - 2, 6, 0.022, 3)
  N.hill(forest, back, '#7a4248', '#a05a48', riverTop)
  N.forestRow(forest, back, N.FAR_TONES, 31, 9, 15, 4)
  const near = N.ridge(hy + H * 0.04, 4, 0.028, 8)
  N.hill(forest, near, '#8c4a32', '#c06a34', riverTop)
  N.forestRow(forest, near, N.NEAR_TONES, 32, 11, 18, 6)

  const ground = new Surface(LW, H)
  const bankY = N.ridge(riverTop - 4, 2, 0.04, 14)
  N.meadow(ground, bankY, 40)
  const top = (x: number) => riverTop + Math.sin(x * 0.021 + 1) * 3
  const bot = (x: number) => riverTop + riverH + Math.sin(x * 0.021 + 1.6) * 3
  N.water(ground, top, bot)
  const cx = LW / 2
  N.path(
    ground,
    [
      [cx - 6, H + 14, portrait ? 42 : 66],
      [cx + 2, heroY, portrait ? 28 : 40],
      [cx - (portrait ? 14 : 26), (heroY + riverTop + riverH) / 2 + 4, portrait ? 17 : 24],
      [cx + 4, riverTop + riverH + 5, 13],
    ],
    6,
  )
  const br = B.bridge(20, riverH + 14)
  ground.blit(br, cx - 6, riverTop - 7)
  // path beyond the bridge to a far cottage
  const houseX = Math.round(LW * (portrait ? 0.72 : 0.655))
  N.path(ground, [[cx + 4, riverTop - 7, 10], [houseX - 2, riverTop - 8, 6]], 7)
  const house = N.smallHouse()
  ground.blit(house, houseX - house.w / 2, riverTop - 8 - house.h)
  for (const [fx, k, h] of [[0.08, 'gold', 34], [0.18, 'red', 28], [0.9, 'orange', 36], [0.57, 'amber', 20], [0.31, 'orange', 24]] as const) {
    N.drawMaple(ground, N.makeMaple(portrait ? h - 4 : h, k, h * 7), LW * fx, riverTop - 2, 0, 0)
  }
  const belowRiver = riverTop + riverH + 6
  N.litterLeaves(ground, { x: 0, y: belowRiver, w: LW, h: H - belowRiver }, Math.round((LW * (H - belowRiver)) / 260), 51)

  // foreground details, each placed relative to the screen edges so they survive any width
  for (const [fx, fy, rx, seed] of portrait ? ([[0.2, 0.9, 22, 1], [0.86, 0.73, 18, 2], [0.14, 0.68, 14, 3], [0.8, 0.95, 24, 4]] as const) : ([[0.12, 0.9, 30, 1], [0.87, 0.88, 34, 2], [0.29, 0.75, 16, 3], [0.73, 0.74, 14, 4], [0.66, 0.96, 18, 5]] as const)) {
    N.leafPile(ground, LW * fx, H * fy, rx, seed)
  }

  const fg = new Surface(LW, H)
  const edgeX = (fromLeft: boolean, d: number) => (fromLeft ? M + d : LW - M - d)
  const base = H - (portrait ? 12 : 8)
  const rock = (x: number, y: number) => fg.art(x, y - 8, N.ROCK, N.P)
  rock(edgeX(true, portrait ? 40 : 96), base - 14)
  rock(edgeX(false, portrait ? 58 : 120), base - 2)
  fg.art(edgeX(true, portrait ? 30 : 76), base - 14, N.MUSHROOM_BIG, N.P)
  fg.art(edgeX(true, portrait ? 45 : 91), base - 9, N.MUSHROOM_SMALL, N.P)
  fg.art(edgeX(true, portrait ? 22 : 66), base - 8, N.MUSHROOM_SMALL, N.P)
  fg.art(edgeX(false, portrait ? 44 : 92), base - 16, N.PUMPKIN, N.P)
  fg.art(edgeX(false, portrait ? 32 : 79), base - 10, N.PUMPKIN, N.P)
  fg.art(edgeX(false, portrait ? 70 : 150), base - 6, N.MUSHROOM_BROWN, N.P)
  fg.art(edgeX(true, portrait ? 68 : 160), base - 24, N.MUSHROOM_BROWN, N.P)
  N.scatter(fg, { x: 0, y: belowRiver + 14, w: LW, h: H - belowRiver - 14 }, portrait ? 22 : 34, 61, (x, y, _i, rr) => {
    if (Math.abs(x - cx) < (portrait ? 34 : 52)) return
    fg.art(x, y - 4, rr() < 0.2 ? N.FLOWER : rr() < 0.3 ? N.FLOWER_RED : rr() < 0.6 ? N.TUFT_GOLD : N.TUFT, N.P)
  })
  fg.art(edgeX(false, portrait ? 30 : 164), heroY - (portrait ? 22 : 6), N.STUMP, N.P)
  if (!portrait) {
    fg.art(edgeX(true, 116), base - 46, N.LOG, N.P)
    fg.blit(B.fence(44), edgeX(true, 120), heroY - 30)
    fg.blit(B.lanternPost(), cx + 42, heroY - 40)
  } else {
    fg.blit(B.lanternPost(), cx + 36, heroY - 40)
  }
  N.bush(fg, edgeX(true, 10), H + 2, portrait ? 18 : 30, 'red', 71)
  N.bush(fg, edgeX(false, 8), H + 4, portrait ? 20 : 32, 'gold', 72)

  const big = portrait ? Math.round(H * 0.33) : Math.round(H * 0.74)
  const leftTree = N.makeMaple(big, 'orange', 101)
  const rightTree = N.makeMaple(Math.round(big * 0.94), 'red', 202)
  const leftBack = N.makeMaple(Math.round(big * 0.68), 'gold', 303)
  const rightBack = N.makeMaple(Math.round(big * 0.72), 'amber', 404)

  const logo = makeLogo('ASHU', portrait ? 5 : H < 235 ? 4 : 6)
  const logoY = Math.round(H * (portrait ? 0.09 : 0.075))
  const lanternX = cx + (portrait ? 36 : 42) + 6

  const leaf = leafSpot('leaf-title', edgeX(true, portrait ? 52 : 108) - M, heroY - (portrait ? 12 : 4))
  const hotspots: Hotspot[] = [leaf]

  return {
    hotspots,
    anchors: {
      subtitle: { x: W / 2, y: logoY + logo.h + 2 },
      start: { x: W / 2, y: heroY + (portrait ? 26 : 8) },
    },
    draw(out, t, state) {
      const px = -state.pointerX
      const off = (depth: number) => Math.round(px * depth) - M
      const s = state.started
      const push = s === null ? 0 : Math.min(1, s / 1.3)
      const ease = push * push
      out.d.set(sky.d)
      for (const c of clouds) {
        const span = W + 140
        const x = ((c.x + t * c.v) % span) - 90
        out.blit(c.s, x + Math.round(px * 1), c.y)
      }
      N.birds(out, t, H * 0.2, 4)
      out.blit(far, off(2), 0)
      out.blit(mid, off(3), Math.round(ease * 2))
      out.blit(forest, off(4), Math.round(ease * 4))
      out.blit(ground, off(6), 0)
      N.ripples(out, (x) => top(x), (x) => bot(x), t, W * (portrait ? 0.68 : 0.63), off(6))
      N.smoke(out, houseX + off(6) + 8, riverTop - 8 - house.h + 3, t)

      // the hero: waves hello, then walks into the woods
      const hx = cx + off(7) + 2
      let hyNow = heroY
      if (s === null) {
        const wave = t % 7 > 5.4
        drawHero(out, sheet, wave ? (t % 0.5 > 0.25 ? 'wave' : 'idle0') : idleFrame(t), hx, hyNow)
      } else {
        hyNow = Math.round(heroY - s * (portrait ? 46 : 36))
        drawHero(out, sheet, walkFrame(0, -1, t).name, hx - Math.round(push * 10), hyNow)
      }

      out.blit(fg, off(9), 0)
      // a fox friend beside the path, tail flicking
      const foxX = hx - (portrait ? 40 : 46) + off(9) - off(7)
      out.art(foxX, heroY - 13 - (t % 2.4 > 2.2 ? 1 : 0), N.FOX, N.P)
      out.glow(lanternX + off(9), heroY - 32, 14, 14, rgb('#ffd56e'), 4 + Math.sin(t * 7) * 1.2)

      const spread = Math.round(ease * W * 0.3)
      const inset = portrait ? -6 : W * 0.055
      N.drawMaple(out, leftBack, inset + (portrait ? 20 : 68) + Math.round(px * 7) - spread * 0.5, heroY - Math.round(H * (portrait ? 0.085 : 0.1)), t + 2)
      N.drawMaple(out, rightBack, W - inset - (portrait ? 14 : 72) + Math.round(px * 7) + spread * 0.5, heroY - Math.round(H * (portrait ? 0.1 : 0.12)), t + 4)
      N.drawMaple(out, leftTree, inset + Math.round(px * 11) - spread, H - (portrait ? 40 : 14), t)
      N.drawMaple(out, rightTree, W - inset + Math.round(px * 11) + spread, H - (portrait ? 54 : 24), t + 1)

      drawLeaf(out, leaf, t, state)
      N.fallingLeaves(out, t, portrait ? 26 : 38, 9)

      // logo letters drop in one at a time
      const lx = Math.round((W - logo.w) / 2)
      logo.letters.forEach((l, i) => {
        const k = bounce((t - 0.15 - i * 0.14) / 0.75)
        if (t < 0.15 + i * 0.14) return
        out.blit(l, lx + i * logo.step, Math.round(-l.h + (logoY + l.h) * k - ease * (logoY + l.h + 8)))
      })
      if (s === null && t > 2) {
        const g = Math.floor(t / 1.7) % 4
        N.sparkle(out, lx + g * logo.step + 8, logoY + 7, (t % 1.7) * 7)
      }
    },
  }
}
