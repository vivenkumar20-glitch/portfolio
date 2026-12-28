import { deflateSync, crc32 } from 'node:zlib'
import { writeFileSync } from 'node:fs'
import type { Surface } from '../src/art/raster.ts'

function chunk(type: string, data: Buffer) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body) >>> 0)
  return Buffer.concat([len, body, crc])
}

export function writePng(file: string, s: Surface, scale = 1) {
  const w = s.w * scale
  const h = s.h * scale
  const raw = Buffer.alloc((w * 4 + 1) * h)
  const src = Buffer.from(s.d.buffer)
  for (let y = 0; y < h; y++) {
    const row = y * (w * 4 + 1)
    for (let x = 0; x < w; x++) {
      const i = (Math.floor(y / scale) * s.w + Math.floor(x / scale)) * 4
      src.copy(raw, row + 1 + x * 4, i, i + 4)
    }
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head[8] = 8
  head[9] = 6
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]))
}
