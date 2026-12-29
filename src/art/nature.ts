import { Surface, rgb, rng, noise1, BAYER, clamp } from './raster.ts'
import type { Color, Pt, Pal } from './raster.ts'
import { INK, MAPLE_ORANGE, MAPLE_GOLD, MAPLE_RED, MAPLE_AMBER, GREEN, WOOD, STONE } from './palette.ts'

/* ---------------- sky ---------------- */

/** Hard colour bands joined by a thin ordered-dither seam, as on a 16-bit console. */
export function skyBands(s: Surface, colors: string[], stops: number[], y1: number) {
  const seam = 6
  for (let y = 0; y < Math.min(s.h, y1); y++) {
    for (let x = 0; x < s.w; x++) {
      const th = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16
      const yy = y + (th - 0.5) * seam
      let i = 0
      while (i < stops.length && yy >= stops[i] * y1) i++
      s.d[y * s.w + x] = rgb(colors[Math.min(i, colors.length - 1)])
    }
  }
}

export function sun(s: Surface, cx: number, cy: number, r: number) {
  s.glow(cx, cy, Math.round(r * 2.4), Math.round(r * 2), rgb('#ffdd85'), 4)
  s.ellipse(cx, cy, r + 2, r + 2, rgb('#ffd465'))
  s.ellipse(cx, cy, r, r, rgb('#ffeaa6'))
  s.ellipse(cx - 2, cy - 2, Math.round(r * 0.66), Math.round(r * 0.66), rgb('#fff6cf'))
}

export function makeCloud(w: number, seed: number): Surface {
  const r = rng(seed)
  const h = Math.round(w * 0.42)
  const s = new Surface(w, h)
  const puffs: [number, number, number][] = []
  const n = 6 + Math.floor(r() * 3)
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    const rad = Math.round(w * (0.07 + Math.sin(t * Math.PI) * 0.1 + r() * 0.03))
    puffs.push([Math.round(rad + t * (w - rad * 2 - 1)), h - Math.round(rad * 0.7) - 2, rad])
  }
  for (const [x, y, rad] of puffs) s.ellipse(x, y + 1, rad, rad * 0.72, rgb('#a65a66'))
  for (const [x, y, rad] of puffs) s.ellipse(x, y - 1, rad - 1, rad * 0.66, rgb('#e3906b'))
  for (const [x, y, rad] of puffs) s.ellipse(x - 1, y - 3, rad - 2, rad * 0.55, rgb('#f9bd7c'))
  for (const [x, y, rad] of puffs) s.ellipse(x - 2, y - 5, rad * 0.55, rad * 0.3, rgb('#ffe0a8'))
  // flat, shaded underside
  for (let y = h - 3; y < h; y++) for (let x = 0; x < w; x++) s.px(x, y, 0)
  for (let x = 0; x < w; x++) if (s.get(x, h - 4)) s.px(x, h - 4, rgb('#8d4a68'))
  return s
}

/* ---------------- mountains & hills ---------------- */

export interface Peak {
  x: number
  y: number
  hw: number
}

export function mountains(
  s: Surface,
  peaks: Peak[],
  base: number,
  cols: { lit: string; shade: string; edge: string; snow?: string; snowShade?: string },
  seed: number,
) {
  const n = noise1(seed)
  const order = [...peaks].sort((a, b) => a.y - b.y)
  order.reverse() // low peaks first, tall ones behind would hide them
  for (const p of order) {
    const h = base - p.y
    const snowDepth = h * 0.3
    for (let x = Math.floor(p.x - p.hw); x <= p.x + p.hw; x++) {
      const d = Math.abs(x - p.x) / p.hw
      const top = Math.round(p.y + h * Math.pow(d, 0.92) + (d > 0.04 ? n(x * 0.16) * 3 + n(x * 0.5) * 1.2 : 0))
      for (let y = top; y < base; y++) {
        const depth = y - p.y
        // jagged ridge running down from the summit separates light from shade
        const ridge = p.x + depth * 0.18 + n(depth * 0.13 + 40) * 6 + n(depth * 0.6) * 1.5
        const lit = x < ridge
        let c = lit ? cols.lit : cols.shade
        if (cols.snow && depth < snowDepth + n(x * 0.23 + 7) * 7 + n(x * 0.7) * 2) {
          c = lit ? cols.snow : cols.snowShade!
        }
        if (y === top && lit) c = cols.edge
        s.px(x, y, rgb(c))
      }
      // gullies
      if ((x * 7 + seed) % 11 === 0) {
        const gy = top + 6 + Math.floor((n(x) + 1) * h * 0.18)
        for (let k = 0; k < 7 && gy + k < base; k++) {
          const gx = x + (x < p.x ? -(k >> 1) : k >> 1)
          if (s.get(gx, gy + k) === rgb(cols.lit)) s.px(gx, gy + k, rgb(cols.shade))
        }
      }
    }
  }
}

export function hill(s: Surface, yAt: (x: number) => number, color: string, rim: string, bottom = s.h) {
  for (let x = 0; x < s.w; x++) {
    const y = Math.round(yAt(x))
    s.rect(x, y, 1, bottom - y, rgb(color))
    s.px(x, y, rgb(rim))
  }
}

export function ridge(base: number, amp: number, freq: number, seed: number) {
  const n = noise1(seed)
  return (x: number) => base + n(x * freq) * amp + n(x * freq * 3.1 + 9) * amp * 0.3
}

/** Tiny trees used to build a distant forest. */
function farTree(s: Surface, x: number, y: number, h: number, col: string, lit: string, conifer: boolean) {
  if (conifer) {
    for (let j = 0; j < h; j++) {
      const w = Math.max(0, Math.round((j / h) * h * 0.34) + (j % 3 === 2 ? -1 : 0))
      s.rect(x - w, y - h + j, w * 2 + 1, 1, rgb(col))
      s.px(x - w, y - h + j, rgb(lit))
    }
  } else {
    const r = Math.max(2, Math.round(h * 0.38))
    s.rect(x, y - 3, 1, 3, rgb(col))
    s.ellipse(x, y - r - 1, r, r, rgb(col))
    s.ellipse(x - 1, y - r - 2, r - 2, r - 2, rgb(lit))
  }
}

export const FAR_TONES: [string, string, boolean][] = [
  ['#7d3f45', '#9c5247', false],
  ['#94503d', '#bd6e3c', false],
  ['#8c4a3a', '#b1643a', false],
  ['#54394b', '#6d4a52', true],
  ['#a0632f', '#cc8a37', false],
]
export const NEAR_TONES: [string, string, boolean][] = [
  ['#8c2f22', '#c4492a', false],
  ['#b5561f', '#e8822b', false],
  ['#b97d1c', '#eeb031', false],
  ['#27432f', '#3f6338', true],
  ['#7a2a2c', '#a93c36', false],
]

export function forestRow(
  s: Surface,
  yAt: (x: number) => number,
  tones: [string, string, boolean][],
  seed: number,
  hMin: number,
  hMax: number,
  step = 4,
) {
  const r = rng(seed)
  for (let x = -4; x < s.w + 4; x += step + Math.floor(r() * 3)) {
    const [c, l, con] = tones[Math.floor(r() * tones.length)]
    const h = Math.round(hMin + r() * (hMax - hMin))
    const y = Math.round(yAt(x) + 2 + r() * 3)
    farTree(s, x, y, con ? h + 3 : h, c, l, con)
  }
}

/* ---------------- maples ---------------- */

const LEAF_STAMPS = [
  ['.x.', 'xxx', '.x.'],
  ['xx.', 'xxx', '.xx'],
  ['x.x', 'xxx', '.x.'],
  ['.xx', 'xxx', 'xx.'],
  ['.x.x', 'xxxx', '.xx.'],
]

function stamp(s: Surface, x: number, y: number, st: string[], c: Color) {
  for (let j = 0; j < st.length; j++) for (let i = 0; i < st[j].length; i++) if (st[j][i] === 'x') s.px(x + i - 1, y + j - 1, c)
}

/** One rounded mass of leaves, lit from the upper left. */
export function leafClump(rx: number, ry: number, ramp: string[], seed: number, dim = 0): Surface {
  const r = rng(seed)
  const pad = 5
  const s = new Surface(rx * 2 + pad * 2, ry * 2 + pad * 2)
  const cx = rx + pad
  const cy = ry + pad
  const col = (i: number) => rgb(ramp[clamp(i - dim, 0, ramp.length - 1)])
  s.ellipse(cx, cy + 1, rx - 2, ry - 2, col(1))
  s.ellipse(cx + 1, cy + Math.round(ry * 0.3), Math.round(rx * 0.75), Math.round(ry * 0.6), col(0))

  const leaves: [number, number, number, number][] = []
  const n = Math.round(rx * ry * 0.3)
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2
    const d = Math.sqrt(r()) * 1.04
    const dx = Math.cos(a) * d
    const dy = Math.sin(a) * d
    const light = -dx * 0.5 - dy * 0.85 + (r() - 0.5) * 0.7
    const idx = light < -0.45 ? 0 : light < 0 ? 1 : light < 0.45 ? 2 : light < 0.86 ? 3 : 4
    leaves.push([Math.round(cx + dx * rx), Math.round(cy + dy * ry), idx, Math.floor(r() * LEAF_STAMPS.length)])
  }
  // ragged silhouette
  const edge = Math.round((rx + ry) * 0.7)
  for (let i = 0; i < edge; i++) {
    const a = (i / edge) * Math.PI * 2 + r() * 0.2
    const idx = Math.sin(a) < -0.3 ? (Math.cos(a) < 0 ? 3 : 2) : Math.sin(a) > 0.4 ? 0 : 1
    leaves.push([Math.round(cx + Math.cos(a) * (rx + r() * 2 - 0.5)), Math.round(cy + Math.sin(a) * (ry + r() * 2 - 0.5)), idx, Math.floor(r() * 4)])
  }
  leaves.sort((a, b) => a[1] - b[1])
  for (const [x, y, idx, k] of leaves) {
    if (idx > 0) stamp(s, x, y + 1, LEAF_STAMPS[k], col(idx - 1))
    stamp(s, x, y, LEAF_STAMPS[k], col(idx))
  }
  s.outline(rgb(dim ? '#3d1418' : '#4a1a17'))
  return s
}

export interface Maple {
  trunk: Surface
  clumps: { surf: Surface; x: number; y: number; phase: number }[]
  /** base of the trunk inside the tree's own box */
  ax: number
  ay: number
}

export type MapleKind = 'orange' | 'gold' | 'red' | 'amber'
const RAMPS = { orange: MAPLE_ORANGE, gold: MAPLE_GOLD, red: MAPLE_RED, amber: MAPLE_AMBER }

/** height = total height in pixels */
export function makeMaple(height: number, kind: MapleKind, seed: number): Maple {
  const r = rng(seed)
  const ramp = RAMPS[kind]
  const spread = Math.round(height * 0.4)
  const w = spread * 2 + 20
  const trunk = new Surface(w, height + 4)
  const ax = Math.floor(w / 2)
  const ay = height
  const tw = Math.max(3, Math.round(height / 11))
  const top = Math.round(height * 0.34)
  const lean = (r() - 0.5) * height * 0.08

  trunk.stroke(ax, ay, ax + lean, top, tw + 1, tw * 0.55, rgb(WOOD[2]))
  const limbs: [number, number, number, number][] = [
    [ax + lean * 0.5, height * 0.56, ax - spread * 0.62, height * 0.34],
    [ax + lean * 0.6, height * 0.5, ax + spread * 0.66, height * 0.3],
    [ax + lean * 0.9, height * 0.4, ax - spread * 0.2, height * 0.14],
  ]
  for (const [x0, y0, x1, y1] of limbs) trunk.stroke(x0, y0, x1, y1, tw * 0.55, 1, rgb(WOOD[2]))
  // light on the left of the wood, shade on the right, bark flecks
  const wood = rgb(WOOD[2])
  const marks: [number, number, Color][] = []
  for (let y = 0; y < trunk.h; y++) {
    for (let x = 0; x < w; x++) {
      if (trunk.get(x, y) !== wood) continue
      if (trunk.get(x - 1, y) !== wood) marks.push([x, y, rgb(WOOD[4])])
      else if (trunk.get(x - 2, y) !== wood && tw > 4) marks.push([x, y, rgb(WOOD[3])])
      else if (trunk.get(x + 2, y) !== wood) marks.push([x, y, rgb(WOOD[1])])
    }
  }
  for (const [x, y, c] of marks) trunk.px(x, y, c)
  for (let i = 0; i < height / 3; i++) {
    const x = ax + Math.round((r() - 0.5) * tw)
    const y = top + Math.floor(r() * (ay - top - 2))
    if (trunk.get(x, y)) trunk.rect(x, y, 1, 2 + Math.floor(r() * 2), rgb(WOOD[1]))
  }
  // roots
  trunk.poly([[ax - tw / 2 - 4, ay + 1], [ax - tw / 2 + 1, ay - 5], [ax - tw / 2 + 2, ay + 1]], rgb(WOOD[3]))
  trunk.poly([[ax + tw / 2 - 2, ay + 1], [ax + tw / 2 - 1, ay - 4], [ax + tw / 2 + 5, ay + 1]], rgb(WOOD[1]))
  trunk.outline(rgb(INK), true)

  const rx = Math.round(spread * 0.56)
  const ry = Math.round(rx * 0.74)
  const spec: [number, number, number, number][] = [
    // x, y (fraction), scale, dim
    [-0.06, 0.2, 0.92, 1],
    [0.56, 0.27, 0.78, 1],
    [-0.58, 0.3, 0.8, 0],
    [0.02, 0.17, 0.86, 0],
    [-0.4, 0.46, 0.76, 0],
    [0.5, 0.45, 0.82, 0],
    [0.04, 0.4, 0.92, 0],
  ]
  const clumps = spec.map(([fx, fy, sc, dim], i) => {
    const crx = Math.max(5, Math.round(rx * sc))
    const cry = Math.max(4, Math.round(ry * sc))
    const surf = leafClump(crx, cry, ramp, seed * 31 + i, dim)
    return {
      surf,
      x: Math.round(ax + fx * spread + lean - surf.w / 2),
      y: Math.round(fy * height - surf.h / 2 + 2),
      phase: r() * 6.28,
    }
  })
  return { trunk, clumps, ax, ay }
}

export function drawMaple(dst: Surface, m: Maple, x: number, baseY: number, t: number, sway = 1) {
  const ox = Math.round(x - m.ax)
  const oy = Math.round(baseY - m.ay)
  dst.blit(m.trunk, ox, oy)
  for (const c of m.clumps) {
    const k = Math.sin(t * 1.15 + c.phase) * sway
    dst.blit(c.surf, ox + c.x + (k > 0.45 ? 1 : k < -0.45 ? -1 : 0), oy + c.y)
  }
}

export function makeSpruce(h: number, seed: number): Surface {
  const r = rng(seed)
  const hw = Math.round(h * 0.3)
  const s = new Surface(hw * 2 + 7, h + 6)
  const cx = hw + 3
  s.rect(cx - 1, h - 6, 4, 8, rgb(WOOD[1]))
  const tiers = Math.max(3, Math.round(h / 11))
  for (let i = 0; i < tiers; i++) {
    const t = i / tiers
    const y0 = Math.round(t * (h - 10))
    const y1 = Math.round(y0 + (h - 5) / tiers + 6)
    const w = Math.round(hw * (0.35 + 0.65 * ((i + 1) / tiers)))
    for (let y = y0; y < y1; y++) {
      const k = (y - y0 + 1) / (y1 - y0)
      const ww = Math.round(w * k + (r() - 0.5) * 2)
      s.rect(cx - ww, y, ww, 1, rgb(GREEN[2]))
      s.rect(cx, y, ww + 1, 1, rgb(GREEN[1]))
      if (ww > 2) {
        s.px(cx - ww + 1, y, rgb(GREEN[3]))
        if (r() < 0.5) s.px(cx - Math.floor(r() * ww), y, rgb(GREEN[3]))
        if (r() < 0.35) s.px(cx + Math.floor(r() * ww), y, rgb(GREEN[0]))
      }
    }
    for (let x = cx - w; x <= cx + w; x += 3) s.rect(x, y1, 2, 1 + Math.floor(r() * 2), rgb(x < cx ? GREEN[2] : GREEN[0]))
  }
  s.outline(rgb(INK))
  return s
}

export function bush(dst: Surface, x: number, y: number, rx: number, kind: MapleKind, seed: number) {
  const c = leafClump(rx, Math.round(rx * 0.62), RAMPS[kind], seed)
  dst.blit(c, x - c.w / 2, y - c.h + 5)
}

/* ---------------- small things ---------------- */

export const P: Pal = {
  o: INK,
  R: '#c9443a',
  r: '#8f2a2e',
  w: '#fff2ce',
  s: '#eed3a0',
  S: '#b98d63',
  O: '#e06a22',
  Q: '#a8431f',
  Y: '#ffb247',
  g: '#4c6e39',
  G: '#738a41',
  d: '#325234',
  a: '#9c8e8c',
  A: '#c4b5a6',
  b: '#564a55',
  y: '#ffcb3d',
  k: '#45251a',
  n: '#8c532d',
  N: '#b5753f',
}

export const MUSHROOM_BIG = [
  '....ooooo....',
  '..ooRRRRRoo..',
  '.oRwwRRRRRRo.',
  '.oRwwRRRwwRo.',
  'oRRRRRRRwwRro',
  'oRRRRwwRRRRro',
  'orrrrrrrrrrro',
  '.oooSSSSSooo.',
  '....osssSo...',
  '....osssSo...',
  '...osssssSo..',
  '...ooooooo...',
]
export const MUSHROOM_SMALL = ['..ooo..', '.oRwRo.', 'oRRRwRo', 'orrrrro', '.oosoo.', '..osS..', '..osS..']
export const MUSHROOM_BROWN = ['.oooo.', 'oNNwNo', 'onnnno', '.ossS.', '..sS..']
export const PUMPKIN = [
  '......dg....',
  '.....og.....',
  '...ooooooo..',
  '..oOYoYOOOo.',
  '.oOYOoYOOoOo',
  '.oOYOoOOOoQo',
  '.oOOOoOOOoQo',
  '.oQOOoOOOoQo',
  '..oQQoQQoQo.',
  '...ooooooo..',
]
export const ROCK = ['....oooo....', '..ooAAAAoo..', '.oAAAAAaaao.', 'oAAaaaaaaabo', 'oaaaaaaabbbo', '.obbbbbbbbo.']
export const ROCK_SMALL = ['..ooo..', '.oAAao.', 'oAaaabo', '.ooooo.']
export const TUFT = ['.G...G.', '.gG.Gg.', 'ggGgGgg', '.dgggd.']
export const TUFT_GOLD = ['.Y...y.', '.OY.yO.', 'QOYOOOQ', '.QOOOQ.']
export const FLOWER = ['.w.', 'wyw', '.w.', '.g.', 'gg.']
export const FLOWER_RED = ['.R.', 'RyR', '.R.', '.g.', '.gg']

export function scatter(
  s: Surface,
  area: { x: number; y: number; w: number; h: number },
  count: number,
  seed: number,
  draw: (x: number, y: number, i: number, r: () => number) => void,
) {
  const r = rng(seed)
  const pts: Pt[] = []
  for (let i = 0; i < count; i++) pts.push([Math.round(area.x + r() * area.w), Math.round(area.y + r() * area.h)])
  pts.sort((a, b) => a[1] - b[1])
  pts.forEach(([x, y], i) => draw(x, y, i, r))
}

export function litterLeaves(s: Surface, area: { x: number; y: number; w: number; h: number }, count: number, seed: number) {
  const cols = ['#d65f24', '#f18a2c', '#e6a21e', '#ab3433', '#ffba48', '#974b1d']
  scatter(s, area, count, seed, (x, y, _i, r) => {
    const c = rgb(cols[Math.floor(r() * cols.length)])
    const k = Math.floor(r() * 3)
    if (k === 0) {
      s.rect(x, y, 3, 1, c)
      s.px(x + 1, y - 1, c)
    } else if (k === 1) {
      s.rect(x, y, 2, 1, c)
      s.px(x + 1, y + 1, c)
    } else s.rect(x, y, 2, 1, c)
  })
}

/** Autumn meadow: mown bands, speckles and tufts. */
export function meadow(s: Surface, yAt: (x: number) => number, seed: number) {
  const base = ['#b98a2e', '#a97d2c', '#9a7029', '#8a6228']
  const n = noise1(seed)
  const n2 = noise1(seed + 3)
  let minY = s.h
  for (let x = 0; x < s.w; x++) minY = Math.min(minY, Math.round(yAt(x)))
  const span = s.h - minY
  for (let y = minY; y < s.h; y++) {
    for (let x = 0; x < s.w; x++) {
      const top = Math.round(yAt(x))
      if (y < top) continue
      const depth = (y - minY) / span
      const wob = n(x * 0.035 + y * 0.09) * 0.55 + n2(x * 0.09 - y * 0.13) * 0.3
      const i = clamp(Math.floor(depth * 3.2 + wob + 0.35), 0, 3)
      s.d[y * s.w + x] = rgb(base[i])
    }
  }
  const area = { x: 0, y: minY, w: s.w, h: span }
  scatter(s, area, Math.round((s.w * span) / 90), seed + 1, (x, y, _i, r) => {
    if (y < yAt(x) + 2) return
    const c = r() < 0.5 ? '#cfa23a' : r() < 0.5 ? '#76662a' : '#ddb648'
    s.px(x, y, rgb(c))
    if (r() < 0.6) s.px(x + 1, y - 1, rgb(c))
  })
  scatter(s, area, Math.round((s.w * span) / 420), seed + 2, (x, y, _i, r) => {
    if (y < yAt(x) + 5) return
    s.art(x, y - 3, r() < 0.55 ? TUFT_GOLD : TUFT, P)
  })
}

/** A winding dirt path through a list of points with per-point widths. */
export function path(s: Surface, pts: [number, number, number][], seed: number) {
  const r = rng(seed)
  const n = noise1(seed)
  const stroke = (grow: number, color: string) => {
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ay, aw] = pts[i]
      const [bx, by, bw] = pts[i + 1]
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay)) + 1
      for (let k = 0; k <= steps; k++) {
        const t = k / steps
        const x = ax + (bx - ax) * t
        const y = ay + (by - ay) * t
        const w = aw + (bw - aw) * t + grow + n(x * 0.12 + y * 0.12) * 2
        s.ellipse(Math.round(x), Math.round(y), Math.max(1, w / 2), Math.max(1, w / 3.4), rgb(color))
      }
    }
  }
  stroke(3, '#6f4525')
  stroke(0, '#c08a4c')
  stroke(-5, '#d3a262')
  for (let i = 0; i + 1 < pts.length; i++) {
    const [ax, ay, aw] = pts[i]
    const [bx, by] = pts[i + 1]
    const len = Math.hypot(bx - ax, by - ay)
    for (let k = 0; k < len / 3; k++) {
      const t = r()
      const x = Math.round(ax + (bx - ax) * t + (r() - 0.5) * aw * 0.8)
      const y = Math.round(ay + (by - ay) * t + (r() - 0.5) * aw * 0.3)
      if (s.get(x, y) === rgb('#d3a262') || s.get(x, y) === rgb('#c08a4c')) {
        s.rect(x, y, r() < 0.3 ? 2 : 1, 1, rgb(r() < 0.5 ? '#a8733d' : '#e3bb7c'))
      }
    }
  }
}

/* ---------------- animated ---------------- */

export function water(s: Surface, yTop: (x: number) => number, yBot: (x: number) => number) {
  for (let x = 0; x < s.w; x++) {
    const a = Math.round(yTop(x))
    const b = Math.round(yBot(x))
    s.rect(x, a - 2, 1, 2, rgb('#6f4525'))
    for (let y = a; y < b; y++) {
      const k = (y - a) / Math.max(1, b - a)
      const c = k < 0.16 ? '#24445c' : k < 0.45 ? '#2f5f76' : k < 0.8 ? '#3d7a86' : '#4f908f'
      s.px(x, y, rgb(c))
    }
    s.px(x, b, rgb('#c3e3c4'))
    s.px(x, b + 1, rgb('#8a6228'))
  }
}

/** Highlights that slide along a water surface already painted on `dst`. */
export function ripples(dst: Surface, yTop: (x: number) => number, yBot: (x: number) => number, t: number, sunX: number, offsetX = 0) {
  const r = rng(77)
  const count = Math.round(dst.w / 4)
  for (let i = 0; i < count; i++) {
    const fy = 0.08 + r() * 0.84
    const speed = 5 + fy * 9
    const span = dst.w + 30
    const x = Math.round(((r() * span + t * speed) % span) - 15)
    const len = 2 + Math.floor(r() * 6)
    const wx = x - offsetX
    const y = Math.round(yTop(wx) + fy * (yBot(wx) - yTop(wx)))
    const near = Math.abs(x - sunX) < 30
    const blink = Math.sin(t * 2 + i) > -0.3
    if (!blink) continue
    const c = rgb(near ? '#ffd56e' : i % 3 ? '#8cc4b0' : '#c3e3c4')
    for (let k = 0; k < len; k++) {
      const yy = Math.round(yTop(x + k - offsetX) + fy * (yBot(x + k - offsetX) - yTop(x + k - offsetX)))
      dst.px(x + k, Math.abs(yy - y) > 1 ? y : yy, c)
    }
  }
  // the sun's broken reflection
  for (let j = 0; j < 9; j++) {
    const y = Math.round(yTop(sunX - offsetX) + 2 + j * 2)
    if (y >= yBot(sunX - offsetX) - 1) break
    const w = Math.max(2, 14 - j + Math.round(Math.sin(t * 3 + j * 1.7) * 3))
    dst.rect(Math.round(sunX - w / 2 + Math.sin(t * 1.6 + j) * 2), y, w, 1, rgb(j % 2 ? '#f29d45' : '#ffd56e'))
  }
}

const LEAF_FRAMES = [
  ['.a.', 'aaa', '.b.'],
  ['aa.', '.ab', '...'],
  ['...', 'aab', '...'],
  ['.aa', 'ba.', '...'],
]
const LEAF_COLS: Pal[] = [
  { a: '#f18a2c', b: '#ab421e' },
  { a: '#fbc737', b: '#bd7617' },
  { a: '#d0503b', b: '#80242a' },
  { a: '#ffba48', b: '#c36d20' },
]

/** Falling leaves as a pure function of time, so no particle state is needed. */
export function fallingLeaves(dst: Surface, t: number, count: number, seed: number, floor = dst.h, speed = 1) {
  const r = rng(seed)
  for (let i = 0; i < count; i++) {
    const x0 = r() * (dst.w + 40)
    const y0 = r() * (floor + 20)
    const vy = (7 + r() * 11) * speed
    const vx = (4 + r() * 8) * speed
    const ph = r() * 6.28
    const col = LEAF_COLS[Math.floor(r() * LEAF_COLS.length)]
    const y = ((y0 + t * vy) % (floor + 20)) - 10
    const x = (((x0 + t * vx + Math.sin(t * 1.7 + ph) * 9) % (dst.w + 40)) + (dst.w + 40)) % (dst.w + 40) - 20
    const f = Math.floor(t * 5 + ph * 3) % 4
    dst.art(Math.round(x), Math.round(y), LEAF_FRAMES[f], col)
  }
}

export function smoke(dst: Surface, x: number, y: number, t: number) {
  const body = rgb('#d8bfc0')
  const lit = rgb('#f6e3d2')
  const shade = rgb('#a8869c')
  for (let i = 4; i >= 0; i--) {
    const k = (t * 0.16 + i / 5) % 1
    const px = Math.round(x + Math.sin(k * 4 + i) * 1.5 + k * k * 12)
    const py = Math.round(y - 2 - k * 26)
    const rad = 2 + Math.round(k * 3)
    for (let j = -rad; j <= rad; j++) {
      for (let m = -rad; m <= rad; m++) {
        if (m * m + j * j > rad * rad + 1) continue
        // the last puffs thin out into a checker pattern as they drift away
        if (k > 0.72 && (px + m + py + j) & 1) continue
        dst.px(px + m, py + j, j - m * 0.4 < -rad * 0.4 ? lit : j + m * 0.4 > rad * 0.45 ? shade : body)
      }
    }
  }
}

export function flame(dst: Surface, x: number, y: number, w: number, h: number, t: number) {
  const n = noise1(5)
  const layer = (sw: number, sh: number, color: string, ph: number) => {
    for (let i = -Math.floor(sw / 2); i <= Math.floor(sw / 2); i++) {
      const k = 1 - Math.abs(i) / (sw / 2 + 0.5)
      const hh = Math.max(1, Math.round(sh * k * (0.75 + 0.35 * n(t * 7 + i * 0.9 + ph))))
      dst.rect(x + i, y - hh, 1, hh, rgb(color))
    }
  }
  layer(w, h, '#c4392b', 0)
  layer(Math.round(w * 0.74), Math.round(h * 0.78), '#f07a22', 11)
  layer(Math.round(w * 0.48), Math.round(h * 0.54), '#ffc23d', 23)
  layer(Math.round(w * 0.22), Math.round(h * 0.3), '#fff2ce', 37)
  for (let i = 0; i < 4; i++) {
    const k = (t * 0.9 + i * 0.27) % 1
    dst.px(x + Math.round(Math.sin(i * 9 + t * 3) * w * 0.35), Math.round(y - h - k * 10), rgb('#ffc23d'))
  }
}

export function sparkle(dst: Surface, x: number, y: number, phase: number, color = '#fff2ce') {
  const k = Math.floor(phase % 6)
  const c = rgb(color)
  if (k === 0) dst.px(x, y, c)
  else if (k === 1 || k === 3) {
    dst.px(x, y, c)
    dst.px(x - 1, y, c)
    dst.px(x + 1, y, c)
    dst.px(x, y - 1, c)
    dst.px(x, y + 1, c)
  } else if (k === 2) {
    dst.rect(x - 2, y, 5, 1, c)
    dst.rect(x, y - 2, 1, 5, c)
  }
}

export function birds(dst: Surface, t: number, y: number, seed: number) {
  const r = rng(seed)
  for (let i = 0; i < 4; i++) {
    const x = Math.round(((t * 9 + i * 13 + r() * 6 + 60) % (dst.w + 160)) - 40)
    const yy = Math.round(y + r() * 14 + Math.sin(t * 0.8 + i) * 2)
    const up = Math.floor(t * 4 + i) % 2 === 0
    const c = rgb('#4a2740')
    dst.px(x, yy, c)
    dst.px(x - 1, yy + (up ? -1 : 0), c)
    dst.px(x + 1, yy + (up ? -1 : 0), c)
    dst.px(x - 2, yy + (up ? -2 : 1), c)
    dst.px(x + 2, yy + (up ? -2 : 1), c)
  }
}

export { STONE }

export const FOX = [
  '..........o...o.',
  '.........oOo.oOo',
  '.........oOOoOOo',
  '.........oOOOOOo',
  '.........oOeOOeo',
  '.........owwOwwo',
  '..oo......owkwo.',
  '.oOOo....oOwwo..',
  'oOOOOo..oOOwwo..',
  'owOOOOooOOOwwo..',
  'owwOOOOOOOOowo..',
  '.owwOOOOQOOowo..',
  '..oooooOQOOowo..',
  '......okkookko..',
]
export const STUMP = [
  '...oooooooooo...',
  '..oNNNNNNNNNNo..',
  '..oNnnNNNNnnNo..',
  '..onNNnnnnNNno..',
  '..onnnnnnnnnno..',
  '..onknnnknnnko..',
  '..onknnnknnnko..',
  '.onnkknnknnkkno.',
  'onnoonnnnnnoonno',
  'oo..oooooooo..oo',
]
export const LOG = [
  '..ooooooooooooooooooo....',
  '.oNNNNNNNNNNNNNNNNNNNoo..',
  'onnnnnnkkknnnnnnnnnnoNNo.',
  'onnnnnnnnnnnnnkknnnoNnnNo',
  'onkkknnnnnnnnnnnnnnoNnnNo',
  'onnnnnnnnnkkkknnnnnoNkkNo',
  '.okkkkkkkkkkkkkkkkkkoNNo.',
  '..oooooooooooooooooooo...',
]

export function smallHouse(): Surface {
  const s = new Surface(30, 26)
  s.rect(21, 3, 4, 9, rgb('#766970'))
  s.rect(4, 13, 22, 11, rgb('#8c532d'))
  for (let y = 15; y < 24; y += 3) s.rect(4, y, 22, 1, rgb('#653821'))
  s.poly([[1, 14], [15, 3], [29, 14]], rgb('#a93f33'))
  s.line(2, 13, 15, 3, rgb('#cc6342'))
  s.rect(1, 13, 28, 2, rgb('#7e2a2d'))
  s.rect(13, 17, 5, 7, rgb('#45251a'))
  s.box(6, 16, 5, 5, rgb('#ffd56e'), rgb('#45251a'))
  s.box(20, 16, 5, 5, rgb('#ffd56e'), rgb('#45251a'))
  s.outline(rgb(INK), true)
  return s
}

/** A drift of fallen leaves. */
export function leafPile(s: Surface, cx: number, cy: number, rx: number, seed: number) {
  const r = rng(seed)
  const cols = ['#974b1d', '#c36d20', '#d65f24', '#e6a21e', '#ab3433', '#f18a2c', '#ffba48']
  const n = rx * 5
  const pts: [number, number, number][] = []
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28
    const d = Math.sqrt(r())
    pts.push([cx + Math.cos(a) * d * rx, cy + Math.sin(a) * d * rx * 0.32 - (1 - d) * rx * 0.22, Math.floor(r() * cols.length)])
  }
  pts.sort((a, b) => a[1] - b[1])
  for (const [x, y, k] of pts) {
    s.rect(x, y + 1, 3, 1, rgb('#6f3a1e'))
    s.rect(x, y, 3, 1, rgb(cols[k]))
    s.px(x + 1, y - 1, rgb(cols[k]))
  }
}
