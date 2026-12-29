/** Layout of the character sprite sheet: 20x30 cells, [column, row]. */
export const FW = 20
export const FH = 30

export const FRAME = {
  idle0: [0, 0], idle1: [1, 0], blink: [2, 0], wave: [3, 0], down0: [4, 0], down1: [5, 0], down2: [6, 0], down3: [7, 0],
  upIdle: [0, 1], up0: [1, 1], up1: [2, 1], up2: [3, 1], up3: [4, 1],
  sideIdle: [0, 2], side0: [1, 2], side1: [2, 2], side2: [3, 2], side3: [4, 2],
} as const

export type FrameName = keyof typeof FRAME
