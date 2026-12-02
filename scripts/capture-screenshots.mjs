#!/usr/bin/env node
/**
 * The README's screenshots (docs/images/), taken in headless Chrome from the running dev server:
 *
 *   npm run dev                                (in another terminal)
 *   npm run docs:screenshots                   every shot
 *   npm run docs:screenshots -- home wall-e    only these
 *
 * Desktop shots are 1440×900; phone shots are a 390×844 phone at 2×, in lite mode as a real phone
 * gets it. Each skin is "powered on" with a click and given time for its intro. The album shown is
 * whatever the shuffle picks, so retake a shot if it lands on an awkward one.
 * Options: --url http://localhost:3100.
 */

import { mkdirSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"
import { launchChrome, sleep } from "./lib/chrome.mjs"

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const args = process.argv.slice(2)
const urlAt = args.indexOf("--url")
const base = urlAt >= 0 ? args.splice(urlAt, 2)[1] : "http://localhost:3100"
const outDir = path.join(repo, "docs/images")
mkdirSync(outDir, { recursive: true })

const DESKTOP = { width: 1440, height: 900, scale: 1 }
const PHONE = { width: 390, height: 844, scale: 2, mobile: true }

/** Saved prefs to start from: the home screen's spotlit skin, and the album window on or off. */
const prefs = ({ spot, alone = false }) => ({
  ...(spot ? { "wmp:_app:skin": spot } : {}),
  "wmp:_global:albumWindow": String(!alone),
})

/**
 * name → how to take it. `skin` opens /?skin=<id>, taps an empty corner to power it on and waits
 * `wait` seconds; otherwise the home screen is shown with `spot` in the spotlight. Skin shots show
 * the skin's main window alone (`alone`: album window off, side windows such as the playlist
 * hidden); "album-window" shows everything a first visit opens.
 */
const SHOTS = {
  home: { ...DESKTOP, spot: "half-life-2" },
  "half-life-2": { ...DESKTOP, skin: "half-life-2", alone: true, wait: 9 },
  "halo-2": { ...DESKTOP, skin: "halo-2", alone: true, wait: 9 },
  "world-of-warcraft": { ...DESKTOP, skin: "world-of-warcraft", alone: true, wait: 9 },
  "star-wars": { ...DESKTOP, skin: "star-wars", alone: true, wait: 9 },
  "alienware-invader": { ...DESKTOP, skin: "alienware-invader", alone: true, wait: 14 },
  "xbox-live": { ...DESKTOP, skin: "xbox-live", alone: true, wait: 9 },
  "wall-e": { ...DESKTOP, skin: "wall-e", alone: true, wait: 6 },
  robbie: { ...DESKTOP, skin: "robbie", alone: true, wait: 6 },
  "album-window": { ...DESKTOP, skin: "alienware-invader", wait: 14 },
  "phone-home": { ...PHONE, spot: "robbie" },
  "phone-skin": { ...PHONE, skin: "nvidia-reactor", wait: 9 },
}

const only = args.length ? args : Object.keys(SHOTS)
const chrome = await launchChrome()
try {
  for (const name of only) {
    const shot = SHOTS[name]
    if (!shot) throw new Error(`No shot named ${name}. Shots: ${Object.keys(SHOTS).join(", ")}`)
    const page = await chrome.newPage(shot)
    // A first visit sets the saved prefs; the real visit starts from them.
    await page.goto(`${base}/`)
    await page.waitFor(`document.readyState === "complete"`)
    await page.evaluate(`localStorage.clear(); Object.entries(${JSON.stringify(prefs(shot))}).forEach(([k, v]) => localStorage.setItem(k, v))`)
    if (shot.skin) {
      await page.goto(`${base}/?skin=${encodeURIComponent(shot.skin)}`)
      await page.waitFor(`!!document.querySelector('[data-window="main"]')`)
      await sleep(1500)
      await page.click(6, 6) // power on: the first click starts intros and sounds
      await sleep(shot.wait * 1000)
      if (shot.alone) await page.addStyle(`[data-window]:not([data-window="main"]) { display: none !important; }`)
    } else {
      await page.goto(`${base}/`)
      await page.waitFor(`document.querySelectorAll("img").length > 10`)
      await sleep(2500)
    }
    const png = await page.screenshot()
    const file = path.join(outDir, `${name}.webp`)
    const out = await sharp(png).webp({ quality: 88, effort: 6 }).toFile(file)
    console.log(`${name.padEnd(20)} ${out.width}×${out.height}  ${(out.size / 1024).toFixed(0)} KB  docs/images/${name}.webp`)
    await page.close()
  }
} finally {
  await chrome.close()
}
