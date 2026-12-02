"use client"

// Robbie's album window (docs/album-window.md). The skin has one view, so the window is built
// from its art: the right drawer's screen (screen.bmp) as a resizable bezel. Its top-left and
// bottom-left corners, the chrome rim stretched along the top and left, the right-hand column cut
// into its close slot, a plain stretch and its two lower slots, and the bottom bar with its long
// pill stretched and the short one kept. The screen's own close button sits in the top slot; the
// lower slots get the ◀ / ▶ buttons cut from the skin (screen_last / screen_next, never used by
// the original) to flip between the album info and the cover. The album's name and year run in
// the two pills like the track name and time do on the screen.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, useViewedAlbum, type AlbumInfoLook, type AlbumPage } from "@/components/wmp/album-info"
import { Cut } from "@/components/wmp/cut"
import { ImageButton } from "@/components/wmp/image-button"
import { WmpText } from "@/components/wmp/skin-text"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const S = I["screen.bmp"]

/** The bezel's insets: the screen's black runs from (4, 12) to (179, 156) of its 204×184. */
const LEFT = 4
const TOP = 12
const RIGHT = 25
const BOTTOM = 28
/** The right column's lower part (slots 2 and 3, the dimple, the corner), from y 112. */
const LOWER = 72
/** The bottom bar's right part: the long pill's end, the gap and the short pill (x 90-179). */
const BAR_END = 89

/** The window's size around a square panel of `panel` px (the panel keeps itself square). */
export const albumSize = (panel: number) => ({ w: panel + LEFT + RIGHT, h: panel + TOP + BOTTOM })
/** The smallest panel the window resizes to. */
export const ALBUM_MIN = albumSize(200)

/** The playlist's colours: blue-grey on black, orange for what's playing. */
const LOOK: AlbumInfoLook = {
  background: "#000000",
  color: "#A9AEBF",
  accent: "#F69700",
  muted: "#7C8296",
  border: "#3a3d48",
  font: "Arial",
}
const ARIAL_7 = { font: "Arial", sizePt: 7, color: "#FFFFFF", tooltip: "" } as const

/** `zoom` enlarges the panel's text on phones, where this wide skin is shown small. */
export function AlbumView({ win, zoom = 1, onClose }: { win: WindowApi; zoom?: number; onClose: () => void }) {
  const player = usePlayer()
  const picked = useViewedAlbum()
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const album = picked?.album ?? player.current?.album ?? player.playlist?.album
  const barEnd = w - RIGHT - BAR_END
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* The screen's black */}
      <div
        style={{
          position: "absolute",
          left: LEFT,
          top: TOP,
          width: w - LEFT - RIGHT,
          height: h - TOP - BOTTOM,
          background: "#000000",
          pointerEvents: "auto",
        }}
      />

      {/* Top: corner, rim (stretched), the rounded top-right corner down through the close slot */}
      <Cut img={S} s={[0, 0, LEFT, TOP]} x={0} y={0} />
      <Cut img={S} s={[20, 0, 120, TOP]} x={LEFT} y={0} w={w - LEFT - RIGHT} h={TOP} />
      <Cut img={S} s={[179, 0, RIGHT, 96]} x={w - RIGHT} y={0} />
      {/* Sides: the left rim and the plain chrome between the slots, stretched */}
      <Cut img={S} s={[0, TOP, LEFT, 144]} x={0} y={TOP} w={LEFT} h={h - TOP - BOTTOM} />
      <Cut img={S} s={[179, 96, RIGHT, 16]} x={w - RIGHT} y={96} w={RIGHT} h={h - LOWER - 96} />
      <Cut img={S} s={[179, 184 - LOWER, RIGHT, LOWER]} x={w - RIGHT} y={h - LOWER} />
      {/* Bottom bar: the long pill's start, its body (stretched), its end and the short pill */}
      <Cut img={S} s={[0, 156, 60, BOTTOM]} x={0} y={h - BOTTOM} />
      <Cut img={S} s={[60, 156, 30, BOTTOM]} x={60} y={h - BOTTOM} w={barEnd - 60} h={BOTTOM} />
      <Cut img={S} s={[90, 156, BAR_END, BOTTOM]} x={barEnd} y={h - BOTTOM} />

      {/* Where media_name and time sit on the screen (8,161 and 130,161) */}
      <WmpText x={8} y={h - 23} w={barEnd + 2 - 8} h={12} value={album?.name ?? ""} {...ARIAL_7} />
      <WmpText x={barEnd + 40} y={h - 23} w={46} h={12} value={album?.year ?? ""} align="center" {...ARIAL_7} />

      {/* close_screen's slot (179,70), and the two below it (179,117 / 179,138) */}
      <ImageButton
        x={w - RIGHT}
        y={70}
        z={2}
        img={I["screen_close.gif"]}
        hover={I["screen_close_over.gif"]}
        down={I["screen_close_over.gif"]}
        tooltip="Close"
        onClick={onClose}
      />
      {/* The ◀ / ▶ art was drawn on an older, darker bezel: only its round button is kept, set
          into the slot ring underneath. */}
      <div style={{ position: "absolute", left: w - RIGHT + 1, top: h - LOWER + 4, width: 19, height: 20, zIndex: 2, clipPath: "circle(9px)" }}>
        <ImageButton
          img={I["screen_last.gif"]}
          hover={I["screen_last_over.gif"]}
          down={I["screen_last_over.gif"]}
          isDown={page === "info"}
          tooltip="Album Info"
          onClick={() => setPage("info")}
        />
      </div>
      <div style={{ position: "absolute", left: w - RIGHT + 1, top: h - LOWER + 25, width: 19, height: 21, zIndex: 2, clipPath: "circle(9px)" }}>
        <ImageButton
          img={I["screen_next.gif"]}
          hover={I["screen_next_over.gif"]}
          down={I["screen_next_over.gif"]}
          isDown={page === "art"}
          tooltip="Album Art"
          onClick={() => setPage("art")}
        />
      </div>

      <div style={{ position: "absolute", left: LEFT, top: TOP }}>
        <AlbumInfoPanel w={w - LEFT - RIGHT} h={h - TOP - BOTTOM} page={page} onPage={setPage} look={{ ...LOOK, sizePt: 8 * zoom }} />
      </div>
      {/* The dimple in the bezel's bottom-right corner */}
      <ResizeGrip win={win} x={w - 22} y={h - 22} w={18} h={18} />
    </div>
  )
}
