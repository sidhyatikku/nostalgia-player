"use client"

// The album window (not in the original: the playing album's info and cover), in the frame of
// the skin's video window (tdk.wms <VIEW id="module_video">, which this port leaves out because
// music plays as audio): eight slices around a screen, the "TDK" top bar with its ⊠, the resize
// grip bottom right and the drawer tab under the bottom bar. The drawer's ▼ button flips between
// the info page (first) and the zoomed cover; its "VIDEO CONTROLS" label is relettered to say so.
// The screen takes the information module's beige page and colours.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import type { WindowApi } from "@/components/wmp/window"
import { I } from "./art"
import { assets } from "./assets.gen"

/**
 * module_video's minimum (336x353) less the 39 px under the drawer tab, which only the open
 * drawer used: the top slices (265) and bottom bar (48) meet at that height.
 */
export const ALBUM_MIN = { w: 336, h: 313 }
const GRIP_CURSOR = `url(${assets.cursors["resize.cur"]}), nwse-resize`

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const { w, h } = win
  const [page, setPage] = useState<AlbumPage>("info")
  const art = page === "art"
  // Positions from module_video, with view.height = h + 39.
  const right = w - 319
  const bottom = h - 48
  const drawer = { x: w - 316, y: h - 57 }
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* vidcontrols (zIndex 0): the drawer tab peeking out under the bottom bar. */}
      <Layer x={drawer.x} y={drawer.y} z={0} img={I["video_controlslider_bg.png"]} shaped>
        <ImageButton
          x={140}
          y={37}
          hover={I["video_drawer_hover.gif"]}
          down={I["video_drawer_down.gif"]}
          hoverDown={I["video_drawer_hoverdown.gif"]}
          w={14}
          h={14}
          isDown={art}
          tooltip="Show Album Art"
          downTooltip="Show Album Info"
          onClick={() => setPage(art ? "info" : "art")}
        />
      </Layer>

      <Layer z={1} img={I["video_topleft.png"]} shaped />
      <Layer x={17} z={1} w={Math.max(0, right - 17)} h={265} img={I["video_topstretch.png"]} tiled />
      <Layer x={right} z={1} img={I["video_topright.png"]} shaped>
        <ImageButton x={279} z={2} w={20} h={26} hover={I["video_close_hover.gif"]} down={I["video_close_down.gif"]} tooltip="Close" onClick={onClose} />
      </Layer>
      <Layer y={265} z={1} w={17} h={Math.max(0, bottom - 265)} img={I["video_leftstretch.png"]} tiled />
      <Layer x={w - 320} y={265} z={1} w={319} h={Math.max(0, bottom - 265)} img={I["video_rightstretch.png"]} tiled />
      <Layer y={bottom} z={1} img={I["video_bottomleft.png"]} shaped />
      <Layer x={17} y={bottom} z={1} w={Math.max(0, right - 17)} h={48} img={I["video_bottomstretch.png"]} tiled />
      <Layer x={right} y={bottom} z={1} img={I["video_bottomright.png"]} shaped>
        {/* The bar's "VIDEO CONTROLS" (122-186 x 12-17) painted over with the bar's own colours
            (sampled either side of it) and relettered for the drawer button below. */}
        <div style={{ position: "absolute", left: 119, top: 10, width: 71, height: 11, background: "linear-gradient(to right, #7d7971, #78736c)" }} />
        <SkinText x={119} y={10} w={71} h={11} value={art ? "ALBUM INFO" : "ALBUM ART"} font="Tahoma" sizePt={6} bold color="#43403d" align="center" passThrough />
      </Layer>

      {/* videoRgn: top 25, left 8, view.width - 16 x view.height - 108. */}
      <div style={{ position: "absolute", left: 8, top: 25, width: w - 16, height: h - 69, zIndex: 4, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={w - 16}
          h={h - 69}
          page={page}
          onPage={setPage}
          look={{
            // The information module's page: beige, black text, #54534E titles, #000066 links.
            background: "#d2d0c4",
            color: "#000000",
            accent: "#000066",
            muted: "#54534E",
            border: "#9e9b92",
            font: "Tahoma",
            titleFont: "Trebuchet MS",
            sizePt: 8,
          }}
        />
      </div>

      {/* bottomleft_resize: the striped grip at the bottom bar's right end, with resize.cur. */}
      <div
        title="Resize Screen"
        tabIndex={0}
        className="wmp-focus"
        onPointerDown={win.startResize}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
          else if (e.key === "ArrowRight") win.resizeBy(20, 0)
          else if (e.key === "ArrowUp") win.resizeBy(0, -20)
          else if (e.key === "ArrowDown") win.resizeBy(0, 20)
          else return
          e.preventDefault()
        }}
        style={{
          position: "absolute",
          left: right + 301,
          top: bottom,
          width: 17,
          height: 48,
          zIndex: 8,
          cursor: GRIP_CURSOR,
          pointerEvents: "auto",
          touchAction: "none",
        }}
      />
    </div>
  )
}
