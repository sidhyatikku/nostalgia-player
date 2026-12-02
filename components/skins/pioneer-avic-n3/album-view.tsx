"use client"

// The album window (not in the original: the playing album's info and cover), a second, smaller
// touchscreen. The skin has one window, so its frame is cut from the touchscreen bezel
// (touchscreen.png): the top with its Pioneer logo, the sides, and the bottom lip and rim without
// the logo strip between them. The screen shows the unit's chosen wallpaper (bgImage) under the
// album details, with the touchscreen menus' DISP (flips between info and cover) and ESC (close)
// in their bottom-right corner.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { usePref } from "@/components/wmp/prefs"
import { assets, type ImageName } from "./assets.gen"
import { Btn } from "./extras"
import { Cut } from "@/components/wmp/cut"

const ID = assets.id
const I = assets.images
const TS = I["touchscreen.png"]

/** The bezel: 30 px sides, the 53-px top, the bottom lip (19) and rim (40). */
const SIDE = 30
const TOP = 53
const BOTTOM = 59
/** The row of touchscreen buttons along the screen's bottom. */
const BUTTON_ROW = 30
/** The Pioneer logo in the bezel's top (x 198-275). */
const LOGO = { x: 198, w: 78 }

export const ALBUM_W = 280
/** Tall enough that the album details above the button row are square (220 x 220). */
export const ALBUM_H = TOP + (ALBUM_W - 2 * SIDE) + BUTTON_ROW + BOTTOM

export function AlbumView({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  // The wallpaper the setup menu picked (background0-5.png, "1" by default, as the script reads it).
  const [bg] = usePref(ID, "bgImage", "1")
  const wallpaper = I[`background${/^[0-5]$/.test(bg) ? bg : "1"}.png` as ImageName]
  const w = ALBUM_W
  const h = ALBUM_H
  const sw = w - 2 * SIDE
  const sh = h - TOP - BOTTOM
  // The wallpaper's columns that fill the screen at its height, unstretched.
  const wallW = Math.round((sw * wallpaper.h) / sh)
  const logoX = Math.round((w - LOGO.w) / 2)
  const other = page === "art" ? "Album Info" : "Album Art"
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* The screen: the middle of the wallpaper, scaled to the screen's height, then the album
          details over it. */}
      <Cut img={wallpaper} s={[Math.round((wallpaper.w - wallW) / 2), 0, wallW, wallpaper.h]} x={SIDE} y={TOP} w={sw} h={sh} />
      <div style={{ position: "absolute", left: SIDE, top: TOP, width: sw, height: sh - BUTTON_ROW, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={sw}
          h={sh - BUTTON_ROW}
          page={page}
          onPage={setPage}
          look={{
            // The wallpaper's night blue (#101038) as a veil, the labels' white, the preset
            // box's teal (presets_label_back.gif #2898a0).
            background: "rgba(16, 16, 56, 0.78)",
            color: "#ffffff",
            accent: "#2898a0",
            border: "#2898a0",
            font: "Arial Narrow",
            sizePt: 9,
          }}
        />
      </div>
      <Btn
        x={w - SIDE - 117}
        y={h - BOTTOM - 26}
        img="disp_b.gif"
        down="disp_b_down.gif"
        map="button_p_map.gif"
        tip={`Show ${other}`}
        onClick={() => setPage(page === "art" ? "info" : "art")}
      />
      <Btn x={w - SIDE - 60} y={h - BOTTOM - 26} img="esc.gif" down="esc_down.gif" map="button_p_map.gif" tip="Close" onClick={onClose} />

      {/* The bezel: corners as drawn, plain columns / rows stretched between them. */}
      <Cut img={TS} s={[0, 0, SIDE, TOP]} x={0} y={0} />
      <Cut img={TS} s={[100, 0, 1, TOP]} x={SIDE} y={0} w={logoX - SIDE} />
      <Cut img={TS} s={[LOGO.x, 0, LOGO.w, TOP]} x={logoX} y={0} />
      <Cut img={TS} s={[300, 0, 1, TOP]} x={logoX + LOGO.w} y={0} w={w - SIDE - logoX - LOGO.w} />
      <Cut img={TS} s={[TS.w - SIDE, 0, SIDE, TOP]} x={w - SIDE} y={0} />
      <Cut img={TS} s={[0, 150, SIDE, 1]} x={0} y={TOP} h={sh} />
      <Cut img={TS} s={[TS.w - SIDE, 150, SIDE, 1]} x={w - SIDE} y={TOP} h={sh} />
      {/* Bottom: the lip under the screen (rows 251-269) and the rim with its shadow (310-348). */}
      <Cut img={TS} s={[0, 251, SIDE, 19]} x={0} y={h - BOTTOM} />
      <Cut img={TS} s={[150, 251, 1, 19]} x={SIDE} y={h - BOTTOM} w={sw} />
      <Cut img={TS} s={[TS.w - SIDE, 251, SIDE, 19]} x={w - SIDE} y={h - BOTTOM} />
      <Cut img={TS} s={[0, 310, SIDE, 39]} x={0} y={h - 40} />
      <Cut img={TS} s={[150, 310, 1, 39]} x={SIDE} y={h - 40} w={sw} />
      <Cut img={TS} s={[TS.w - SIDE, 310, SIDE, 39]} x={w - SIDE} y={h - 40} />
    </div>
  )
}
