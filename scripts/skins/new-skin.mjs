#!/usr/bin/env node
// Scaffolds a newly imported skin so it runs straight away and follows the house rules:
//
//   npm run skins:new <skin-id>          (after: npm run skins:import <skin-id>)
//
// Writes (never overwriting an existing file):
//   components/skins/<id>/meta.ts         title, author, year, preview, main window size (read from the .wms)
//   components/skins/<id>/index.tsx       the main window at the stage's origin + the album window, wired up
//   components/skins/<id>/main-view.tsx   a stub: the main background and a now-playing line that toggles the album window
//   components/skins/<id>/album-view.tsx  a stub album window (plain frame) to rebuild from the skin's own art
//   docs/skin-specs/<id>.md               the research spec outline every skin's notes follow
// and adds the skin to components/skins/registry.ts. Then follow docs/porting-a-skin.md.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import skins from "./skins.config.mjs"

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..")
const id = process.argv[2]
const fail = (msg) => {
  console.error(msg)
  process.exit(1)
}

if (!id) fail("Usage: npm run skins:new <skin-id>")
const config = skins[id]
if (!config) fail(`"${id}" isn't in scripts/skins/skins.config.mjs: add it there first (see docs/porting-a-skin.md).`)
const dir = path.join(repo, "components/skins", id)
const gen = path.join(dir, "assets.gen.ts")
if (!existsSync(gen)) fail(`No ${path.relative(repo, gen)}: run \`npm run skins:import ${id}\` first.`)

// ---------------------------------------------------------------------------------------------
// What the original says about itself

const sourceDir = path.join(repo, "skins-src", id, "source")
const wmsName = existsSync(sourceDir) ? readdirSync(sourceDir).find((f) => f.toLowerCase().endsWith(".wms")) : undefined
const raw = existsSync(sourceDir)
  ? readdirSync(sourceDir)
      .filter((f) => /\.(wms|js)$/i.test(f))
      .map((f) => readFileSync(path.join(sourceDir, f), "utf8"))
      .join("\n")
  : ""
const wms = wmsName ? readFileSync(path.join(sourceDir, wmsName), "utf8").replace(/<!--[\s\S]*?-->/g, "") : ""
const attr = (tag, name) => tag?.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, "i"))?.[1]
const theme = wms.match(/<theme\b[^>]*>/i)?.[0]
// The main view: the theme's currentViewID, else the first view that isn't a skin-chooser preview.
const views = [...wms.matchAll(/<view\b[^>]*>/gi)].map((m) => m[0])
// (TheSkinsFactory's template keeps a hidden controlView current and opens the real windows
// from script: then this is only a guess, and the port sets meta.main.)
const helper = (v) => /preview|control|upgrade/i.test(attr(v, "id") ?? "")
const view =
  views.find((v) => attr(v, "id") && attr(v, "id") === attr(theme, "currentViewID") && !helper(v)) ??
  views.find((v) => !helper(v)) ??
  views[0]
const guessedView = !view || helper(view)
const viewId = attr(view, "id") ?? "main"
const mainW = Number(attr(view, "width")) || 300
const mainH = Number(attr(view, "height")) || 300
const credit = [attr(theme, "author"), attr(theme, "copyright")].filter(Boolean).join(" ")
// The year: from the credit, else a copyright line in the source, else unknown (check it).
const yearIn = (text) => Number(text.match(/\b(199[5-9]|20[01]\d)\b/)?.[1]) || 0
const year = yearIn(credit) || yearIn(raw.match(/(?:©|\(c\)|copyright)[^\n]{0,40}/i)?.[0] ?? "") || yearIn(raw) || zipYear(path.join(repo, config.wmz))

/** The newest file date inside the .wmz (zip central directory, DOS dates): when it was made. */
function zipYear(file) {
  if (!existsSync(file)) return new Date().getFullYear()
  const b = readFileSync(file)
  let years = []
  for (let i = b.length - 22; i >= Math.max(0, b.length - 65557); i--) {
    if (b.readUInt32LE(i) !== 0x06054b50) continue
    let at = b.readUInt32LE(i + 16)
    for (let n = b.readUInt16LE(i + 10); n > 0 && b.readUInt32LE(at) === 0x02014b50; n--) {
      years.push(1980 + (b.readUInt16LE(at + 14) >> 9))
      at += 46 + b.readUInt16LE(at + 28) + b.readUInt16LE(at + 30) + b.readUInt16LE(at + 32)
    }
    break
  }
  years = years.filter((y) => y >= 1995 && y <= new Date().getFullYear())
  return years.length ? Math.max(...years) : new Date().getFullYear()
}
const author =
  attr(theme, "author") ||
  (attr(theme, "copyright") ?? "")
    .replace(/\(c\)|©|copyright|all rights reserved\.?|\b(19|20)\d{2}\b/gi, "")
    .replace(/[\s.,]+$/, "")
    .trim() ||
  "Unknown"

// The images the importer wrote: src, w, h per name.
const images = [...readFileSync(gen, "utf8").matchAll(/"([^"]+)": \{\s*"src": "([^"]+)",\s*"w": (\d+),\s*"h": (\d+)/g)].map((m) => ({
  name: m[1],
  src: m[2],
  w: Number(m[3]),
  h: Number(m[4]),
}))
if (!images.length) fail(`No images in ${path.relative(repo, gen)}.`)
// The main view's background is usually its biggest image.
const background = [...images].sort((a, b) => b.w * b.h - a.w * a.h)[0]

/** A preview from public/previews/<id>.(png|jpg), else the main background. */
function preview() {
  for (const ext of ["png", "jpg", "jpeg", "webp"]) {
    const file = path.join(repo, "public/previews", `${id}.${ext}`)
    if (!existsSync(file)) continue
    const size = imageSize(readFileSync(file))
    if (size) return { src: `/previews/${id}.${ext}`, ...size }
  }
  return { src: background.src, w: background.w, h: background.h }
}

/** Width and height of a PNG or JPEG. */
function imageSize(b) {
  if (b[0] === 0x89 && b.toString("ascii", 1, 4) === "PNG") return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }
  if (b[0] === 0xff && b[1] === 0xd8) {
    for (let i = 2; i < b.length - 9; ) {
      if (b[i] !== 0xff) return null
      const marker = b[i + 1]
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { w: b.readUInt16BE(i + 7), h: b.readUInt16BE(i + 5) }
      i += 2 + b.readUInt16BE(i + 2)
    }
  }
  return null
}

// ---------------------------------------------------------------------------------------------
// Files

const title = config.title
const name = title.replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : "")).replace(/^[^A-Za-z]+/, "") || "Skin"
const camel = id.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
const p = preview()
const source = wmsName ? `skins-src/${id}/source/${wmsName}` : `skins-src/${id}.wmz`

const files = {
  [`components/skins/${id}/meta.ts`]: `import type { SkinMeta } from "../types"

/** Carousel / skin-chooser info. Kept separate from assets.gen.ts so the registry stays small. */
export const meta: SkinMeta = {
  id: "${id}",
  title: "${title}",
  author: "${author.replace(/"/g, '\\"')}",
  year: ${year},
  preview: { src: "${p.src}", w: ${p.w}, h: ${p.h} },
  main: { w: ${mainW}, h: ${mainH} },
}
`,

  [`components/skins/${id}/index.tsx`]: `"use client"

// ${title} Windows Media Player skin (${author}, ${year}), hand-ported from
// ${source}. Scaffolded by scripts/skins/new-skin.mjs: port the views following
// docs/porting-a-skin.md and docs/skin-specs/${id}.md.

import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { ALBUM_WINDOW_LABEL, SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { meta } from "./meta"

export default function ${name}({ origin, compact }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default on desktop and closed on
  // phones and tablets (docs/album-window.md). A playlist window takes its open state from
  // useLibraryWindow() (@/components/wmp/library-browser): one setting for every skin.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const { w, h } = meta.main
  return (
    <>
      {/* The main window opens at the stage's origin, so the stage keeps it centred. */}
      <SkinWindow x={origin.x} y={origin.y} w={w} h={h} label="${title} player">
        {() => <MainView albumOpen={album} toggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow
          {...(compact ? { x: origin.x + (w - 320) / 2, y: origin.y + h + 6 } : { x: origin.x + w + 6, y: origin.y })}
          w={320}
          h={320}
          minW={240}
          minH={240}
          label={ALBUM_WINDOW_LABEL}
        >
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
`,

  [`components/skins/${id}/main-view.tsx`]: `"use client"

// ${title} main window (${wmsName ?? "the .wms"} <view id="${viewId}">, ${mainW}x${mainH}).
// Stub from scripts/skins/new-skin.mjs: replace it with the ported view.

import { usePlayer } from "@/contexts/player-context"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { assets } from "./assets.gen"
import { meta } from "./meta"

const I = assets.images

export function MainView({ albumOpen, toggleAlbum }: { albumOpen: boolean; toggleAlbum: () => void }) {
  const player = usePlayer()
  const nowPlaying = player.current ? \`\${player.current.artist.name} - \${player.current.song.title}\` : player.status
  return (
    <div style={{ position: "relative", width: meta.main.w, height: meta.main.h }}>
      {/* Guessed: the biggest image is the main background. */}
      <Layer img={I["${background.name}"]} shaped />
      {/* The now-playing text: clicking it shows / hides the album window. */}
      <SkinText
        x={12}
        y={12}
        w={meta.main.w - 24}
        value={nowPlaying}
        color="#ffffff"
        tooltip={albumOpen ? "Hide Album Info" : "Show Album Info"}
        onClick={toggleAlbum}
      />
    </div>
  )
}
`,

  [`components/skins/${id}/album-view.tsx`]: `"use client"

// ${title} album window (docs/album-window.md). Stub from scripts/skins/new-skin.mjs: a plain
// frame. Rebuild it from the skin's own art (a side window's frame and close button, or slices
// of the main window's images) and give LOOK the skin's colours and font.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumInfoLook, type AlbumPage } from "@/components/wmp/album-info"
import type { WindowApi } from "@/components/wmp/window"

const LOOK: AlbumInfoLook = { background: "#000000", color: "#dddddd", accent: "#ffffff", border: "#444444", font: "Tahoma", sizePt: 8 }
const PAD = 8
const BAR = 22

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  return (
    <div
      style={{
        position: "relative",
        width: win.w,
        height: win.h,
        background: "#222222",
        border: \`1px solid \${LOOK.border}\`,
        boxSizing: "border-box",
        pointerEvents: "auto",
      }}
    >
      <button
        type="button"
        aria-label="Close"
        title="Close"
        onClick={onClose}
        onPointerDown={(e) => e.stopPropagation()}
        style={{ position: "absolute", right: 4, top: 2, border: "none", background: "none", color: LOOK.color, cursor: "pointer" }}
      >
        ×
      </button>
      <div style={{ position: "absolute", left: PAD, top: BAR }}>
        <AlbumInfoPanel w={win.w - PAD * 2} h={win.h - BAR - PAD} page={page} onPage={setPage} look={LOOK} />
      </div>
    </div>
  )
}
`,

  [`docs/skin-specs/${id}.md`]: `# ${title} (WMP skin) — implementation spec

Source: \`${source}\`${credit ? ` (${credit})` : ""}. Fill in every section from the .wms / .js and any recordings of the original running (docs/skin-history.md); the port follows this document.

## 1. Identity

Author, year, what it was made for, WMP version, views (id, size, purpose).

## 2. Look

Colour keys, fonts and colours of each text, window shapes.

## 3. States & modes

Every state machine (variables, transitions), colour schemes, compact / full modes.

## 4. Intro/outro & animations

Timings to the millisecond (GIF frame delays, timers, moveTo / alphaBlendTo).

## 5. Sounds

Which sound plays on what.

## 6. Controls map (absolute coordinates)

Every button / slider / text per view: position, images, hit map colour, tooltip, action.

## 7. Media features

Playlist / library, equalizer, visualizations, video, metadata texts.

## 8. Easter eggs & hidden behaviours (exhaustive)

Hotkeys, hidden buttons, click counts, secret views, anything undocumented.

## 9. Runtime requirements

What the port needs from the kit, the player and the stage.

## 10. Web port notes

Risks and decisions before porting.

## Port notes

What the port does differently, and why.

Album window: <frame source>, <position>, opened by <…>.
`,
}

let wrote = 0
for (const [rel, text] of Object.entries(files)) {
  const file = path.join(repo, rel)
  if (existsSync(file)) {
    console.log(`  kept     ${rel} (exists)`)
    continue
  }
  writeFileSync(file, text)
  console.log(`  wrote    ${rel}`)
  wrote++
}

// Catalog (metadata, for server pages) and registry (the code loader): the skin goes at the end of both.
const catalogFile = path.join(repo, "components/skins/catalog.ts")
let catalog = readFileSync(catalogFile, "utf8")
if (catalog.includes(`"./${id}/meta"`)) console.log(`  kept     components/skins/catalog.ts (has ${id})`)
else {
  const imports = [...catalog.matchAll(/^import \{ meta as \w+ \} from "\.\/[^"]+\/meta"$/gm)]
  const last = imports[imports.length - 1]
  const at = last.index + last[0].length
  catalog = `${catalog.slice(0, at)}\nimport { meta as ${camel} } from "./${id}/meta"${catalog.slice(at)}`
  catalog = catalog.replace(/\n\]\s*$/, `\n  ${camel},\n]\n`)
  writeFileSync(catalogFile, catalog)
  console.log(`  added    ${id} to components/skins/catalog.ts`)
}
const registryFile = path.join(repo, "components/skins/registry.ts")
let registry = readFileSync(registryFile, "utf8")
if (registry.includes(`"./${id}"`)) console.log(`  kept     components/skins/registry.ts (has ${id})`)
else {
  registry = registry.replace(/\n\}\n\nexport const SKINS/, `\n  "${id}": () => import("./${id}"),\n}\n\nexport const SKINS`)
  writeFileSync(registryFile, registry)
  console.log(`  added    ${id} to components/skins/registry.ts`)
}

console.log(`
${title}: ${wrote} file(s) written. main ${mainW}x${mainH} from <view id="${viewId}">${guessedView ? " (a guess: no ordinary view in the .wms)" : ""}, author "${author}", ${year} (check meta.ts).
Next: research docs/skin-specs/${id}.md, port main-view.tsx and the other views, rebuild album-view.tsx
from the skin's art, then run the checks in docs/porting-a-skin.md.`)
