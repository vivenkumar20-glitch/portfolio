import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App.tsx'
import { Surface } from './art/raster.ts'
import sheetUrl from './assets/ashu-sheet.png'
import frameUrl from './assets/frame.png'
import goldUrl from './assets/btn-gold.png'
import woodUrl from './assets/btn-wood.png'
import downUrl from './assets/btn-down.png'
import './styles/app.css'

// hand the nine-slice art to CSS
const root = document.documentElement.style
root.setProperty('--frame', `url("${frameUrl}")`)
root.setProperty('--btn-gold', `url("${goldUrl}")`)
root.setProperty('--btn-wood', `url("${woodUrl}")`)
root.setProperty('--btn-down', `url("${downUrl}")`)

/** Read the character sprite sheet PNG into a pixel surface. */
function loadSheet(): Promise<Surface> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const cv = document.createElement('canvas')
      cv.width = img.width
      cv.height = img.height
      const ctx = cv.getContext('2d', { willReadFrequently: true })!
      ctx.drawImage(img, 0, 0)
      const s = new Surface(img.width, img.height)
      const px = new Uint32Array(ctx.getImageData(0, 0, img.width, img.height).data.buffer)
      for (let i = 0; i < px.length; i++) s.d[i] = px[i] >>> 24 > 127 ? (px[i] | 0xff000000) >>> 0 : 0
      resolve(s)
    }
    img.onerror = () => reject(new Error('sprite sheet failed to load'))
    img.src = sheetUrl
  })
}

loadSheet()
  .catch(() => new Surface(160, 90))
  .then((sheet) => {
    createRoot(document.getElementById('root')!).render(
      <StrictMode>
        <App sheet={sheet} />
      </StrictMode>,
    )
  })
