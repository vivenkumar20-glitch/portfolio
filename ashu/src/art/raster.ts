/**
 * A tiny software rasteriser. Every pixel in the world is written here, on one
 * integer grid, so nothing is ever anti-aliased or resampled. Pure TypeScript:
 * the browser and the Node preview script render identical frames.
 */
export type Color = number // 0xAABBGGRR

const cache = new Map<string, number>()
export function rgb(hex: string): Color {
  let v = cache.get(hex)
  if (v !== undefined) return v
  const n = parseInt(hex.slice(1), 16)
  v = ((255 << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | ((n >> 16) & 255)) >>> 0
  cache.set(hex, v)
  return v
}

export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export type Pal = Record<string, string>
export type Pt = [number, number]

export class Surface {
  w: number
  h: number
  d: Uint32Array<ArrayBuffer>

  constructor(w: number, h: number) {
    this.w = Math.max(1, Math.round(w))
    this.h = Math.max(1, Math.round(h))
    this.d = new Uint32Array(this.w * this.h)
  }

  clear(c: Color = 0) {
    this.d.fill(c)
  }

  px(x: number, y: number, c: Color) {
    x = Math.floor(x)
    y = Math.floor(y)
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c
  }

  get(x: number, y: number): Color {
    x = Math.floor(x)
    y = Math.floor(y)
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0
  }

  rect(x: number, y: number, w: number, h: number, c: Color) {
    const x0 = Math.max(0, Math.round(x))
    const y0 = Math.max(0, Math.round(y))
    const x1 = Math.min(this.w, Math.round(x + w))
    const y1 = Math.min(this.h, Math.round(y + h))
    if (x1 <= x0) return
    for (let j = y0; j < y1; j++) this.d.fill(c, j * this.w + x0, j * this.w + x1)
  }

  /** Rectangle with a 1px border. */
  box(x: number, y: number, w: number, h: number, fill: Color, edge: Color) {
    this.rect(x, y, w, h, edge)
    this.rect(x + 1, y + 1, w - 2, h - 2, fill)
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, c: Color) {
    for (let y = -Math.floor(ry); y <= Math.floor(ry); y++) {
      const k = 1 - (y * y) / ((ry + 0.4) * (ry + 0.4))
      if (k <= 0) continue
      const dx = Math.round(rx * Math.sqrt(k))
      this.rect(cx - dx, cy + y, dx * 2 + 1, 1, c)
    }
  }

  poly(pts: Pt[], c: Color) {
    let minY = Infinity
    let maxY = -Infinity
    for (const p of pts) {
      minY = Math.min(minY, p[1])
      maxY = Math.max(maxY, p[1])
    }
    for (let y = Math.max(0, Math.floor(minY)); y < Math.min(this.h, Math.ceil(maxY)); y++) {
      const sy = y + 0.5
      const xs: number[] = []
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i]
        const [bx, by] = pts[(i + 1) % pts.length]
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + ((sy - ay) / (by - ay)) * (bx - ax))
      }
      xs.sort((a, b) => a - b)
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const a = Math.round(xs[i])
        const b = Math.round(xs[i + 1])
        if (b > a) this.rect(a, y, b - a, 1, c)
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, c: Color) {
    x0 = Math.round(x0)
    y0 = Math.round(y0)
    x1 = Math.round(x1)
    y1 = Math.round(y1)
    const dx = Math.abs(x1 - x0)
    const dy = -Math.abs(y1 - y0)
    const sx = x0 < x1 ? 1 : -1
    const sy = y0 < y1 ? 1 : -1
    let err = dx + dy
    for (let i = 0; i < 4000; i++) {
      this.px(x0, y0, c)
      if (x0 === x1 && y0 === y1) break
      const e2 = 2 * err
      if (e2 >= dy) {
        err += dy
        x0 += sx
      }
      if (e2 <= dx) {
        err += dx
        y0 += sy
      }
    }
  }

  /** Tapered stroke, used for trunks and branches. */
  stroke(x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, c: Color) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) + 1
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const w = Math.max(1, Math.round(w0 + (w1 - w0) * t))
      this.rect(Math.round(x0 + (x1 - x0) * t - w / 2), Math.round(y0 + (y1 - y0) * t), w, w > 2 ? 2 : 1, c)
    }
  }

  /** Draw a sprite written as rows of characters. '.' is transparent. */
  art(x: number, y: number, rows: string[], pal: Pal, flip = false) {
    x = Math.round(x)
    y = Math.round(y)
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j]
      for (let i = 0; i < row.length; i++) {
        const ch = row[flip ? row.length - 1 - i : i]
        const col = pal[ch]
        if (col) this.px(x + i, y + j, rgb(col))
      }
    }
  }

  blit(src: Surface, dx: number, dy: number, flip = false, sx = 0, sy = 0, sw = src.w, sh = src.h) {
    dx = Math.round(dx)
    dy = Math.round(dy)
    const x0 = Math.max(0, -dx)
    const y0 = Math.max(0, -dy)
    const x1 = Math.min(sw, this.w - dx)
    const y1 = Math.min(sh, this.h - dy)
    for (let j = y0; j < y1; j++) {
      const so = (sy + j) * src.w + sx
      const dof = (dy + j) * this.w + dx
      for (let i = x0; i < x1; i++) {
        const v = src.d[so + (flip ? sw - 1 - i : i)]
        if (v) this.d[dof + i] = v
      }
    }
  }

  /** Selective outline: dark edge on the shadow side (below and right) or all round. */
  outline(c: Color, all = false) {
    const src = this.d.slice()
    const { w, h } = this
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (src[y * w + x]) continue
        const up = y > 0 && src[(y - 1) * w + x]
        const left = x > 0 && src[y * w + x - 1]
        const down = all && y < h - 1 && src[(y + 1) * w + x]
        const right = all && x < w - 1 && src[y * w + x + 1]
        if (up || left || down || right) this.d[y * w + x] = c
      }
    }
  }

  /** Ordered dithering: level 0..16 of the pixels in the area take colour c. */
  dither(x: number, y: number, w: number, h: number, c: Color, level: number) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) {
      for (let i = Math.round(x); i < Math.round(x + w); i++) {
        if (BAYER[(j & 3) * 4 + (i & 3)] < level) this.px(i, j, c)
      }
    }
  }

  /**
   * A pool of light in three flat steps (like 16-bit colour maths), with a
   * dithered seam between steps. Never a smooth gradient.
   */
  glow(cx: number, cy: number, rx: number, ry: number, c: Color, strength = 6) {
    cx = Math.round(cx)
    cy = Math.round(cy)
    const amt = Math.min(0.6, strength / 22)
    const cr = c & 255
    const cg = (c >> 8) & 255
    const cb = (c >> 16) & 255
    for (let y = -ry; y <= ry; y++) {
      const Y = cy + y
      if (Y < 0 || Y >= this.h) continue
      for (let x = -rx; x <= rx; x++) {
        const X = cx + x
        if (X < 0 || X >= this.w) continue
        let d = Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry))
        d += (BAYER[(Y & 3) * 4 + (X & 3)] / 16 - 0.5) * 0.09
        if (d >= 1) continue
        const k = d < 0.42 ? amt : d < 0.7 ? amt * 0.58 : amt * 0.26
        const i = Y * this.w + X
        const v = this.d[i]
        if (!v) continue
        const r = v & 255
        const g = (v >> 8) & 255
        const b = (v >> 16) & 255
        this.d[i] = ((255 << 24) | (Math.round(b + (cb - b) * k) << 16) | (Math.round(g + (cg - g) * k) << 8) | Math.round(r + (cr - r) * k)) >>> 0
      }
    }
  }
}

export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Smooth 1D value noise in [-1, 1]. */
export function noise1(seed: number) {
  const r = rng(seed)
  const v = Array.from({ length: 256 }, () => r() * 2 - 1)
  return (x: number) => {
    const i = Math.floor(x)
    const f = x - i
    const a = v[i & 255]
    const b = v[(i + 1) & 255]
    return a + (b - a) * f * f * (3 - 2 * f)
  }
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
