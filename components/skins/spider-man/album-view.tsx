"use client"

// The album window (not in the original: the playing album's art and info), in the playlist
// tray's leather and copper: pltray.gif cut into slices (its rounded right-hand corners, the
// leather bands and the bevelled inner panel) and stretched to window size, so the window can be
// resized. Its label reads ALBUM where the tray's reads PLAYLIST, and the base's own ✕ closes it.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ptToPx } from "@/components/wmp/geometry"
import { ImageButton } from "@/components/wmp/image-button"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { cutStyle } from "@/components/wmp/cut"

const I = assets.images
const TRAY = I["pltray.gif"]
const GOLD = "#DFC88D"

export const ALBUM = { w: 300, h: 280, minW: 200, minH: 160 }

/** The leather round the inner panel (pltray.gif's bevel lines included). */
const RIM = { top: 24, right: 22, bottom: 10, left: 15 }

/** The (sx, sy, sw, sh) part of the tray drawn into a w x h box at (x, y), stretched to fit. */
function Crop({ sx, sy, sw, sh, x, y, w = sw, h = sh }: { sx: number; sy: number; sw: number; sh: number; x: number; y: number; w?: number; h?: number }) {
  return <div style={{ position: "absolute", left: x, top: y, ...cutStyle(TRAY, [sx, sy, sw, sh], w, h), pointerEvents: "auto" }} />
}

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* The leather's light falls from the top left, so the edges are stretched whole (the
          PLAYLIST label left out) rather than one column repeated. */}
      <Crop sx={14} sy={0} sw={RIM.left} sh={RIM.top} x={0} y={0} />
      <Crop sx={29} sy={0} sw={131} sh={RIM.top} x={RIM.left} y={0} w={W - RIM.left - RIM.right} />
      <Crop sx={231} sy={0} sw={22} sh={RIM.top} x={W - RIM.right} y={0} />
      <Crop sx={14} sy={RIM.top} sw={RIM.left} sh={197} x={0} y={RIM.top} h={H - RIM.top - RIM.bottom} />
      <Crop sx={231} sy={RIM.top} sw={22} sh={166} x={W - RIM.right} y={RIM.top} h={H - RIM.top - 41} />
      <Crop sx={231} sy={190} sw={22} sh={41} x={W - RIM.right} y={H - 41} />
      <Crop sx={14} sy={221} sw={RIM.left} sh={RIM.bottom} x={0} y={H - RIM.bottom} />
      <Crop sx={29} sy={221} sw={202} sh={RIM.bottom} x={RIM.left} y={H - RIM.bottom} w={W - RIM.left - RIM.right} />

      <div
        aria-hidden
        style={{
          position: "absolute",
          right: 46,
          top: 7,
          color: GOLD,
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: ptToPx(7),
          fontWeight: 700,
          letterSpacing: 2,
          lineHeight: 1,
          pointerEvents: "none",
        }}
      >
        ALBUM
      </div>
      <ImageButton x={W - 40} y={4} z={2} img={I["close.gif"]} hover={I["closeh.gif"]} tooltip="Close" onClick={onClose} />

      <div style={{ position: "absolute", left: RIM.left, top: RIM.top, zIndex: 1 }}>
        <AlbumInfoPanel
          w={W - RIM.left - RIM.right}
          h={H - RIM.top - RIM.bottom}
          page={page}
          onPage={setPage}
          look={{
            background: "#2b1407",
            color: GOLD,
            accent: "#FFFFFF",
            muted: "#B0915A",
            border: "#7a4a22",
            font: "Tahoma",
            sizePt: 8 * zoom,
          }}
        />
      </div>
      <ResizeGrip win={win} x={W - 16} y={H - 16} z={3} w={16} h={16} />
    </div>
  )
}
