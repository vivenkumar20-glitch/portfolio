/**
 * Original character art. Edit these maps (or repaint the generated PNG,
 * keeping the 20x30 grid) to change the hero.
 */
import { Surface } from '../src/art/raster.ts'
import type { Pal } from '../src/art/raster.ts'
import { FRAME, FW, FH } from '../src/art/sheet.ts'
import type { FrameName } from '../src/art/sheet.ts'

const PAL: Pal = {
  o: '#1e0f14', h: '#5e321e', H: '#94522a', k: '#3b1d15', s: '#f0b585', S: '#c98260', f: '#e88a70', M: '#a04f40',
  e: '#22120f', r: '#b13a34', R: '#e4664c', q: '#7c2630', g: '#3f6a3c', G: '#66944c', d: '#2a4a32', c: '#f2d9a6',
  b: '#7a4a28', B: '#b8793f', y: '#ffcb3d', K: '#2a1612', p: '#4c3a50', P: '#6b5570', t: '#40231a', T: '#754630',
}

const HEAD_FRONT = [
  '........oo..........',
  '.......ohHoooo......',
  '....ooohHHHHhhoo....',
  '...ohHHHHHhhhhhko...',
  '..ohHHHhhhhhhhhhko..',
  '..ohHhhhhhhhhhhkko..',
  '..ohhhhshhhsshhhko..',
  '..okhhssssssssshko..',
  '..okhsesssssseshko..',
  '..okSsesssssseSSko..',
  '...oSfssssssssfSo...',
  '....oSsssMMsssSo....',
  '.....ooSSSSSSoo.....',
]
const TORSO_FRONT = [
  '....oqRRRRRRRRqo....',
  '...oqrrrrrrrrrrqo...',
  '..oGgbqrrrrrrqggdo..',
  '.oGgoGgbccrrggdodgo.',
  '.oGgoGggbcrrggdodgo.',
  '.ogdoGgggbrqgddoddo.',
  '.osSoggggbbBBBboSso.',
  '.ooooKKKKKKbByBbooo.',
  '....oppppppbBBBbo...',
]
const LEGS_STAND = [
  '.....oPpppppbbbo....',
  '.....oPppooopppo....',
  '.....oPppo.opppo....',
  '.....oPppo.opppo....',
  '.....oPppo.opppo....',
  '....oTTtto.ottTTo...',
  '....otttto.otttto...',
  '.....oooo...oooo....',
]
const LEGS_STEP_A = [
  '.....oPpppppbbbo....',
  '.....oPppooopppo....',
  '.....oPppo.opppo....',
  '.....oPppo.oTttto...',
  '.....oPppo.otttto...',
  '....oTTtto..oooo....',
  '....otttto..........',
  '.....oooo...........',
]
const LEGS_STEP_B = [
  '.....oPpppppbbbo....',
  '.....oPppooopppo....',
  '.....oPppo.opppo....',
  '....oTttto.opppo....',
  '....otttto.opppo....',
  '.....oooo..oTtTto...',
  '...........otttto...',
  '............oooo....',
]
const HEAD_BACK = [
  '........oo..........',
  '.......ohHoooo......',
  '....ooohHHHHhhoo....',
  '...ohHHHHHhhhhhko...',
  '..ohHHHhhhhhhhhhko..',
  '..ohHhhhhhhhhhhkko..',
  '..ohhhhhhhhhhhhhko..',
  '..okhhhhhhkhhhhkko..',
  '..okhhhhhhhhhhhkko..',
  '..okkhhhhhhhhhkkko..',
  '...okkhhhkhhhkkko...',
  '....osokkkkkkoso....',
  '.....ooSSSSSSoo.....',
]
const TORSO_BACK = [
  '....oqRRRRRRRRqo....',
  '...oqrrrrrrrrrrqo...',
  '..oGggqqrrrrqqggdo..',
  '.oGgoGgggrqggbdodgo.',
  '.oGgoGggggggbbdodgo.',
  '.ogdoGgggggbbgdoddo.',
  '.osSoggggbbBBBboSso.',
  '.oooobKKKbBByBBbooo.',
  '....oppppbBBBBbbo...',
]
const HEAD_SIDE = [
  '..........oo........',
  '........ooHhoo......',
  '......ooHHHHhhoo....',
  '.....oHHHHhhhhhho...',
  '....ohHHhhhhhhhhho..',
  '....ohhhhhhhhhhhko..',
  '....okhhhhhhhshsko..',
  '....okhhhhhsssssso..',
  '....okkhhkSssessso..',
  '....okkhkSSssesssso.',
  '.....okkoSsssssfso..',
  '......oooSssssMSo...',
  '........ooSSSSoo....',
]
const TORSO_SIDE = [
  '......oqRRRRRRo.....',
  '....oqrrrrrrrrqo....',
  '...oqrroGggrrro.....',
  '...orooGgggbdo......',
  '....o.oGggbgdo......',
  '.....obBBbggdo......',
  '.....obByBosSo......',
  '.....obBBBbKKo......',
  '......obbbppPo......',
]
const LEGS_SIDE = [
  '......opppppPo......',
  '......opppppPo......',
  '......oppppPo.......',
  '......opppPo........',
  '......opppPo........',
  '......otttTo........',
  '......otttttTo......',
  '.......oooooo.......',
]
const STRIDE_A = [
  '......opppppPo......',
  '.....oppppppPPo.....',
  '.....opppoopPPo.....',
  '....opppo..opPPo....',
  '...opppo....opPo....',
  '..otTto.....otTto...',
  '..ottto.....ottttTo.',
  '...ooo.......ooooo..',
]
const STRIDE_B = STRIDE_A.map((r) => r.replace(/p/g, '#').replace(/P/g, 'p').replace(/#/g, 'P'))
const WAVE_ARM = ['.oso.', 'osSso', '.oSo.', '.oGo.', 'oGgo.', 'oGgo.', 'ogo..', 'oo...']

function frame(sheet: Surface, name: FrameName, head: string[], torso: string[], legs: string[], bob = 0, flipLegs = false) {
  const [c, r] = FRAME[name]
  const x = c * FW
  const y = r * FH
  sheet.art(x, y + 22, legs, PAL, flipLegs)
  sheet.art(x, y + 13 + bob, torso, PAL)
  sheet.art(x, y + bob, head, PAL)
}

export function buildSheet(): Surface {
  for (const set of [HEAD_FRONT, TORSO_FRONT, LEGS_STAND, LEGS_STEP_A, LEGS_STEP_B, HEAD_BACK, TORSO_BACK, HEAD_SIDE, TORSO_SIDE, LEGS_SIDE, STRIDE_A]) {
    set.forEach((row, i) => {
      if (row.length !== 20) throw new Error(`sprite row ${i} is ${row.length} wide: "${row}"`)
    })
  }
  const sheet = new Surface(FW * 8, FH * 3)
  const blink = HEAD_FRONT.map((r, i) => (i === 8 ? r.replace(/e/g, 's') : i === 9 ? r.replace(/e/g, 'k') : r))
  const waveTorso = TORSO_FRONT.map((r, i) => (i >= 3 && i <= 7 ? r.slice(0, 14) + 'o.....' : r))

  frame(sheet, 'idle0', HEAD_FRONT, TORSO_FRONT, LEGS_STAND)
  frame(sheet, 'idle1', HEAD_FRONT, TORSO_FRONT, LEGS_STAND, 1)
  frame(sheet, 'blink', blink, TORSO_FRONT, LEGS_STAND)
  frame(sheet, 'wave', HEAD_FRONT, waveTorso, LEGS_STAND)
  sheet.art(FRAME.wave[0] * FW + 15, FRAME.wave[1] * FH + 9, WAVE_ARM, PAL)
  frame(sheet, 'down0', HEAD_FRONT, TORSO_FRONT, LEGS_STAND)
  frame(sheet, 'down1', HEAD_FRONT, TORSO_FRONT, LEGS_STEP_A, 1)
  frame(sheet, 'down2', HEAD_FRONT, TORSO_FRONT, LEGS_STAND)
  frame(sheet, 'down3', HEAD_FRONT, TORSO_FRONT, LEGS_STEP_B, 1)
  frame(sheet, 'upIdle', HEAD_BACK, TORSO_BACK, LEGS_STAND)
  frame(sheet, 'up0', HEAD_BACK, TORSO_BACK, LEGS_STAND)
  frame(sheet, 'up1', HEAD_BACK, TORSO_BACK, LEGS_STEP_A, 1)
  frame(sheet, 'up2', HEAD_BACK, TORSO_BACK, LEGS_STAND)
  frame(sheet, 'up3', HEAD_BACK, TORSO_BACK, LEGS_STEP_B, 1)
  frame(sheet, 'sideIdle', HEAD_SIDE, TORSO_SIDE, LEGS_SIDE)
  frame(sheet, 'side0', HEAD_SIDE, TORSO_SIDE, STRIDE_A, 1)
  frame(sheet, 'side1', HEAD_SIDE, TORSO_SIDE, LEGS_SIDE)
  frame(sheet, 'side2', HEAD_SIDE, TORSO_SIDE, STRIDE_B, 1)
  frame(sheet, 'side3', HEAD_SIDE, TORSO_SIDE, LEGS_SIDE)
  return sheet
}
