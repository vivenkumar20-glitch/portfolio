import { useEffect, useMemo, useRef, useState } from 'react'
import { Surface, rgb, rng } from '../art/raster.ts'
import { PixelCanvas } from './PixelCanvas.tsx'
import type { CanvasHandle } from './PixelCanvas.tsx'

const c = rgb

/* ------------------------------ Ulam spiral ------------------------------ */

function spiral(size: number) {
  const n = size * size
  const composite = new Uint8Array(n + 1)
  composite[0] = composite[1] = 1
  for (let i = 2; i * i <= n; i++) if (!composite[i]) for (let j = i * i; j <= n; j += i) composite[j] = 1
  const grid = new Int32Array(n)
  let x = (size - 1) / 2
  let y = (size - 1) / 2
  let dx = 1
  let dy = 0
  let run = 1
  let left = 1
  let turns = 0
  for (let v = 1; v <= n; v++) {
    if (x >= 0 && y >= 0 && x < size && y < size) grid[y * size + x] = v
    x += dx
    y += dy
    if (--left === 0) {
      ;[dx, dy] = [dy, -dx]
      if (++turns % 2 === 0) run++
      left = run
    }
  }
  return { grid, composite }
}

export function UlamDemo() {
  const [size, setSize] = useState(75)
  const [pick, setPick] = useState<number | null>(null)
  const { grid, composite } = useMemo(() => spiral(size), [size])
  const BOX = 201
  const cell = Math.floor(BOX / size)
  const off = Math.floor((BOX - cell * size) / 2)
  const primes = useMemo(() => grid.reduce((a, v) => a + (composite[v] ? 0 : 1), 0), [grid, composite])

  const draw = (s: Surface) => {
    s.clear(c('#1d1730'))
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const v = grid[j * size + i]
        const prime = !composite[v]
        let col = prime ? '#ffcb3d' : cell > 2 ? '#2d2345' : '#1d1730'
        if (v === 1) col = '#d0503b'
        if (v === pick) col = '#a8ecd2'
        const g = cell > 3 ? 1 : 0
        s.rect(off + i * cell, off + j * cell, cell - g, cell - g, c(col))
      }
    }
  }

  const tap = (x: number, y: number) => {
    const i = Math.floor((x - off) / cell)
    const j = Math.floor((y - off) / cell)
    if (i >= 0 && j >= 0 && i < size && j < size) setPick(grid[j * size + i])
  }

  return (
    <div className="demo">
      <PixelCanvas w={BOX} h={BOX} draw={draw} onTap={tap} label={`Ulam spiral of the numbers 1 to ${size * size}, with ${primes} primes in gold`} />
      <label className="slider">
        <span>Width: {size}</span>
        <input type="range" min={11} max={199} step={2} value={size} onChange={(e) => setSize(Number(e.target.value))} />
      </label>
      <p className="readout" aria-live="polite">
        {pick === null || pick > size * size ? `${primes} primes among the first ${size * size} numbers. Tap a tile to identify it.` : `${pick} is ${composite[pick] ? 'not prime' : 'prime'}.`}
      </p>
    </div>
  )
}

/* ---------------------------- Double pendulum ---------------------------- */

type State = [number, number, number, number]

function deriv([a, b, va, vb]: State): State {
  const g = 9.81
  const d = a - b
  const den = 3 - Math.cos(2 * d)
  const aa = (-3 * g * Math.sin(a) - g * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (vb * vb + va * va * Math.cos(d))) / den
  const ab = (2 * Math.sin(d) * (2 * va * va + 2 * g * Math.cos(a) + vb * vb * Math.cos(d))) / den
  return [va, vb, aa, ab]
}

function rk4(s: State, h: number): State {
  const add = (p: State, q: State, k: number) => p.map((v, i) => v + q[i] * k) as State
  const k1 = deriv(s)
  const k2 = deriv(add(s, k1, h / 2))
  const k3 = deriv(add(s, k2, h / 2))
  const k4 = deriv(add(s, k3, h))
  return s.map((v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])) as State
}

const W = 200
const H = 170
const OX = 100
const OY = 68
const L = 42

function tips(s: State) {
  const x1 = OX + Math.sin(s[0]) * L
  const y1 = OY + Math.cos(s[0]) * L
  return { x1, y1, x2: x1 + Math.sin(s[1]) * L, y2: y1 + Math.cos(s[1]) * L }
}

export function PendulumDemo({ reduced }: { reduced: boolean }) {
  const [angle, setAngle] = useState(125)
  const [running, setRunning] = useState(!reduced)
  const [run, setRun] = useState(0)
  const [gap, setGap] = useState(0)
  const canvas = useRef<CanvasHandle>(null)
  const sim = useRef({ a: [0, 0, 0, 0] as State, b: [0, 0, 0, 0] as State, trailA: [] as [number, number][], trailB: [] as [number, number][], time: 0 })

  const key = useRef('')
  /** start over whenever the angle changes or "Swing again" is pressed */
  const ensure = () => {
    const next = `${angle}:${run}`
    if (key.current === next) return
    key.current = next
    const th = (angle * Math.PI) / 180
    sim.current = { a: [th, th, 0, 0], b: [th + 0.001, th, 0, 0], trailA: [], trailB: [], time: 0 }
  }

  useEffect(() => {
    ensure()
    canvas.current?.paint()
    if (!running) return
    let raf = 0
    let last = performance.now()
    let shown = 0
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(0.05, (now - last) / 1000)
      if (dt < 0.03) return
      last = now
      if (!canvas.current?.visible()) return
      const m = sim.current
      const steps = Math.ceil(dt / 0.004)
      for (let i = 0; i < steps; i++) {
        m.a = rk4(m.a, (dt / steps) * 1.1)
        m.b = rk4(m.b, (dt / steps) * 1.1)
      }
      for (const [s, trail] of [[m.a, m.trailA], [m.b, m.trailB]] as const) {
        const p = tips(s)
        trail.push([p.x2, p.y2])
        if (trail.length > 80) trail.shift()
      }
      m.time += dt
      canvas.current.paint()
      if (now - shown > 250) {
        shown = now
        const pa = tips(m.a)
        const pb = tips(m.b)
        setGap(Math.round((Math.hypot(pa.x2 - pb.x2, pa.y2 - pb.y2) / (4 * L)) * 100))
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [running, angle, run])

  const draw = (s: Surface) => {
    ensure()
    const m = sim.current
    s.clear(c('#1d1730'))
    for (let x = 10; x < W; x += 20) for (let y = 8; y < H; y += 20) s.px(x, y, c('#382a4f'))
    const trail = (pts: [number, number][], col: string, dim: string) => {
      for (let i = 1; i < pts.length; i++) s.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c(i < pts.length * 0.55 ? dim : col))
    }
    trail(m.trailB, '#52b0a0', '#2f5a62')
    trail(m.trailA, '#ffcb3d', '#7a5a35')
    const arm = (st: State, rod: string, bob: string) => {
      const p = tips(st)
      s.line(OX, OY, p.x1, p.y1, c(rod))
      s.line(p.x1, p.y1, p.x2, p.y2, c(rod))
      for (const [x, y] of [[p.x1, p.y1], [p.x2, p.y2]]) {
        s.ellipse(Math.round(x), Math.round(y), 4, 4, c('#1e0f14'))
        s.ellipse(Math.round(x), Math.round(y), 3, 3, c(bob))
        s.px(Math.round(x) - 1, Math.round(y) - 1, c('#fff2ce'))
      }
    }
    arm(m.b, '#66a79e', '#52b0a0')
    arm(m.a, '#f5dfaa', '#f18a2c')
    s.box(OX - 4, OY - 4, 9, 9, c('#8c532d'), c('#1e0f14'))
  }

  return (
    <div className="demo">
      <PixelCanvas ref={canvas} w={W} h={H} draw={draw} label="Two double pendulums started a thousandth of a radian apart" />
      <div className="demo-row">
        <button type="button" className="px-btn small" onClick={() => setRunning(!running)} aria-pressed={!running}>
          {running ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="px-btn small wood"
          onClick={() => {
            setGap(0)
            setRun(run + 1)
            setRunning(true)
          }}
        >
          Swing again
        </button>
      </div>
      <label className="slider">
        <span>Starting angle: {angle}°</span>
        <input
          type="range"
          min={10}
          max={170}
          value={angle}
          onChange={(e) => {
            setGap(0)
            setAngle(Number(e.target.value))
          }}
        />
      </label>
      <p className="readout">The twins are {gap}% of full reach apart. Try a small angle: they stay together.</p>
    </div>
  )
}

/* ------------------------------- Perceptron ------------------------------ */

interface Leaf {
  x: number
  y: number
  k: 1 | -1
}
const PW = 180
const PH = 132

function preset(kind: 'split' | 'xor', seed: number): Leaf[] {
  const r = rng(seed)
  const out: Leaf[] = []
  if (kind === 'split') {
    const slope = (r() - 0.5) * 1.2
    while (out.length < 22) {
      const x = 12 + r() * (PW - 24)
      const y = 12 + r() * (PH - 24)
      const d = y - PH / 2 - slope * (x - PW / 2)
      if (Math.abs(d) > 9) out.push({ x, y, k: d < 0 ? 1 : -1 })
    }
  } else {
    for (let i = 0; i < 24; i++) {
      const qx = i % 2
      const qy = (i >> 1) % 2
      out.push({ x: PW * (0.12 + qx * 0.52) + r() * PW * 0.22, y: PH * (0.12 + qy * 0.52) + r() * PH * 0.22, k: qx === qy ? 1 : -1 })
    }
  }
  return out
}

const nx = (x: number) => (x / PW) * 2 - 1
const ny = (y: number) => (y / PH) * 2 - 1
type Weights = [number, number, number]
const guess = (w: Weights, x: number, y: number) => (w[0] + w[1] * nx(x) + w[2] * ny(y) >= 0 ? 1 : -1)

export function PerceptronDemo({ reduced }: { reduced: boolean }) {
  const [leaves, setLeaves] = useState(() => preset('split', 4))
  const [w, setW] = useState<Weights>([0.05, 0.3, 0.1])
  const [brush, setBrush] = useState<1 | -1>(1)
  const [training, setTraining] = useState(false)
  const [steps, setSteps] = useState(0)
  const seed = useRef(5)
  const wrong = leaves.filter((l) => guess(w, l.x, l.y) !== l.k)

  const learnOne = (cur: Weights, n: number): Weights => {
    const bad = leaves.filter((l) => guess(cur, l.x, l.y) !== l.k)
    if (!bad.length) return cur
    const l = bad[(n * 7) % bad.length]
    return [cur[0] + 0.2 * l.k, cur[1] + 0.2 * l.k * nx(l.x), cur[2] + 0.2 * l.k * ny(l.y)]
  }

  useEffect(() => {
    if (!training) return
    if (!wrong.length || steps >= 150) {
      setTraining(false)
      return
    }
    const id = window.setTimeout(
      () => {
        setW((cur) => learnOne(cur, steps))
        setSteps(steps + 1)
      },
      reduced ? 0 : 70,
    )
    return () => clearTimeout(id)
  }, [training, steps, wrong.length])

  const draw = (s: Surface) => {
    for (let y = 0; y < PH; y++) {
      for (let x = 0; x < PW; x++) {
        const a = guess(w, x, y) > 0
        s.px(x, y, c(a ? '#4a2a26' : '#22332a'))
        if ((x + y * 3) % 9 === 0) s.px(x, y, c(a ? '#5c342a' : '#2b4032'))
        if (guess(w, x + 1, y) > 0 !== a || guess(w, x, y + 1) > 0 !== a) s.rect(x, y, 2, 2, c('#fff2ce'))
      }
    }
    for (const l of leaves) {
      const bad = guess(w, l.x, l.y) !== l.k
      const x = Math.round(l.x)
      const y = Math.round(l.y)
      if (bad) s.box(x - 6, y - 6, 13, 13, 0, c('#ff6b4a'))
      if (bad) for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) s.px(x + i, y + j, c('#1e0f14'))
      s.art(x - 4, y - 4, ['....o....', '..o.a.o..', '..aaaaa..', 'oaaabaaao', '.aaabaaa.', '..aabaa..', '.aaobaaa.', '....b....', '....b....'], l.k > 0 ? { o: '#c4531f', a: '#f18a2c', b: '#ffe474' } : { o: '#4c6e39', a: '#8fbf55', b: '#e8f0d8' })
    }
  }

  const add = (x: number, y: number, k: 1 | -1) => {
    setLeaves((l) => [...l.slice(-59), { x, y, k }])
    setSteps(0)
  }
  const load = (kind: 'split' | 'xor') => {
    setTraining(false)
    setLeaves(preset(kind, ++seed.current))
    setW([0.05, 0.3, 0.1])
    setSteps(0)
  }

  return (
    <div className="demo">
      <PixelCanvas w={PW} h={PH} draw={draw} onTap={(x, y) => add(x, y, brush)} label={`${leaves.length} leaves in two colours with a decision line; ${wrong.length} are on the wrong side`} />
      <div className="demo-row" role="group" aria-label="Leaf to plant when you tap">
        <button type="button" className="chip orange" aria-pressed={brush === 1} onClick={() => setBrush(1)}>
          Orange leaf
        </button>
        <button type="button" className="chip green" aria-pressed={brush === -1} onClick={() => setBrush(-1)}>
          Green leaf
        </button>
        <button type="button" className="chip" onClick={() => add(10 + Math.random() * (PW - 20), 10 + Math.random() * (PH - 20), brush)}>
          Plant one at random
        </button>
      </div>
      <div className="demo-row">
        <button
          type="button"
          className="px-btn small"
          onClick={() => {
            setSteps(0)
            setTraining(!training)
          }}
        >
          {training ? 'Stop' : 'Train'}
        </button>
        <button type="button" className="px-btn small wood" onClick={() => load('split')}>
          New leaves
        </button>
        <button type="button" className="px-btn small wood" onClick={() => load('xor')}>
          Impossible layout
        </button>
        <button
          type="button"
          className="px-btn small wood"
          onClick={() => {
            setTraining(false)
            setLeaves([])
            setSteps(0)
          }}
        >
          Clear
        </button>
      </div>
      <p className="readout" aria-live="polite">
        {!leaves.length ? 'Tap the field to plant leaves.' : !wrong.length ? `Learned: every leaf is on its own side after ${steps} corrections.` : steps >= 150 ? `Still ${wrong.length} wrong after 150 corrections. One straight line cannot separate these.` : `${wrong.length} of ${leaves.length} on the wrong side. ${steps} corrections so far.`}
      </p>
    </div>
  )
}
