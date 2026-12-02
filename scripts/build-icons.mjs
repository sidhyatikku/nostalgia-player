#!/usr/bin/env node
/**
 * Builds the site's icons from scripts/brand/app-icon.png (the Windows Media Player button, 256 px
 * with transparency):
 *
 *   app/icon.png            256 px, transparent (browsers' tab icon)
 *   app/favicon.ico         16, 32 and 48 px in one .ico (PNG-compressed entries)
 *   app/apple-icon.png      180 px on the home screen's grey (iOS fills transparency with black)
 *   public/icons/icon-192.png, icon-512.png   for the web app manifest (app/manifest.ts)
 *
 *   npm run icons:build
 */

import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const source = path.join(repo, "scripts/brand/app-icon.png")
const BACKGROUND = "#1f1f1f"

const png = (size) => sharp(source).resize(size, size, { kernel: "lanczos3" }).png().toBuffer()

/** A square icon on a solid background, the art inset by `pad` of the size. */
const onBackground = async (size, pad) => {
  const inner = Math.round(size * (1 - 2 * pad))
  const art = await sharp(source).resize(inner, inner, { kernel: "lanczos3" }).png().toBuffer()
  return sharp({ create: { width: size, height: size, channels: 4, background: BACKGROUND } })
    .composite([{ input: art, gravity: "center" }])
    .png()
    .toBuffer()
}

/** An .ico holding PNG images (Windows Vista+ and every current browser read these). */
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length)
  header.writeUInt16LE(0, 0) // reserved
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(images.length, 4)
  let offset = header.length
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i
    header.writeUInt8(size >= 256 ? 0 : size, e) // width (0 = 256)
    header.writeUInt8(size >= 256 ? 0 : size, e + 1) // height
    header.writeUInt8(0, e + 2) // palette colours
    header.writeUInt8(0, e + 3) // reserved
    header.writeUInt16LE(1, e + 4) // colour planes
    header.writeUInt16LE(32, e + 6) // bits per pixel
    header.writeUInt32LE(data.length, e + 8)
    header.writeUInt32LE(offset, e + 12)
    offset += data.length
  })
  return Buffer.concat([header, ...images.map((im) => im.data)])
}

await mkdir(path.join(repo, "public/icons"), { recursive: true })
const out = {
  "app/icon.png": await png(256),
  "app/favicon.ico": ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(size) })))),
  "app/apple-icon.png": await onBackground(180, 0.06),
  "public/icons/icon-192.png": await onBackground(192, 0.08),
  "public/icons/icon-512.png": await onBackground(512, 0.08),
}
for (const [rel, data] of Object.entries(out)) {
  await writeFile(path.join(repo, rel), data)
  console.log(`${rel}  ${data.length.toLocaleString()} bytes`)
}
