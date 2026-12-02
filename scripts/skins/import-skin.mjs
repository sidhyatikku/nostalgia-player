#!/usr/bin/env node
// Imports a Windows Media Player skin (.wmz) into the app:
//
//   node scripts/skins/import-skin.mjs <skin-id>     (see skins.config.mjs)
//   node scripts/skins/import-skin.mjs --all
//
// Output:
//   public/skins/<id>/                 web-ready images, sprite sheets, masks, sounds
//   components/skins/<id>/assets.gen.ts  typed manifest the hand-ported component imports
//   skins-src/<id>/source/             the skin's .wms/.js as UTF-8, for reference while porting
//
// What it does to the original files:
//   - color-keyed transparency (transparencyColor / clippingColor, default #FF00FF) -> real alpha
//   - animated GIFs -> sprite-sheet PNGs + frame delays (played by <Anim> in components/wmp)
//   - static GIF/BMP -> PNG, untouched JPEGs are copied as-is
//   - mappingImage (button hit maps) -> one SVG clip-path region per button color
//   - positionImage (custom slider value maps) -> run-length-encoded value data + hit region
//   - window-shape backgrounds (keyed view/subview backgrounds) -> hit region
//   - non-PCM WAVs -> PCM WAV via ffmpeg (browsers only play PCM WAV)
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import sharp from "sharp";
import { readZip } from "./zip.mjs";
import { decodeBmp } from "./bmp.mjs";
import skins from "./skins.config.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const IMAGE_EXT = /\.(png|gif|bmp|jpe?g)$/i;
const SPRITE_MAX_WIDTH = 4096;

function decodeText(u8) {
  let text;
  if (u8[0] === 0xff && u8[1] === 0xfe) text = new TextDecoder("utf-16le").decode(u8.subarray(2));
  else if (u8[0] === 0xfe && u8[1] === 0xff) text = new TextDecoder("utf-16be").decode(u8.subarray(2));
  else {
    let zeros = 0;
    for (let i = 1; i < Math.min(u8.length, 400); i += 2) if (u8[i] === 0) zeros++;
    if (zeros > 100) text = new TextDecoder("utf-16le").decode(u8);
    else {
      try {
        text = new TextDecoder("utf-8", { fatal: true }).decode(u8);
      } catch {
        text = new TextDecoder("windows-1252").decode(u8);
      }
    }
  }
  return text.replace(/^﻿/, "").replace(/\r\n?/g, "\n");
}

const hexToRgb = (hex) => [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Colour names WMP accepts in transparencyColor / clippingColor / mappingColor. */
const NAMED_COLORS = {
  white: "ffffff", black: "000000", red: "ff0000", lime: "00ff00", green: "008000", blue: "0000ff",
  magenta: "ff00ff", fuchsia: "ff00ff", cyan: "00ffff", aqua: "00ffff", yellow: "ffff00",
  gray: "808080", grey: "808080", silver: "c0c0c0", maroon: "800000", navy: "000080",
  purple: "800080", teal: "008080", olive: "808000",
};

/** "#FF00FF", "ff00ff", "#f0f" or "white" -> "ff00ff"; anything else -> null. */
function colorHex(value) {
  const c = (value || "").trim().replace(/^#/, "").toLowerCase();
  if (NAMED_COLORS[c]) return NAMED_COLORS[c];
  if (/^[0-9a-f]{6}$/.test(c)) return c;
  if (/^[0-9a-f]{3}$/.test(c)) return c.split("").map((x) => x + x).join("");
  return null;
}

/** Which images are hit maps, value maps, and which key colors each image is drawn with. */
function scanReferences(texts, defaultKey) {
  const maps = new Set();
  const positions = new Set();
  const keyByImage = new Map();
  const literals = new Set();
  const prefixes = new Set();
  const mappingColors = new Set();
  // Backgrounds of views/subviews drawn with a key color and not passThrough: their
  // transparent pixels define the window shape, so they get a hit-test region.
  const shapes = new Set();

  for (const raw of texts) {
    // Commented-out markup is dead: e.g. Transformers names a play button as a mappingImage
    // inside <!-- -->, which must not turn that button art into a hit map.
    const t = raw.replace(/<!--[\s\S]*?-->/g, "");
    for (const m of t.matchAll(/["']([^"'<>\n]+?\.(?:png|gif|bmp|jpe?g))["']/gi)) literals.add(m[1].toLowerCase());
    // String literals used to build file names at runtime, e.g. "shutter_f0" + frame + ".png"
    for (const m of t.matchAll(/["']([A-Za-z0-9_\-/.]{3,})["']\s*\+/g)) prefixes.add(m[1].toLowerCase());
    for (const m of t.matchAll(/mappingcolor\s*=\s*"([^"]+)"/gi)) {
      const hex = colorHex(m[1]);
      if (hex) mappingColors.add(hex);
    }

    for (const el of t.matchAll(/<([a-zA-Z]+)\b([^>]*)>/g)) {
      const attrs = {};
      for (const a of el[2].matchAll(/([a-zA-Z_:]+)\s*=\s*"([^"]*)"/g)) attrs[a[1].toLowerCase()] = a[2];
      // With a clippingImage, clippingColor keys that mask image, not the element's artwork.
      const clipKey = colorHex(attrs.clippingcolor);
      const hasClipImage = IMAGE_EXT.test(attrs.clippingimage ?? "");
      const keys = [colorHex(attrs.transparencycolor), hasClipImage ? null : clipKey].filter(Boolean);
      const tag = el[1].toLowerCase();
      if (
        (tag === "view" || tag === "subview") &&
        IMAGE_EXT.test(attrs.backgroundimage ?? "") &&
        (keys.length || clipKey || hasClipImage) &&
        attrs.passthrough?.toLowerCase() !== "true"
      ) {
        shapes.add(attrs.backgroundimage.toLowerCase());
      }
      for (const [k, v] of Object.entries(attrs)) {
        if (!IMAGE_EXT.test(v)) continue;
        const name = v.toLowerCase();
        if (k === "mappingimage") maps.add(name);
        else if (k === "positionimage") positions.add(name);
        else if (k === "clippingimage") {
          if (!keyByImage.has(name)) keyByImage.set(name, new Set([defaultKey]));
          if (clipKey) keyByImage.get(name).add(clipKey);
        } else {
          if (!keyByImage.has(name)) keyByImage.set(name, new Set([defaultKey]));
          for (const c of keys) keyByImage.get(name).add(c);
        }
      }
    }
  }
  return { maps, positions, keyByImage, literals, prefixes, mappingColors, shapes };
}

async function loadRgba(name, bytes) {
  if (/\.bmp$/i.test(name)) {
    const { width, height, data } = decodeBmp(bytes);
    return { width, height, pages: 1, pageHeight: height, data, delay: undefined, loop: 1 };
  }
  const img = sharp(bytes, { animated: true });
  const meta = await img.metadata();
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const pages = meta.pages ?? 1;
  return {
    width: info.width,
    height: info.height,
    pages,
    pageHeight: meta.pageHeight ?? info.height,
    data: new Uint8Array(data),
    delay: meta.delay,
    loop: meta.loop ?? 1,
  };
}

function applyKeys(data, keys, tolerance) {
  let keyed = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    for (const [r, g, b] of keys) {
      if (
        Math.abs(data[i] - r) <= tolerance &&
        Math.abs(data[i + 1] - g) <= tolerance &&
        Math.abs(data[i + 2] - b) <= tolerance
      ) {
        data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 0;
        keyed++;
        break;
      }
    }
  }
  return keyed;
}

/**
 * Turns a pixel set into an SVG path of rectangles (row runs merged vertically), used as a
 * CSS clip-path. One clip-path both crops hover/pressed art to a button's exact shape and
 * limits pointer hits to it, which is how WMP's mapping images behave.
 */
function regionPath(w, h, inside) {
  const rects = [];
  let open = new Map();
  for (let y = 0; y < h; y++) {
    const next = new Map();
    for (let x = 0; x < w; ) {
      if (!inside(y * w + x)) {
        x++;
        continue;
      }
      const x0 = x;
      while (x < w && inside(y * w + x)) x++;
      const k = `${x0},${x}`;
      const r = open.get(k);
      if (r) {
        r.h++;
        open.delete(k);
        next.set(k, r);
      } else {
        const nr = { x: x0, y, w: x - x0, h: 1 };
        rects.push(nr);
        next.set(k, nr);
      }
    }
    open = next;
  }
  return rects.map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h${-r.w}z`).join("");
}

/** Run-length encode bytes as [count, value] pairs, base64. */
function rle(bytes) {
  const out = [];
  for (let i = 0; i < bytes.length; ) {
    const v = bytes[i];
    let n = 1;
    while (i + n < bytes.length && bytes[i + n] === v && n < 255) n++;
    out.push(n, v);
    i += n;
  }
  return Buffer.from(out).toString("base64");
}

function wavInfo(bytes) {
  const b = Buffer.from(bytes);
  if (b.toString("ascii", 0, 4) !== "RIFF" || b.toString("ascii", 8, 12) !== "WAVE") return null;
  let p = 12;
  let format = null;
  let byteRate = 0;
  let dataSize = 0;
  while (p + 8 <= b.length) {
    const id = b.toString("ascii", p, p + 4);
    const size = b.readUInt32LE(p + 4);
    if (id === "fmt ") {
      format = b.readUInt16LE(p + 8);
      byteRate = b.readUInt32LE(p + 16);
    } else if (id === "data") {
      dataSize = size;
    }
    p += 8 + size + (size & 1);
  }
  return { format, durationMs: byteRate ? Math.round((dataSize / byteRate) * 1000) : 0 };
}

function hasFfmpeg() {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

async function importSkin(id) {
  const cfg = skins[id];
  if (!cfg) throw new Error(`Unknown skin "${id}". Known: ${Object.keys(skins).join(", ")}`);
  const defaultKey = (cfg.key ?? "ff00ff").toLowerCase();
  const wmzPath = path.join(ROOT, cfg.wmz);
  const outDir = path.join(ROOT, "public", "skins", id);
  const srcDir = path.join(ROOT, "skins-src", id, "source");
  const genFile = path.join(ROOT, "components", "skins", id, "assets.gen.ts");
  const publicBase = `/skins/${id}`;
  // Some skins keep files in subfolders (png24/, frames/); create them on demand.
  const outPath = (file) => {
    const p = path.join(outDir, file);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    return p;
  };

  const entries = readZip(fs.readFileSync(wmzPath));
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  fs.rmSync(srcDir, { recursive: true, force: true });
  fs.mkdirSync(srcDir, { recursive: true });
  fs.mkdirSync(path.dirname(genFile), { recursive: true });

  const files = new Map(entries.map((e) => [e.name.toLowerCase(), e]));
  const warnings = entries.filter((e) => e.warning).map((e) => `${e.name}: ${e.warning}`);

  // Source text, kept as UTF-8 for reference while hand-porting.
  const texts = [];
  for (const [name, e] of files) {
    if (/\.(wms|js|txt|xml|htm|html)$/i.test(name)) {
      const text = decodeText(e.data);
      texts.push(text);
      fs.writeFileSync(path.join(srcDir, name), text);
    }
  }

  const refs = scanReferences(texts, defaultKey);
  const images = {};
  const maps = {};
  const positions = {};
  const sounds = {};
  const cursors = {};
  const ffmpeg = hasFfmpeg();

  for (const [name, e] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
    // Output files keep the original extension unless it already is .png, so foo.gif and
    // foo.png can never collide: foo.gif -> foo.gif.png, foo.png -> foo.png.
    const base = name.replace(/\.png$/i, "");

    if (IMAGE_EXT.test(name)) {
      if (refs.maps.has(name)) {
        // Button hit map: one entry per distinct (non-key) color.
        const { width, height, data } = await loadRgba(name, e.data);
        const colors = [];
        const index = new Uint8Array(width * height);
        // Some hit maps were saved by tools that nudge colours by a step (Photoshop wrote
        // #00FF00 as #01FF00 in Combat Flight Simulator 3); a pixel within 2 of a declared
        // mappingColor on every channel counts as that colour.
        const declared = [...refs.mappingColors].map((h) => [h, hexToRgb(h)]);
        let nearPixels = 0;
        for (let i = 0, px = 0; i < data.length; i += 4, px++) {
          if (data[i + 3] < 128) continue;
          let hex = [data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, "0")).join("");
          if (!refs.mappingColors.has(hex)) {
            const near = declared.find(
              ([, [r, g, b]]) =>
                Math.abs(r - data[i]) <= 2 && Math.abs(g - data[i + 1]) <= 2 && Math.abs(b - data[i + 2]) <= 2,
            );
            if (!near) continue;
            hex = near[0];
            nearPixels++;
          }
          let ci = colors.indexOf(hex);
          if (ci < 0) {
            if (colors.length >= 254) continue;
            ci = colors.push(hex) - 1;
          }
          index[px] = ci + 1;
        }
        if (nearPixels) warnings.push(`${name}: ${nearPixels} hit-map pixels matched a mappingColor only approximately`);
        const regions = {};
        colors.forEach((c, ci) => {
          regions[c] = regionPath(width, height, (px) => index[px] === ci + 1);
        });
        maps[name] = { w: width, h: height, regions };
        continue;
      }

      if (refs.positions.has(name)) {
        // Slider value map: grayscale ramp, black = min, white = max. Stored as 0 = not part
        // of the slider, 1..255 = gray level (gray 0 is stored as 1).
        const { width, height, data } = await loadRgba(name, e.data);
        const [kr, kg, kb] = hexToRgb(defaultKey);
        const values = new Uint8Array(width * height);
        for (let i = 0, px = 0; i < data.length; i += 4, px++) {
          const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
          if (a < 128 || (r === kr && g === kg && b === kb)) continue;
          if (Math.max(r, g, b) - Math.min(r, g, b) > 24) continue; // not gray
          values[px] = Math.max(1, Math.round((r + g + b) / 3));
        }
        positions[name] = {
          w: width,
          h: height,
          rle: rle(values),
          region: regionPath(width, height, (px) => values[px] > 0),
        };
        continue;
      }

      const img = await loadRgba(name, e.data);
      const keyHexes = [...(refs.keyByImage.get(name) ?? new Set([defaultKey])), ...(cfg.extraKeys?.[name] ?? [])];
      const isJpeg = /\.jpe?g$/i.test(name);
      const keyed = applyKeys(img.data, keyHexes.map(hexToRgb), isJpeg ? 40 : 0);

      if (img.pages > 1) {
        // Sprite sheet: frames laid out in a grid, played by <Anim>.
        const cols = Math.max(1, Math.min(img.pages, Math.floor(SPRITE_MAX_WIDTH / img.width)));
        const rows = Math.ceil(img.pages / cols);
        const sheetW = cols * img.width;
        const sheetH = rows * img.pageHeight;
        const sheet = new Uint8Array(sheetW * sheetH * 4);
        const frameBytes = img.width * img.pageHeight * 4;
        for (let f = 0; f < img.pages; f++) {
          const fx = (f % cols) * img.width;
          const fy = Math.floor(f / cols) * img.pageHeight;
          for (let y = 0; y < img.pageHeight; y++) {
            const srcStart = f * frameBytes + y * img.width * 4;
            sheet.set(img.data.subarray(srcStart, srcStart + img.width * 4), ((fy + y) * sheetW + fx) * 4);
          }
        }
        const file = `${base}.sprite.png`;
        await sharp(Buffer.from(sheet), { raw: { width: sheetW, height: sheetH, channels: 4 } })
          .png({ compressionLevel: 9 })
          .toFile(outPath(file));
        const delays = (img.delay ?? []).slice(0, img.pages).map((d) => (d && d > 10 ? d : 100));
        while (delays.length < img.pages) delays.push(100);
        images[name] = {
          src: `${publicBase}/${file}`,
          w: img.width,
          h: img.pageHeight,
          frames: img.pages,
          cols,
          delays,
          loop: img.loop,
        };
        continue;
      }

      if (isJpeg && keyed === 0) {
        fs.writeFileSync(outPath(name), e.data);
        images[name] = { src: `${publicBase}/${name}`, w: img.width, h: img.height };
        continue;
      }

      // Heavy frame sequences (cfg.lossy) become lossy WebP with alpha; everything else is PNG.
      const lossy = cfg.lossy && new RegExp(cfg.lossy.pattern, "i").test(name);
      const file = lossy ? `${base}.webp` : `${base}.png`;
      const raw = sharp(Buffer.from(img.data), { raw: { width: img.width, height: img.height, channels: 4 } });
      await (lossy
        ? raw.webp({ quality: cfg.lossy.quality ?? 90, alphaQuality: 100, effort: 6 })
        : raw.png({ compressionLevel: 9 })
      ).toFile(outPath(file));
      images[name] = { src: `${publicBase}/${file}`, w: img.width, h: img.height };
      if (refs.shapes.has(name) || cfg.shapes?.includes(name)) {
        images[name].region = regionPath(img.width, img.height, (px) => img.data[px * 4 + 3] > 0);
      }
      continue;
    }

    if (/\.(cur|ani)$/i.test(name)) {
      // Custom mouse cursors (WMP cursor="file.cur"); browsers take .cur in CSS `cursor: url()`.
      fs.writeFileSync(outPath(name), e.data);
      cursors[name] = `${publicBase}/${name}`;
      continue;
    }

    if (/\.wav$/i.test(name)) {
      // Short UI sounds stay WAV (instant decode). Long ones (intros, music) become 192 kbps
      // MP3 when ffmpeg is available: a fraction of the size, inaudible difference at these
      // 8/16-bit sources. Non-PCM WAVs (which browsers can't play) become PCM WAV.
      const info = wavInfo(e.data);
      const long = (info?.durationMs ?? 0) > 3000 || e.data.length > 400_000;
      let file = name;
      if (ffmpeg && long) {
        file = `${name}.mp3`;
        const tmp = outPath(`.tmp-${path.basename(name)}`);
        fs.writeFileSync(tmp, e.data);
        execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "192k", outPath(file)]);
        fs.rmSync(tmp);
      } else if (info && info.format !== 1 && ffmpeg) {
        const tmp = outPath(`.tmp-${path.basename(name)}`);
        fs.writeFileSync(tmp, e.data);
        execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-i", tmp, "-c:a", "pcm_s16le", outPath(file)]);
        fs.rmSync(tmp);
      } else {
        if (info && info.format !== 1) warnings.push(`${name}: non-PCM WAV (format ${info.format}) and ffmpeg not found; copied as-is`);
        if (long && !ffmpeg) warnings.push(`${name}: long sound kept as WAV (ffmpeg not found)`);
        fs.writeFileSync(outPath(file), e.data);
      }
      sounds[name] = { src: `${publicBase}/${file}`, durationMs: info?.durationMs ?? 0 };
    }
  }

  // Images never mentioned by name (or by a runtime-built name prefix) are worth a look:
  // they often belong to hidden features.
  const unreferenced = Object.keys(images).filter(
    (n) => !refs.literals.has(n) && ![...refs.prefixes].some((p) => n.startsWith(p)),
  );

  const manifest = {
    id,
    title: cfg.title,
    base: publicBase,
    images,
    maps,
    positions,
    sounds,
    cursors,
  };
  // File names become string-literal unions (typos are compile errors) while values keep
  // plain types: an `as const` literal type for every region path and delay array makes
  // type-checking crawl once there are many skins.
  const union = (obj) => (Object.keys(obj).length ? Object.keys(obj).map((k) => JSON.stringify(k)).join(" | ") : "never");
  fs.writeFileSync(
    genFile,
    `// AUTO-GENERATED by scripts/skins/import-skin.mjs from ${cfg.wmz}. Do not edit by hand.\n` +
      `// Re-run: node scripts/skins/import-skin.mjs ${id}\n\n` +
      `import type { HitMap, PositionMap, SkinImage, SkinSound } from "@/components/wmp/types"\n\n` +
      `export type ImageName = ${union(images)}\n` +
      `export type MapName = ${union(maps)}\n` +
      `export type PositionName = ${union(positions)}\n` +
      `export type SoundName = ${union(sounds)}\n` +
      `export type CursorName = ${union(cursors)}\n\n` +
      `export const assets: {\n` +
      `  id: string\n  title: string\n  base: string\n` +
      `  images: Record<ImageName, SkinImage>\n` +
      `  maps: Record<MapName, HitMap>\n` +
      `  positions: Record<PositionName, PositionMap>\n` +
      `  sounds: Record<SoundName, SkinSound>\n` +
      `  /** Custom cursors: use as CSS \`cursor: url(src), auto\`. */\n` +
      `  cursors: Record<CursorName, string>\n` +
      `} = ${JSON.stringify(manifest, null, 2)}\n`,
  );

  const sizeKb = Math.round(
    fs
      .readdirSync(outDir, { recursive: true })
      .map((f) => fs.statSync(path.join(outDir, f)))
      .filter((st) => st.isFile())
      .reduce((s, st) => s + st.size, 0) / 1024,
  );
  console.log(
    `${id}: ${Object.keys(images).length} images (${Object.values(images).filter((i) => "frames" in i).length} animated), ` +
      `${Object.keys(maps).length} hit maps, ${Object.keys(positions).length} slider maps, ` +
      `${Object.keys(sounds).length} sounds, ${sizeKb} KB`,
  );
  if (unreferenced.length) {
    const shown = unreferenced.slice(0, 25).join(", ");
    console.log(`  unreferenced images (${unreferenced.length}): ${shown}${unreferenced.length > 25 ? ", ..." : ""}`);
  }
  for (const w of warnings) console.log(`  warning: ${w}`);
}

const args = process.argv.slice(2);
const ids = args.includes("--all") ? Object.keys(skins) : args;
if (!ids.length) {
  console.error("Usage: node scripts/skins/import-skin.mjs <skin-id> [...] | --all");
  process.exit(1);
}
for (const id of ids) await importSkin(id);
