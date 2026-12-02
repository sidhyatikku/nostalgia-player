#!/usr/bin/env node
/**
 * Lite assets for phones and tablets (lib/device.ts). Runs before every `npm run build`
 * (prebuild); `npm run lite:build` runs it on its own. Output is generated, so public/lite/ isn't
 * committed.
 *
 *   public/lite/skins/<id>/<path>.webp   every PNG under public/skins/, as lossless WebP: the same
 *                                        pixels and alpha (hit maps and value maps still read
 *                                        exact colours), about 40% smaller. public/lite-sw.js
 *                                        serves them in place of the PNGs.
 *   public/lite/previews/<id>.webp       the home screen's picture of each skin (the same one
 *                                        components/skin-picker.tsx shows), at most 360 px, lossy.
 *   public/lite-sw.js                    the service worker that serves them (from
 *                                        scripts/lite-sw.js), stamped with a version of the skin
 *                                        assets so a deploy that changes them refreshes phones' caches.
 *
 * Only files whose source changed since the last run are converted. --force redoes everything.
 */

import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"
import { cpus } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const pub = path.join(repo, "public")
const force = process.argv.includes("--force")
const PREVIEW_MAX = 360

/** [source, destination, convert] for every file that needs (re)converting. */
const jobs = []
const stale = (src, dst) => force || !existsSync(dst) || statSync(dst).mtimeMs < statSync(src).mtimeMs

// Skin PNGs → lossless WebP. Every skin file's path and size also go into the assets' version.
const version = createHash("sha1")
let skinPngs = 0
;(function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const src = path.join(dir, e.name)
    if (e.isDirectory()) walk(src)
    else version.update(`${path.relative(pub, src)}:${statSync(src).size}\n`)
    if (e.isFile() && e.name.endsWith(".png")) {
      skinPngs++
      const rel = path.relative(pub, src)
      const dst = path.join(pub, "lite", rel.slice(0, -4) + ".webp")
      if (stale(src, dst)) jobs.push([src, dst, (img) => img.webp({ lossless: true, exact: true, effort: 4 })])
    }
  }
})(path.join(pub, "skins"))

// Home-screen pictures: the render, else the backdrop cut-out, else the skin's own preview.
const skinsDir = path.join(repo, "components/skins")
let previews = 0
for (const id of readdirSync(skinsDir)) {
  const meta = path.join(skinsDir, id, "meta.ts")
  if (!existsSync(meta)) continue
  const own = readFileSync(meta, "utf8").match(/src: "([^"]+)"/)?.[1]
  const src = [`previews/render/${id}.png`, `previews/cut/${id}.png`, own?.slice(1)]
    .filter(Boolean)
    .map((p) => path.join(pub, p))
    .find((p) => existsSync(p))
  if (!src) continue
  previews++
  version.update(`${path.relative(pub, src)}:${statSync(src).size}\n`)
  const dst = path.join(pub, "lite/previews", `${id}.webp`)
  if (stale(src, dst))
    jobs.push([
      src,
      dst,
      (img) =>
        img
          .resize(PREVIEW_MAX, PREVIEW_MAX, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 80, alphaQuality: 90, effort: 5 }),
    ])
}

let done = 0
let before = 0
let after = 0
const started = Date.now()
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [src, dst, convert] = job
    mkdirSync(path.dirname(dst), { recursive: true })
    const info = await convert(sharp(src)).toFile(dst)
    before += statSync(src).size
    after += info.size
    done++
  }
}
const total = jobs.length
await Promise.all(Array.from({ length: Math.max(2, cpus().length) }, worker))

// The service worker, stamped with the assets' version.
version.update(readFileSync(path.join(repo, "scripts/lite-sw.js")))
const stamp = version.digest("hex").slice(0, 12)
writeFileSync(path.join(pub, "lite-sw.js"), readFileSync(path.join(repo, "scripts/lite-sw.js"), "utf8").replaceAll("__VERSION__", stamp))

const mb = (n) => `${(n / 1e6).toFixed(1)} MB`
console.log(
  total
    ? `Lite assets: converted ${done} files (${mb(before)} → ${mb(after)}) in ${((Date.now() - started) / 1000).toFixed(0)} s; ${skinPngs} skin PNGs and ${previews} previews in all.`
    : `Lite assets: up to date (${skinPngs} skin PNGs, ${previews} previews).`,
  `Service worker version ${stamp}.`,
)
