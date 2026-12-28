import { buildSheet } from './sprite-maps.ts'
import { writePng } from './png.ts'

writePng('src/assets/ashu-sheet.png', buildSheet())
console.log('wrote src/assets/ashu-sheet.png')
