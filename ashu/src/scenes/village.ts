import { Surface, rgb, rng, clamp } from '../art/raster.ts'
import { SKY } from '../art/palette.ts'
import * as N from '../art/nature.ts'
import * as B from '../art/buildings.ts'
import { drawHero, idleFrame, walkFrame } from '../art/hero.ts'
import type { SceneFactory, Hotspot } from './types.ts'
import { leafSpot, drawLeaf } from './common.ts'

type P2 = [number, number]

export const villageScene: SceneFactory = ({ w: W, h: H, focus, sheet, at }) => {
  const portrait = H > W * 1.05
  const F = focus
  const X = (f: number) => Math.round(F.x + F.w * f)
  const Y = (f: number) => Math.round(F.y + F.h * f)
  const clampX = (x: number, half: number) => Math.round(clamp(x, F.x + half, F.x + F.w - half))

  const hy = Y(portrait ? 0.2 : 0.3)
  const riverTop = Y(portrait ? 0.66 : 0.685)
  const riverH = Math.max(12, Math.round(F.h * 0.045))
  const riverBot = riverTop + riverH

  const lay = portrait
    ? {
        library: [clampX(X(0.73), 52), Y(0.43)] as P2,
        lab: [clampX(X(0.27), 54), Y(0.575)] as P2,
        cottage: [clampX(X(0.67), 52), Y(0.935)] as P2,
        contact: [X(0.23), Y(0.875)] as P2,
        summit: [X(0.5), Y(0.035)] as P2,
        cross: [X(0.6), Y(0.605)] as P2,
      }
    : {
        library: [clampX(X(0.19), 56), Y(0.575)] as P2,
        lab: [clampX(X(0.81), 58), Y(0.595)] as P2,
        cottage: [clampX(X(0.27), 56), Y(0.975)] as P2,
        contact: [X(0.67), Y(0.89)] as P2,
        summit: [X(0.52), Y(0.04)] as P2,
        cross: [X(0.5), Y(0.63)] as P2,
      }
  const bridgeX = portrait ? X(0.5) : X(0.46)
  const trail: P2 = [lay.summit[0] - 8, hy + 8]
  const cr = lay.cross

  const routes: Record<string, P2[]> = {
    summit: [cr, [portrait ? X(0.46) : cr[0] - 16, (cr[1] + hy) / 2], trail],
    library: [cr, [portrait ? lay.library[0] : cr[0] - 30, cr[1] - (portrait ? 20 : 2)], [lay.library[0], lay.library[1] + (portrait ? 16 : 14)], [lay.library[0], lay.library[1] + 3]],
    lab: [cr, [lay.lab[0] + 16, cr[1]], [lay.lab[0] + 16, lay.lab[1] + 3]],
    cottage: [cr, [bridgeX, riverTop - 6], [bridgeX, riverBot + 9], [portrait ? X(0.42) : X(0.42), lay.cottage[1] + 4], [lay.cottage[0], lay.cottage[1] + 3]],
    contact: [cr, [bridgeX, riverTop - 6], [bridgeX, riverBot + 9], [lay.contact[0] + 16, lay.contact[1] + 2]],
  }

  /* ---------- static backdrop ---------- */
  const bg = new Surface(W, H)
  N.skyBands(bg, SKY.slice(1), [0.18, 0.36, 0.54, 0.7, 0.84, 0.93], hy + 10)

  const mtn = new Surface(W, H)
  const sp = lay.summit
  N.mountains(
    mtn,
    [
      { x: W * 0.06, y: hy - (hy - sp[1]) * 0.55, hw: W * 0.24 },
      { x: W * 0.3, y: hy - (hy - sp[1]) * 0.4, hw: W * 0.2 },
      { x: W * 0.77, y: hy - (hy - sp[1]) * 0.65, hw: W * 0.26 },
      { x: W * 0.96, y: hy - (hy - sp[1]) * 0.42, hw: W * 0.2 },
    ],
    hy + 8,
    { lit: '#9a6488', shade: '#764a73', edge: '#c3859a', snow: '#ffe8cc', snowShade: '#d3a0ae' },
    7,
  )
  N.mountains(mtn, [{ x: sp[0], y: sp[1] + 10, hw: Math.max(F.w * (portrait ? 0.5 : 0.27), 80) }], hy + 10, { lit: '#825078', shade: '#613c64', edge: '#b77694', snow: '#fff0d8', snowShade: '#cf98ac' }, 19)
  // switchback trail up to the observatory
  const climb: P2[] = [trail, [sp[0] + 14, hy - (hy - sp[1]) * 0.22], [sp[0] - 9, hy - (hy - sp[1]) * 0.45], [sp[0] + 8, hy - (hy - sp[1]) * 0.66], [sp[0] - 2, sp[1] + 14]]
  for (let i = 0; i + 1 < climb.length; i++) {
    mtn.line(climb[i][0], climb[i][1], climb[i + 1][0], climb[i + 1][1], rgb('#e9b98a'))
    mtn.line(climb[i][0], climb[i][1] + 1, climb[i + 1][0], climb[i + 1][1] + 1, rgb('#4e3052'))
  }
  // tiny observatory on the peak
  mtn.box(sp[0] - 12, sp[1] + 8, 21, 10, rgb('#d9b886'), rgb('#1e0f14'))
  mtn.ellipse(sp[0] - 2, sp[1] + 8, 9, 7, rgb('#1e0f14'))
  mtn.ellipse(sp[0] - 2, sp[1] + 8, 8, 6, rgb('#4f9c88'))
  mtn.ellipse(sp[0] - 5, sp[1] + 6, 3, 2, rgb('#8fd0ae'))
  mtn.rect(sp[0] - 11, sp[1] + 9, 19, 2, rgb('#b8793f'))
  mtn.rect(sp[0] - 1, sp[1] + 1, 2, 8, rgb('#1d1730'))
  mtn.rect(sp[0] - 9, sp[1] + 12, 3, 3, rgb('#ffd56e'))
  mtn.rect(sp[0] + 3, sp[1] + 12, 3, 3, rgb('#ffd56e'))
  mtn.rect(sp[0] - 3, sp[1] + 13, 4, 5, rgb('#45251a'))
  mtn.rect(sp[0] + 12, sp[1] + 2, 1, 16, rgb('#45251a'))

  const land = new Surface(W, H)
  const back = N.ridge(hy - 4, 7, 0.024, 33)
  N.hill(land, back, '#7a4248', '#a05a48')
  N.forestRow(land, back, N.FAR_TONES, 41, 9, 15, 4)
  const near = N.ridge(hy + 9, 4, 0.03, 34)
  N.hill(land, near, '#8c4a32', '#c06a34')
  N.forestRow(land, near, N.NEAR_TONES, 42, 11, 18, 5)

  const groundTop = N.ridge(hy + 16, 3, 0.04, 35)
  N.meadow(land, groundTop, 77)
  const rTop = (x: number) => riverTop + Math.sin(x * 0.028 + 0.6) * 3
  const rBot = (x: number) => riverBot + Math.sin(x * 0.028 + 1.1) * 3
  N.water(land, rTop, rBot)

  let seed = 3
  for (const route of Object.values(routes)) {
    N.path(land, route.map(([x, y]) => [x, y, portrait ? 13 : 15] as [number, number, number]), seed++)
  }
  N.path(land, [[lay.cross[0] - 3, lay.cross[1], 26], [lay.cross[0] + 3, lay.cross[1], 26]], 2)
  const br = B.bridge(22, riverH + 16)
  land.blit(br, bridgeX - 11, Math.round(rTop(bridgeX)) - 8)

  // leaf piles and undergrowth
  const rr = rng(8)
  const nearPath = (x: number, y: number, pad: number) =>
    Object.values(routes).some((route) =>
      route.slice(1).some((b, i) => {
        const a = route[i]
        const dx = b[0] - a[0]
        const dy = b[1] - a[1]
        const k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1)
        return Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k) < pad
      }),
    )
  const inRiver = (x: number, y: number) => y > rTop(x) - 8 && y < rBot(x) + 8
  const clear = (x: number, y: number, pad = 14) => !nearPath(x, y, pad) && !inRiver(x, y) && Math.hypot(x - lay.contact[0], y - lay.contact[1]) > 20
  const area = (W * (H - hy - 20)) / 100
  N.scatter(land, { x: 0, y: hy + 24, w: W, h: H - hy - 26 }, Math.round(area / 9), 9, (x, y, _i, r) => {
    if (!clear(x, y, 16)) return
    const k = r()
    if (k < 0.16) N.leafPile(land, x, y, 7 + Math.floor(r() * 9), Math.floor(r() * 999))
    else if (k < 0.4) land.art(x, y - 4, N.TUFT_GOLD, N.P)
    else if (k < 0.55) land.art(x, y - 4, N.TUFT, N.P)
    else if (k < 0.62) land.art(x, y - 7, N.MUSHROOM_SMALL, N.P)
    else if (k < 0.68) land.art(x, y - 5, N.MUSHROOM_BROWN, N.P)
    else if (k < 0.75) land.art(x, y - 5, r() < 0.5 ? N.FLOWER : N.FLOWER_RED, N.P)
    else if (k < 0.81) land.art(x, y - 4, N.ROCK_SMALL, N.P)
    else if (k < 0.85) land.art(x, y - 6, N.ROCK, N.P)
    else if (k < 0.89) N.bush(land, x, y, 7 + Math.floor(r() * 5), r() < 0.5 ? 'red' : 'gold', Math.floor(r() * 999))
  })
  N.litterLeaves(land, { x: 0, y: hy + 20, w: W, h: H - hy - 20 }, Math.round(area / 3), 17)

  /* ---------- things that stand up, sorted by their base line ---------- */
  type Item = { y: number; draw: (out: Surface, t: number) => void }
  const items: Item[] = []
  const still = (s: Surface, cx: number, base: number) => items.push({ y: base, draw: (o) => o.blit(s, cx - s.w / 2, base - s.h + 1) })

  const library = B.library()
  const lab = B.lab()
  const cottage = B.cottage()
  still(library, lay.library[0], lay.library[1])
  still(lab, lay.lab[0], lay.lab[1])
  still(cottage, lay.cottage[0], lay.cottage[1])
  still(B.mailbox(), lay.contact[0], lay.contact[1])
  still(B.lanternPost(), lay.cross[0] + 22, lay.cross[1] - 6)
  still(B.fence(portrait ? 26 : 40), lay.cottage[0] + (portrait ? -50 : 76), lay.cottage[1] - 6)
  const props = new Surface(W, H)
  props.art(lay.cottage[0] + 46, lay.cottage[1] - 9, N.PUMPKIN, N.P)
  props.art(lay.cottage[0] + 57, lay.cottage[1] - 6, N.PUMPKIN, N.P)
  props.art(lay.cottage[0] - 60, lay.cottage[1] - 11, N.MUSHROOM_BIG, N.P)
  props.art(lay.lab[0] - 62, lay.lab[1] - 9, N.STUMP, N.P)
  items.push({ y: lay.cottage[1], draw: (o) => o.blit(props, 0, 0) })

  const trees: [number, number, number, N.MapleKind][] = portrait
    ? [
        [X(0.02), Y(0.34), 62, 'orange'], [X(0.28), Y(0.31), 46, 'gold'], [X(0.99), Y(0.62), 70, 'red'], [X(0.13), Y(0.44), 56, 'red'], [X(0.34), Y(0.41), 38, 'amber'],
        [X(0.01), Y(0.78), 78, 'gold'], [X(1.02), Y(0.8), 66, 'orange'], [X(0.03), Y(1.05), 56, 'red'],
      ]
    : [
        [X(0.02), Y(0.5), 76, 'gold'], [X(0.34), Y(0.45), 56, 'orange'], [X(0.66), Y(0.46), 62, 'red'], [X(0.98), Y(0.52), 80, 'orange'],
        [X(0.02), Y(1.02), 110, 'red'], [X(0.58), Y(1.06), 76, 'amber'], [X(0.99), Y(1.01), 104, 'gold'], [X(0.82), Y(0.93), 68, 'orange'],
      ]
  // fill any margin outside the focus area
  if (F.x > 60) trees.push([F.x - 30, Y(0.7), 90, 'red'])
  if (W - F.x - F.w > 60) trees.push([F.x + F.w + 30, Y(0.7), 90, 'gold'])
  trees.forEach(([x, y, h, k], i) => {
    const m = N.makeMaple(h, k, 500 + i * 13)
    items.push({ y, draw: (o, t) => N.drawMaple(o, m, x, y, t + i * 1.7) })
  })
  for (const [x, y, h] of portrait ? [[X(0.93), Y(0.29), 40], [X(0.27), Y(0.39), 34], [X(0.04), Y(0.47), 40]] : [[X(0.42), Y(0.4), 36], [X(0.92), Y(0.4), 44], [X(0.37), Y(0.43), 26]]) {
    still(N.makeSpruce(h, x), x, y)
  }

  /* ---------- the walker ---------- */
  const doorOf = (id: string): P2 => routes[id]?.[routes[id].length - 1] ?? lay.cross
  let here = at && routes[at] ? at : ''
  let pos: P2 = here ? doorOf(here) : [lay.cross[0], lay.cross[1] + 4]
  let journey: { pts: P2[]; len: number; start: number; dur: number } | null = null

  const along = (pts: P2[], dist: number): { p: P2; dx: number; dy: number } => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const dx = pts[i + 1][0] - pts[i][0]
      const dy = pts[i + 1][1] - pts[i][1]
      const l = Math.hypot(dx, dy)
      if (dist <= l || i + 2 === pts.length) {
        const k = clamp(dist / (l || 1), 0, 1)
        return { p: [pts[i][0] + dx * k, pts[i][1] + dy * k], dx, dy }
      }
      dist -= l
    }
    return { p: pts[0], dx: 0, dy: 1 }
  }

  /* ---------- hotspots ---------- */
  const box = (id: string, label: string, cx: number, base: number, w: number, h: number): Hotspot => ({ id, label, x: Math.round(cx - w / 2), y: Math.round(base - h), w, h, kind: 'place' })
  const leaf = leafSpot('leaf-village', portrait ? X(0.9) : X(0.445), portrait ? Y(0.74) : Y(0.82))
  const hotspots: Hotspot[] = [
    box('summit', 'Horizon', sp[0], sp[1] + Math.max(40, Math.round((hy - sp[1]) * 0.66)), portrait ? 74 : 96, Math.max(40, Math.round((hy - sp[1]) * 0.66))),
    box('library', 'Library', lay.library[0], lay.library[1] + 2, 88, 104),
    box('lab', 'Projects', lay.lab[0], lay.lab[1] + 2, 92, 86),
    box('cottage', 'About', lay.cottage[0], lay.cottage[1] + 2, 90, 80),
    box('contact', 'Contact', lay.contact[0], lay.contact[1] + 3, 36, 38),
    leaf,
  ]
  const out2 = items.sort((a, b) => a.y - b.y)

  const clouds = Array.from({ length: portrait ? 3 : 6 }, (_, i) => ({ s: N.makeCloud(30 + ((i * 17) % 34), 60 + i), x: (i * (W + 100)) / 6 + 20, y: Math.round(4 + ((i * 29) % Math.max(10, hy * 0.5))), v: 1.4 + (i % 3) }))

  return {
    hotspots,
    anchors: {},
    walk(to, now) {
      if (!routes[to]) return 0
      if (journey) pos = along(journey.pts, ((now - journey.start) / journey.dur) * journey.len).p
      if (to === here && !journey) return 0.01
      const out: P2[] = [pos]
      if (here && !journey) out.push(...[...routes[here]].reverse().slice(1))
      else out.push(lay.cross)
      out.push(...routes[to].slice(1))
      let len = 0
      for (let i = 0; i + 1 < out.length; i++) len += Math.hypot(out[i + 1][0] - out[i][0], out[i + 1][1] - out[i][1])
      const dur = clamp(len / 150, 0.5, 1.6)
      journey = { pts: out, len, start: now, dur }
      here = to
      return dur
    },
    draw(out, t, state) {
      out.d.set(bg.d)
      for (const c of clouds) out.blit(c.s, ((c.x + t * c.v) % (W + 100)) - 70, c.y)
      out.blit(mtn, 0, 0)
      // flag on the summit
      for (let i = 0; i < 9; i++) out.rect(sp[0] + 13 + i, sp[1] + 2 + Math.round(Math.sin(t * 5 - i * 0.8) * (i / 6)), 1, 5 - (i >> 2), rgb(i < 3 ? '#d0503b' : '#a83a36'))
      N.birds(out, t, Math.max(6, sp[1] + 14), 12)
      out.blit(land, 0, 0)
      N.ripples(out, rTop, rBot, t, W * 0.63)
      // bridge sits above the ripples
      out.blit(br, bridgeX - 11, Math.round(rTop(bridgeX)) - 8)

      let hp = pos
      let frame = idleFrame(t)
      let flip = false
      if (journey) {
        const k = (t - journey.start) / journey.dur
        const a = along(journey.pts, clamp(k, 0, 1) * journey.len)
        hp = a.p
        if (k >= 1 || k < 0) {
          pos = a.p
          journey = null
        } else {
          const f = walkFrame(a.dx, a.dy, t)
          frame = f.name
          flip = f.flip
        }
      }
      let heroDrawn = false
      const hero = () => {
        drawHero(out, sheet, frame, hp[0], hp[1] + 2, flip)
        heroDrawn = true
      }
      for (const it of out2) {
        if (!heroDrawn && it.y > hp[1] + 2) hero()
        it.draw(out, t)
      }
      if (!heroDrawn) hero()

      // living details
      N.smoke(out, lay.cottage[0] + 27, lay.cottage[1] - 87, t)
      const lx = lay.lab[0] - 52
      const ly = lay.lab[1] - 99
      out.rect(lx + 78, ly + 8, 3, 3, rgb(t % 1.4 > 0.7 ? '#ff6b4a' : '#7e2a2d'))
      out.glow(lx + 30, ly + 68, 16, 16, rgb('#a8ecd2'), 2 + Math.sin(t * 2) * 1.5)
      out.glow(lay.cross[0] + 22, lay.cross[1] - 34, 15, 15, rgb('#ffd56e'), 4 + Math.sin(t * 8))
      for (let i = 0; i < 6; i++) {
        const a = t * 0.5 + i * 1.05
        N.sparkle(out, Math.round(lay.library[0] + Math.cos(a) * 44), Math.round(lay.library[1] - 70 + Math.sin(a * 1.6) * 28), t * 4 + i * 2, i % 2 ? '#ffe474' : '#e9c6ff')
      }
      drawLeaf(out, leaf, t, state)
      N.fallingLeaves(out, t, portrait ? 18 : 30, 23)
    },
  }
}
