import type { PositionMap } from "./types"

/**
 * Pointer position in an element's own (unscaled) pixel space. Skins are drawn at their
 * original pixel size and scaled with CSS transforms, so client coordinates need undoing.
 */
export function localPoint(e: { clientX: number; clientY: number }, el: HTMLElement) {
  const r = el.getBoundingClientRect()
  const sx = el.offsetWidth ? r.width / el.offsetWidth : 1
  const sy = el.offsetHeight ? r.height / el.offsetHeight : 1
  return { x: (e.clientX - r.left) / sx, y: (e.clientY - r.top) / sy }
}

const decoded = new WeakMap<object, Uint8Array>()

function decodeRle(map: PositionMap): Uint8Array {
  const hit = decoded.get(map)
  if (hit) return hit
  const bin = atob(map.rle)
  const out = new Uint8Array(map.w * map.h)
  let p = 0
  for (let i = 0; i + 1 < bin.length; i += 2) {
    const n = bin.charCodeAt(i)
    out.fill(bin.charCodeAt(i + 1), p, p + n)
    p += n
  }
  decoded.set(map, out)
  return out
}

/**
 * Value fraction (0..1) at a point of a customSlider position map, or null when the point
 * isn't on the slider. With `search`, falls back to the nearest slider pixel within that
 * radius (keeps drags smooth when the pointer wanders off a thin arc).
 */
export function positionFraction(map: PositionMap, x: number, y: number, search = 0): number | null {
  const data = decodeRle(map)
  const at = (px: number, py: number) => {
    if (px < 0 || py < 0 || px >= map.w || py >= map.h) return 0
    return data[py * map.w + px]
  }
  const cx = Math.floor(x)
  const cy = Math.floor(y)
  const v = at(cx, cy)
  if (v) return (v - 1) / 254
  for (let r = 1; r <= search; r++) {
    let best = 0
    let bestD = Infinity
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue
        const s = at(cx + dx, cy + dy)
        const d = dx * dx + dy * dy
        if (s && d < bestD) {
          best = s
          bestD = d
        }
      }
    }
    if (best) return (best - 1) / 254
  }
  return null
}

/** WMP font sizes are points at 96 DPI. */
export const ptToPx = (pt: number) => (pt * 96) / 72
