#!/usr/bin/env node
/**
 * Home-screen previews without backgrounds. Some skins' preview images are screenshots with a
 * solid backdrop (white, blue, black) instead of the skin's cut-out shape. For those, this
 * removes the backdrop: every pixel connected to the image's edge that is close to the edge's
 * main colour becomes transparent (with a soft edge), then the empty margins are trimmed.
 *
 *   npm run previews:build           writes public/previews/cut/<id>.png + components/skins/previews.gen.ts
 *   npm run previews:build -- --dry  only lists which previews have a backdrop
 *
 * The home screen uses, in order: a render of the skin (public/previews/render/<id>.png, made by
 * scripts/capture-previews.mjs for skins whose preview is a promo card rather than the player),
 * the cut-out made here, else the skin's meta.ts preview. All of them are listed in
 * components/skins/previews.gen.ts. Previews that are already transparent are left alone.
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dry = process.argv.includes("--dry")
const outDir = path.join(repo, "public/previews/cut")
const renderDir = path.join(repo, "public/previews/render")
const rendered = new Set(existsSync(renderDir) ? readdirSync(renderDir).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)) : [])
/** Colour distance (RGB) still counted as backdrop, and the width of the soft edge beyond it. */
const TOLERANCE = 46
const SOFT = 40

const skinsDir = path.join(repo, "components/skins")
const skins = readdirSync(skinsDir)
  .filter((d) => existsSync(path.join(skinsDir, d, "meta.ts")))
  .map((id) => {
    const meta = readFileSync(path.join(skinsDir, id, "meta.ts"), "utf8")
    return { id, src: meta.match(/src: "([^"]+)"/)?.[1] }
  })
  .filter((s) => s.src)

const result = {}
if (!dry) mkdirSync(outDir, { recursive: true })

for (const { id, src } of skins) {
  if (rendered.has(id)) {
    const { width, height } = await sharp(path.join(renderDir, `${id}.png`)).metadata()
    result[id] = { src: `/previews/render/${id}.png`, w: width, h: height }
    console.log(`${id.padEnd(20)} rendered               /previews/render/${id}.png`)
    continue
  }
  const file = path.join(repo, "public", src)
  if (!existsSync(file)) continue
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: w, height: h } = info
  const px = (x, y) => (y * w + x) * 4

  // The edge: how much of it is opaque, and its most common colour.
  const counts = new Map()
  let opaque = 0
  let edge = 0
  const border = []
  for (let x = 0; x < w; x++) border.push([x, 0], [x, h - 1])
  for (let y = 1; y < h - 1; y++) border.push([0, y], [w - 1, y])
  for (const [x, y] of border) {
    edge++
    const i = px(x, y)
    if (data[i + 3] < 200) continue
    opaque++
    const key = ((data[i] >> 3) << 10) | ((data[i + 1] >> 3) << 5) | (data[i + 2] >> 3)
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  if (opaque / edge < 0.5) continue // already a cut-out
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
  const bg = [((top >> 10) & 31) * 8 + 4, ((top >> 5) & 31) * 8 + 4, (top & 31) * 8 + 4]
  const dist = (i) => Math.hypot(data[i] - bg[0], data[i + 1] - bg[1], data[i + 2] - bg[2])
  const hex = bg.map((v) => v.toString(16).padStart(2, "0")).join("")
  console.log(`${id.padEnd(20)} backdrop #${hex} (${Math.round((100 * opaque) / edge)}% of the edge)  ${src}`)
  if (dry) continue

  // Flood from the edge through backdrop-coloured pixels.
  const seen = new Uint8Array(w * h)
  const queue = []
  for (const [x, y] of border) {
    const i = px(x, y)
    if (data[i + 3] < 200 || dist(i) <= TOLERANCE) {
      seen[y * w + x] = 1
      queue.push(y * w + x)
    }
  }
  while (queue.length) {
    const p = queue.pop()
    const x = p % w
    const y = (p / w) | 0
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue
      const q = ny * w + nx
      if (seen[q]) continue
      const i = q * 4
      if (data[i + 3] < 200 || dist(i) <= TOLERANCE) {
        seen[q] = 1
        queue.push(q)
      }
    }
  }
  const out = Buffer.from(data)
  for (let p = 0; p < w * h; p++) {
    const i = p * 4
    if (seen[p]) {
      out[i + 3] = 0
      continue
    }
    // A soft edge: pixels beside the removed area that are still near the backdrop colour.
    const x = p % w
    const y = (p / w) | 0
    const touches = (x > 0 && seen[p - 1]) || (x < w - 1 && seen[p + 1]) || (y > 0 && seen[p - w]) || (y < h - 1 && seen[p + w])
    if (touches) {
      const d = dist(i)
      if (d < TOLERANCE + SOFT) out[i + 3] = Math.round(out[i + 3] * Math.min(1, (d - TOLERANCE) / SOFT + 0.25))
    }
  }

  // Trim the empty margins.
  let x0 = w
  let y0 = h
  let x1 = -1
  let y1 = -1
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (out[px(x, y) + 3] > 8) {
        if (x < x0) x0 = x
        if (x > x1) x1 = x
        if (y < y0) y0 = y
        if (y > y1) y1 = y
      }
  if (x1 < 0) continue
  const cw = x1 - x0 + 1
  const ch = y1 - y0 + 1
  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: cw, height: ch })
    .png({ compressionLevel: 9 })
    .toFile(path.join(outDir, `${id}.png`))
  result[id] = { src: `/previews/cut/${id}.png`, w: cw, h: ch }
}

if (!dry) {
  const entries = Object.entries(result)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, p]) => `  "${id}": { src: "${p.src}", w: ${p.w}, h: ${p.h} },`)
  writeFileSync(
    path.join(skinsDir, "previews.gen.ts"),
    `// AUTO-GENERATED by scripts/build-previews.mjs: home-screen previews without a backdrop
// (renders of the skin, or the skin's preview with its backdrop cut away).
// Re-run: npm run previews:build

import type { StaticImage } from "@/components/wmp/types"

export const CUT_PREVIEWS: Record<string, StaticImage> = {
${entries.join("\n")}
}
`,
  )
  console.log(`Wrote components/skins/previews.gen.ts (${entries.length} previews without a backdrop)`)
}
