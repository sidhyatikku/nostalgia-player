"use client"

// The album window (not in the original: the playing album's art and info), in the video
// drawer's steel-rimmed screen: background_vis.bmp drawn as a nine-slice border (so the window can
// be resized), its bottom bezel carrying the album name in the skin's green, like the drawer's
// title, and the porthole's own buttons: Return to Full Mode's arrow flips between the info page
// and the art, and Exit closes the window.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { WmpText } from "@/components/wmp/skin-text"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const GREEN = "#00FF00"

/** background_vis.bmp's rim round its black screen; the bottom slice keeps the title bezel. */
const RIM = { top: 14, right: 19, bottom: 30, left: 19 }

export const ALBUM = { w: 320, h: 280, minW: 280, minH: 220 }

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const player = usePlayer()
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const album = player.current?.album ?? player.playlist?.album
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxSizing: "border-box",
          borderStyle: "solid",
          borderWidth: `${RIM.top}px ${RIM.right}px ${RIM.bottom}px ${RIM.left}px`,
          borderImage: `url(${I["background_vis.bmp"].src}) ${RIM.top} ${RIM.right} ${RIM.bottom} ${RIM.left} fill stretch`,
          pointerEvents: "auto",
        }}
      />
      <div style={{ position: "absolute", left: RIM.left, top: RIM.top, zIndex: 1 }}>
        <AlbumInfoPanel
          w={w - RIM.left - RIM.right}
          h={h - RIM.top - RIM.bottom}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: GREEN,
            accent: "#FFFFFF",
            muted: "#00B000",
            border: "#3E3E3E",
            font: "Tahoma",
            sizePt: 8 * zoom,
          }}
        />
      </div>

      <WmpText x={21} y={h - 26} z={2} w={w - 21 - 66} value={album?.name ?? ""} sizePt={7} color={GREEN} align="center" />
      <ButtonGroup
        x={w - 62}
        y={h - 27}
        z={2}
        img={I["togglebutton_up.bmp"]}
        down={I["togglebutton_down.bmp"]}
        map={M["togglebutton_map.bmp"]}
        elements={[{ color: "00ff00", tooltip: page === "art" ? "Album Info" : "Album Art", onClick: () => setPage(page === "art" ? "info" : "art") }]}
      />
      <ButtonGroup
        x={w - 37}
        y={h - 24}
        z={2}
        img={I["exit_up.bmp"]}
        down={I["exit_down.bmp"]}
        map={M["exit_map.bmp"]}
        elements={[{ color: "00ff00", tooltip: "Close", onClick: onClose }]}
      />
      <ResizeGrip win={win} x={w - 16} y={h - 8} z={3} w={16} h={8} />
    </div>
  )
}
