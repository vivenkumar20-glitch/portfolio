import type { Surface } from '../art/raster.ts'

export interface Hotspot {
  id: string
  label: string
  x: number
  y: number
  w: number
  h: number
  /** leaf = collectible, place = a location sign, thing = something to look at */
  kind: 'leaf' | 'place' | 'thing'
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface SceneEnv {
  w: number
  h: number
  /** the part of the canvas not covered by interface panels */
  focus: Rect
  sheet: Surface
  /** where the hero is standing on the map */
  at?: string
}

export interface SceneState {
  collected: ReadonlySet<string>
  pointerX: number // -1..1
  /** seconds since "press start", or null */
  started: number | null
  hover: string | null
}

export interface Scene {
  hotspots: Hotspot[]
  /** named points for HTML overlays, in scene pixels */
  anchors: Record<string, { x: number; y: number }>
  draw(out: Surface, t: number, state: SceneState): void
  /** map only: start walking; returns duration in seconds */
  walk?(to: string, now: number): number
}

export type SceneFactory = (env: SceneEnv) => Scene
