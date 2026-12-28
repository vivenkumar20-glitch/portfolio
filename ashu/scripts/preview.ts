/** Renders any scene to PNG without a browser: node scripts/preview.ts title 480 270 */
import { Surface } from '../src/art/raster.ts'
import { buildSheet } from './sprite-maps.ts'
import { writePng } from './png.ts'
import { SCENES } from '../src/scenes/index.ts'
import type { SceneState, Rect } from '../src/scenes/types.ts'

const [name, W, H, t = '6', scale = '3', fx, fy, fw, fh] = process.argv.slice(2)
const w = Number(W)
const h = Number(H)
const focus: Rect = fx ? { x: +fx, y: +fy, w: +fw, h: +fh } : { x: 0, y: 0, w, h }
const scene = SCENES[name as keyof typeof SCENES]({ w, h, focus, sheet: buildSheet() })
const out = new Surface(w, h)
const state: SceneState = { collected: new Set(), pointerX: 0, started: null, hover: null }
scene.draw(out, Number(t), state)
writePng(`preview/${name}-${w}x${h}.png`, out, Number(scale))
