#!/usr/bin/env node
/**
 * Home-screen previews rendered from the skin itself. Some skins ship a promo card as their
 * preview (box art, a banner with a credit line) rather than a picture of the player. For those,
 * this opens the skin in headless Chrome, hides everything but its main window, and saves it on a
 * transparent background, trimmed:
 *
 *   npm run dev                                  (in another terminal)
 *   npm run previews:capture -- nvidia-reactor halo-2
 *   npm run previews:build                       (adds the renders to components/skins/previews.gen.ts)
 *
 * Renders go to public/previews/render/<id>.png. They win over the skin's preview and over its
 * backdrop cut-out (scripts/build-previews.mjs). Options: --url http://localhost:3100 (the dev
 * server), --wait 6 (seconds to let intros finish), --max 480 (longest side in pixels), --scale 2
 * (device pixel ratio of the render, so small skins stay sharp).
 */

import { mkdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"
import { launchChrome, sleep } from "./lib/chrome.mjs"

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const args = process.argv.slice(2)
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args.splice(i, 2)[1] : fallback
}
const base = opt("url", "http://localhost:3100")
const wait = Number(opt("wait", 6)) * 1000
const max = Number(opt("max", 480))
const scale = Number(opt("scale", 2))
const ids = args
if (!ids.length) {
  console.error("Usage: npm run previews:capture -- <skin-id> [<skin-id> …]  (with the dev server running)")
  process.exit(1)
}
const outDir = path.join(repo, "public/previews/render")
mkdirSync(outDir, { recursive: true })
const chrome = await launchChrome()

/** Only the main window shows; nothing behind it is painted. */
const ISOLATE = `
  html, body { background: transparent !important; }
  body * { visibility: hidden !important; transition: none !important; }
  [data-window="main"], [data-window="main"] * { visibility: visible !important; }
`

try {
  for (const id of ids) {
    const page = await chrome.newPage({ width: 1600, height: 1100, scale, transparent: true })
    await page.goto(`${base}/?skin=${encodeURIComponent(id)}`)
    await page.waitFor(`!!document.querySelector('[data-window="main"]')`)
    await sleep(wait)
    await page.addStyle(ISOLATE)
    await sleep(300)

    const data = await page.screenshot()
    const img = sharp(data)
    const { data: px, info } = await img.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    let x0 = info.width, y0 = info.height, x1 = -1, y1 = -1
    for (let y = 0; y < info.height; y++)
      for (let x = 0; x < info.width; x++)
        if (px[(y * info.width + x) * 4 + 3] > 8) {
          if (x < x0) x0 = x
          if (x > x1) x1 = x
          if (y < y0) y0 = y
          if (y > y1) y1 = y
        }
    if (x1 < 0) throw new Error(`${id}: nothing was drawn`)
    const file = path.join(outDir, `${id}.png`)
    const out = await sharp(data)
      .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
      .resize(max, max, { fit: "inside", withoutEnlargement: true, kernel: "lanczos3" })
      .png({ compressionLevel: 9 })
      .toFile(file)
    console.log(`${id.padEnd(20)} ${out.width}×${out.height}  public/previews/render/${id}.png`)
    await page.close()
  }
} finally {
  await chrome.close()
}
