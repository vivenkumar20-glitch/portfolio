import { Surface, rgb, rng, noise1 } from '../art/raster.ts'
import { INK, NIGHT, WOOD } from '../art/palette.ts'
import * as N from '../art/nature.ts'
import { drawHero } from '../art/hero.ts'
import type { SceneFactory, Hotspot } from './types.ts'
import { leafSpot, drawLeaf, drawMarker } from './common.ts'

const c = rgb

export const summitScene: SceneFactory = ({ w: W, h: H, focus: F, sheet }) => {
  const cx = Math.round(F.x + F.w / 2)
  const hy = Math.round(F.y + F.h * 0.55)
  const half = Math.round(Math.min(F.w, 320) / 2)
  const ledge = Math.round(F.y + F.h * (H > W * 1.05 ? 0.72 : 0.8))

  const sky = new Surface(W, H)
  N.skyBands(sky, NIGHT, [0.2, 0.35, 0.49, 0.62, 0.73, 0.83, 0.92], hy + 8)
  sky.rect(0, hy + 8, W, H - hy - 8, c(NIGHT[7]))
  const sunX = cx + Math.round(half * 0.34)
  N.sun(sky, sunX, hy - 14, 15)

  const land = new Surface(W, H)
  const range = (base: number, height: number, count: number, cols: Parameters<typeof N.mountains>[3], seed: number) => {
    const r = rng(seed)
    const peaks = Array.from({ length: count }, (_, i) => ({ x: ((i + 0.2 + r() * 0.6) / count) * W, y: base - height * (0.55 + r() * 0.45), hw: (W / count) * (0.8 + r() * 0.5) }))
    N.mountains(land, peaks, base, cols, seed)
  }
  const mist = (y: number, col: string) => {
    land.dither(0, y - 5, W, 3, c(col), 4)
    land.dither(0, y - 2, W, 3, c(col), 9)
    land.rect(0, y + 1, W, 3, c(col))
    land.dither(0, y + 4, W, 3, c(col), 8)
  }
  const n = Math.max(3, Math.round(W / 85))
  range(hy + 14, Math.min(72, F.h * 0.3), n, { lit: '#8a5679', shade: '#6b4269', edge: '#c3788a', snow: '#f5cdbd', snowShade: '#b98098' }, 4)
  mist(hy + 10, '#b0626a')
  range(hy + 34, Math.min(46, F.h * 0.19), n + 2, { lit: '#5c3a5e', shade: '#472c4e', edge: '#80506e' }, 9)
  mist(hy + 30, '#70415f')
  const hill = N.ridge(hy + 36, 7, 0.025, 14)
  N.hill(land, hill, '#4a2338', '#6d3040')
  N.forestRow(land, hill, [['#5a2430', '#80343a', false], ['#70351f', '#9c5026', false], ['#22302c', '#34463a', true], ['#6b4616', '#96651c', false]], 15, 8, 14, 4)
  const valley = N.ridge(hy + 54, 3, 0.03, 16)
  N.hill(land, valley, '#35203a', '#4e2c48')
  // a lake holding the last light
  const lakeX = cx + Math.round(half * 0.3)
  for (let j = 0; j < 12; j++) {
    const w = Math.round(70 * Math.sqrt(1 - ((j - 6) / 6.5) ** 2))
    land.rect(lakeX - w / 2, hy + 62 + j, w, 1, c(j < 2 ? '#c96a47' : j < 5 ? '#70415f' : '#4a2f58'))
  }
  N.forestRow(land, (x) => hy + 86 + Math.sin(x * 0.04) * 5, [['#2a1426', '#45203a', false], ['#1a2224', '#2a3830', true]], 17, 12, 20, 6)
  land.rect(0, hy + 92, W, H - hy - 92, c('#231426'))

  // the lookout in the foreground
  const cliff = new Surface(W, H)
  const nz = noise1(61)
  const edge = cx + Math.round(half * 0.55)
  const topAt = (x: number) => {
    if (x < edge - 30) return ledge - Math.round(Math.max(0, edge - 30 - x) * 0.04) + nz(x * 0.09) * 2
    if (x < edge) return ledge + ((x - edge + 30) / 30) * 5 + nz(x * 0.2) * 2
    return ledge + 5 + (x - edge) * 1.25 + nz(x * 0.15) * 5
  }
  for (let x = 0; x < W; x++) {
    const y = Math.round(topAt(x))
    for (let j = y; j < H; j++) {
      const d = j - y
      const col = d < 3 ? '#a97d2c' : d < 5 ? '#76552a' : d < 8 ? '#5b3a34' : '#3d2436'
      cliff.px(x, j, c(col))
    }
    cliff.px(x, y, c('#e6a21e'))
  }
  // boulders set into the rock face
  const br = rng(72)
  for (let i = 0; i < Math.round((edge + 60) * Math.max(10, H - ledge) / 260); i++) {
    const x = Math.round(br() * (edge + 50))
    const y = Math.round(topAt(x) + 12 + br() * Math.max(4, H - ledge - 10))
    const w = 5 + Math.floor(br() * 9)
    if (y < topAt(x) + 10 || y < topAt(x + w) + 8) continue
    cliff.rect(x + 1, y, w - 2, 1, c('#60405a'))
    cliff.rect(x, y + 1, w, 3, c('#4a2d42'))
    cliff.rect(x + 1, y + 4, w - 2, 1, c('#2a1728'))
  }
  N.scatter(cliff, { x: 0, y: ledge + 2, w: edge - 16, h: Math.min(40, H - ledge - 4) }, Math.round(edge / 7), 5, (x, y, _i, r) => {
    if (y < topAt(x) + 2) return
    const k = r()
    if (k < 0.45) cliff.art(x, y - 4, N.TUFT_GOLD, N.P)
    else if (k < 0.6) cliff.art(x, y - 4, N.ROCK_SMALL, N.P)
    else if (k < 0.7) cliff.art(x, y - 7, N.MUSHROOM_SMALL, N.P)
    else N.leafPile(cliff, x, y, 6, Math.floor(r() * 99))
  })

  // tent
  const tx = cx - Math.min(70, half - 30)
  cliff.poly([[tx - 26, ledge + 1], [tx - 2, ledge - 30], [tx + 24, ledge + 1]], c(INK))
  cliff.poly([[tx - 24, ledge], [tx - 2, ledge - 27], [tx + 6, ledge]], c('#a83a36'))
  cliff.poly([[tx + 6, ledge], [tx - 2, ledge - 27], [tx + 22, ledge]], c('#7e2a2d'))
  cliff.poly([[tx - 14, ledge], [tx - 3, ledge - 17], [tx + 1, ledge]], c('#2a1216'))
  cliff.line(tx - 24, ledge - 1, tx - 2, ledge - 27, c('#d0503b'))
  cliff.rect(tx - 3, ledge - 34, 2, 6, c(WOOD[3]))

  // telescope on its tripod
  const sx = cx + Math.round(half * 0.36)
  const feet = Math.round(topAt(sx)) + 2
  cliff.stroke(sx, feet - 18, sx - 8, feet, 2, 2, c(WOOD[3]))
  cliff.stroke(sx, feet - 18, sx + 8, feet, 2, 2, c(WOOD[3]))
  cliff.stroke(sx, feet - 18, sx + 1, feet + 1, 2, 2, c(WOOD[2]))
  cliff.stroke(sx - 9, feet - 14, sx + 11, feet - 28, 6, 8, c(INK))
  cliff.stroke(sx - 8, feet - 15, sx + 10, feet - 27, 4, 6, c('#b8793f'))
  cliff.line(sx - 8, feet - 16, sx + 9, feet - 28, c('#ffe474'))
  cliff.rect(sx - 12, feet - 14, 5, 3, c('#3a2a40'))

  const fireX = cx - Math.min(34, half - 54)
  const fireY = ledge + 8
  for (const [dx, dy] of [[-9, 0], [-5, 3], [1, 4], [7, 2], [10, -1]]) cliff.art(fireX + dx - 3, fireY + dy - 2, N.ROCK_SMALL, N.P)
  cliff.stroke(fireX - 7, fireY - 2, fireX + 7, fireY + 2, 3, 3, c(WOOD[3]))
  cliff.stroke(fireX + 7, fireY - 2, fireX - 7, fireY + 2, 3, 3, c(WOOD[2]))

  const flagX = sx - 42
  const flagY = Math.round(topAt(flagX)) + 1
  cliff.rect(flagX, flagY - 40, 2, 40, c(WOOD[4]))
  cliff.rect(flagX - 2, flagY - 2, 6, 3, c('#5b3a34'))
  cliff.ellipse(flagX + 1, flagY - 41, 2, 2, c('#ffcb3d'))

  const tree = N.makeMaple(Math.min(104, Math.round(F.h * 0.46)), 'red', 909)
  const treeX = Math.max(F.x + 2, cx - half - 6)

  const vr = rng(19)
  const lights = Array.from({ length: 16 }, () => ({ x: Math.round(cx - half + vr() * half * 2), y: Math.round(hy + 58 + vr() * 26), p: vr() * 6 }))
  const stars = Array.from({ length: Math.round((W * hy) / 500) }, () => ({ x: Math.floor(vr() * W), y: Math.floor(vr() * hy * 0.55), p: vr() * 6, big: vr() < 0.08 }))
  const hero = { x: sx - 17, y: Math.round(topAt(sx - 17)) + 2 }
  const leaf = leafSpot('leaf-summit', cx - half + 22, Math.max(F.y + 26, hy - 30))
  const hs = (id: string, label: string, x: number, y: number, w: number, h: number): Hotspot => ({ id, label, x, y, w, h, kind: 'thing' })
  const hotspots: Hotspot[] = [
    hs('telescope', 'Look through the telescope', sx - 13, feet - 36, 28, 36),
    hs('fire', 'Sit by the campfire', fireX - 12, fireY - 18, 25, 24),
    hs('flag', 'Read the flag', flagX - 2, flagY - 44, 20, 24),
    hs('tent', 'Peek into the tent', tx - 24, ledge - 28, 34, 28),
    leaf,
  ]

  return {
    hotspots,
    anchors: {},
    draw(out, t, state) {
      out.d.set(sky.d)
      for (const s of stars) {
        const v = Math.sin(t * 1.4 + s.p)
        if (v < -0.6) continue
        out.px(s.x, s.y, c(v > 0.4 ? '#fff2ce' : '#c9a0bc'))
        if (s.big && v > 0.55) N.sparkle(out, s.x, s.y, 1)
      }
      const shoot = t % 9
      if (shoot < 0.7) {
        const x = Math.round(W * 0.2 + shoot * 130)
        const y = Math.round(F.y + 14 + shoot * 46)
        out.line(x - 14, y - 5, x, y, c('#c9a0bc'))
        out.line(x - 5, y - 2, x, y, c('#fff2ce'))
      }
      out.blit(land, 0, 0)
      for (const l of lights) if (Math.sin(t * 1.1 + l.p) > -0.7 && l.y > hy + 50) out.rect(l.x, l.y, 2, 1, c('#ffd56e'))
      for (let j = 0; j < 5; j++) out.rect(sunX - 8 + Math.round(Math.sin(t * 2 + j * 2) * 4), hy + 64 + j * 2, 14 - j * 2, 1, c(j % 2 ? '#c96a47' : '#eb9446'))
      N.birds(out, t * 0.7, hy - 46, 21)
      out.blit(cliff, 0, 0)

      // waving flag
      for (let i = 0; i < 18; i++) {
        const y = flagY - 39 + Math.round(Math.sin(t * 5 - i * 0.55) * (i / 8))
        out.rect(flagX + 2 + i, y, 1, 11 - Math.floor(i / 4), c(Math.sin(t * 5 - i * 0.55) > 0 ? '#d0503b' : '#a83a36'))
        if (i >= 5 && i <= 9) out.rect(flagX + 2 + i, y + 3, 1, 3, c('#ffcb3d'))
      }
      out.glow(fireX, fireY - 8, 40, 30, c('#ff9a3c'), 7 + Math.sin(t * 9) * 0.8)
      N.flame(out, fireX, fireY, 13, 17, t)
      drawHero(out, sheet, 'upIdle', hero.x, hero.y)
      N.drawMaple(out, tree, treeX, Math.round(topAt(treeX)) + 6, t, 1)
      // fireflies
      const q = rng(33)
      for (let i = 0; i < 16; i++) {
        const x = cx - half + q() * half * 2 + Math.sin(t * 0.7 + i) * 8
        const y = ledge - 40 + q() * 46 + Math.cos(t * 0.9 + i * 2) * 6
        if (Math.sin(t * 2 + i * 1.9) > 0) {
          out.glow(x, y, 3, 3, c('#ffe474'), 8)
          out.px(x, y, c('#fff6cf'))
        }
      }
      drawLeaf(out, leaf, t, state)
      N.fallingLeaves(out, t, 12, 44)
      for (const h of hotspots) if (h.kind === 'thing') drawMarker(out, h.x + h.w / 2, h.y - 8, t, state.hover === h.id)
    },
  }
}
