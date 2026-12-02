"use client"

// The album window (not in the original: the playing album's art and info), in the hanging
// panels' brushed-aluminium frame: video_back.bmp's rim drawn as a nine-slice border round the
// screen (the skin itself stretches that panel art to 139 px for the playlist), so the window can
// be resized. The bar's own ✕ closes it and its red "i" flips between the info page and the art.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

/** video_back.bmp's rim round its 273x251 screen at (35, 14). */
const RIM = { top: 14, right: 34, bottom: 13, left: 35 }

export const ALBUM = { w: 342, h: 232, minW: 300, minH: 200 }

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const flipTip = page === "art" ? "Album Info" : "Album Art"
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxSizing: "border-box",
          borderStyle: "solid",
          borderWidth: `${RIM.top}px ${RIM.right}px ${RIM.bottom}px ${RIM.left}px`,
          borderImage: `url(${I["video_back.bmp"].src}) ${RIM.top} ${RIM.right} ${RIM.bottom} ${RIM.left} stretch`,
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
            color: "#89A4FF",
            accent: "#89E116",
            muted: "#7DAAD0",
            border: "#2684c6",
            font: "Tahoma",
            sizePt: 8 * zoom,
          }}
        />
      </div>

      {/* On the right-hand rail: the bar's ✕ (mainview buttongroup #BD7CFF, at 98,34 in its
          sheets) and the red "i" from beside it. */}
      <ButtonGroup
        x={w - 31 - 98}
        y={16 - 34}
        z={2}
        img={I["background.bmp"]}
        hover={I["hover.bmp"]}
        down={I["btns_down.bmp"]}
        map={M["map.bmp"]}
        elements={[{ color: "bd7cff", tooltip: "Close", onClick: onClose }]}
      />
      <ImageButton
        x={w - 28}
        y={38}
        z={2}
        img={I["m_info_no.png"]}
        hover={I["m_info_hov.png"]}
        down={I["m_info_do.png"]}
        tooltip={flipTip}
        onClick={() => setPage(page === "art" ? "info" : "art")}
      />
      <ResizeGrip win={win} x={w - 16} y={h - 16} z={3} w={16} h={16} />
    </div>
  )
}
