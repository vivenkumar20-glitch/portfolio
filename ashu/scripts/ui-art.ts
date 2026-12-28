/** Window frames, buttons and the favicon, as tiny nine-slice PNGs. */
import { Surface, rgb } from '../src/art/raster.ts'
import { writePng } from './png.ts'

const c = rgb

function frame(): Surface {
  const s = new Surface(24, 24)
  const ring = (i: number, col: string) => {
    s.rect(i, i, 24 - i * 2, 1, c(col))
    s.rect(i, 23 - i, 24 - i * 2, 1, c(col))
    s.rect(i, i, 1, 24 - i * 2, c(col))
    s.rect(23 - i, i, 1, 24 - i * 2, c(col))
  }
  s.rect(0, 0, 24, 24, c('#2a1a1f'))
  ring(0, '#1e0f14')
  ring(1, '#d9a05e')
  ring(2, '#b5753f')
  ring(3, '#8c532d')
  ring(4, '#653821')
  ring(5, '#1e0f14')
  ring(6, '#4a2f2c')
  // lit top and left, shaded bottom and right
  s.rect(2, 22, 20, 1, c('#8c532d'))
  s.rect(22, 2, 1, 20, c('#8c532d'))
  // corner plates with a rivet
  for (const [x, y] of [[0, 0], [17, 0], [0, 17], [17, 17]]) {
    s.box(x, y, 7, 7, c('#e8a93a'), c('#1e0f14'))
    s.rect(x + 1, y + 1, 5, 1, c('#ffe474'))
    s.rect(x + 1, y + 5, 5, 1, c('#bd7617'))
    s.rect(x + 3, y + 3, 1, 1, c('#1e0f14'))
    s.px(x + 2, y + 2, c('#fff6cf'))
  }
  for (const [x, y] of [[0, 0], [23, 0], [0, 23], [23, 23]]) s.px(x, y, 0)
  return s
}

function button(face: string, hi: string, lo: string, pressed: boolean): Surface {
  const s = new Surface(12, 12)
  s.rect(0, 0, 12, 12, c('#1e0f14'))
  s.rect(1, 1, 10, 10, c(face))
  if (pressed) {
    s.rect(1, 1, 10, 2, c(lo))
    s.rect(1, 1, 1, 10, c(lo))
  } else {
    s.rect(1, 1, 10, 1, c(hi))
    s.rect(1, 1, 1, 9, c(hi))
    s.rect(1, 9, 10, 2, c(lo))
    s.rect(10, 2, 1, 9, c(lo))
  }
  for (const [x, y] of [[0, 0], [11, 0], [0, 11], [11, 11]]) s.px(x, y, 0)
  return s
}

const favicon = new Surface(16, 16)
favicon.art(2, 2, ['.....o.....', '....oYo....', '..o.oyo.o..', '..yoyYyoy..', 'oooyyYyyooo', 'oyyyyYyyyyo', '.oyyyYyyyo.', '..ooyYyoo..', '.oyyoYoyyo.', '.ooo.o.ooo.', '.....o.....'], { o: '#7c2b1c', y: '#f18a2c', Y: '#ffcb3d' })

writePng('src/assets/frame.png', frame())
writePng('src/assets/btn-gold.png', button('#f2ac32', '#ffe474', '#b5661d', false))
writePng('src/assets/btn-wood.png', button('#6a3c25', '#a86a3d', '#3f2117', false))
writePng('src/assets/btn-down.png', button('#e2952a', '#ffe474', '#9a5418', true))
writePng('src/assets/favicon.png', favicon, 2)
console.log('wrote UI art')
