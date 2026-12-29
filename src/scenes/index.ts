import { titleScene } from './title.ts'
import { villageScene } from './village.ts'
import { cottageScene } from './cottage.ts'
import { labScene } from './lab.ts'
import { libraryScene } from './library.ts'
import { summitScene } from './summit.ts'
import { postScene } from './post.ts'
import type { SceneFactory } from './types.ts'

export type SceneName = 'title' | 'village' | 'cottage' | 'lab' | 'library' | 'summit' | 'post'
export const SCENES: Record<SceneName, SceneFactory> = {
  title: titleScene,
  village: villageScene,
  cottage: cottageScene,
  lab: labScene,
  library: libraryScene,
  summit: summitScene,
  post: postScene,
}
