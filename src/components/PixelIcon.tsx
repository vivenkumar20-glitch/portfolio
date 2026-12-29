import { memo } from 'react'
import { ICONS, ICON_PALETTE } from './icons.ts'

/** A string-map sprite rendered as crisp SVG rectangles. */
export const PixelIcon = memo(function PixelIcon({ name, size = 24, title }: { name: string; size?: number; title?: string }) {
  const rows = ICONS[name] ?? ICONS.leaf
  const w = Math.max(...rows.map((r) => r.length))
  const h = rows.length
  const paths: Record<string, string> = {}
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const col = ICON_PALETTE[row[x]]
      if (col) paths[col] = (paths[col] ?? '') + `M${x} ${y}h1v1h-1z`
    }
  })
  return (
    <svg className="pixel-icon" width={size} height={(size * h) / w} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} aria-label={title}>
      {Object.entries(paths).map(([col, d]) => (
        <path key={col} d={d} fill={col} />
      ))}
    </svg>
  )
})
