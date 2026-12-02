"use client"

// The album window (not in the original: the playing album's art and info): a chrome plate cut
// from the drawer (elvis_tray.jpg through its mask), its rounded end used for both ends (mirrored
// on the right) and its straight run stretched between them, so the window can be resized. The
// plate holds the drawer's gold-rimmed screen (video_screen.jpg drawn as a nine-slice border),
// the drawer's printed ✕ (on the mirrored end) closes it and the record-label button flips
// between the info page and the art.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { cutStyle } from "@/components/wmp/cut"

const I = assets.images
const TRAY = I["elvis_tray.jpg"]
const MASK = I["elvis_tray_mask.gif"]

export const ALBUM = { w: 320, h: 290, minW: 260, minH: 200 }

/** The drawer's rounded end: rows 13..98 and 100..185 at their size, row 99 stretched between. */
const CAP = { w: 91, top: 86, bottom: 86 }
/** The gold-rimmed screen's box on the plate. */
const SCREEN = { left: 34, top: 24, right: 34, bottom: 36 }

type CropProps = { sx: number; sy: number; sw: number; sh: number; x: number; y: number; w?: number; h?: number; flip?: boolean }

/** The (sx, sy, sw, sh) part of the drawer, cut to its mask, drawn into a w x h box at (x, y). */
function Crop({ sx, sy, sw, sh, x, y, w = sw, h = sh, flip }: CropProps) {
  return <div style={{ position: "absolute", left: x, top: y, ...cutStyle(TRAY, [sx, sy, sw, sh], w, h, { mask: MASK, flip }), pointerEvents: "auto" }} />
}

/** One end of the plate (the drawer's rounded end, mirrored for the right). */
function Cap({ x, h, flip }: { x: number; h: number; flip?: boolean }) {
  return (
    <>
      <Crop sx={0} sy={13} sw={CAP.w} sh={CAP.top} x={x} y={0} flip={flip} />
      <Crop sx={0} sy={99} sw={CAP.w} sh={1} x={x} y={CAP.top} h={h - CAP.top - CAP.bottom} flip={flip} />
      <Crop sx={0} sy={100} sw={CAP.w} sh={CAP.bottom} x={x} y={h - CAP.bottom} flip={flip} />
    </>
  )
}

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const run = W - 2 * CAP.w
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <Cap x={0} h={H} />
      {/* The left end's printed ✕ is painted over with the chrome just under it. */}
      <Crop sx={15} sy={99} sw={14} sh={13} x={15} y={71} />
      <Crop sx={CAP.w} sy={13} sw={1} sh={CAP.top} x={CAP.w} y={0} w={run} />
      <Crop sx={CAP.w} sy={99} sw={1} sh={1} x={CAP.w} y={CAP.top} w={run} h={H - CAP.top - CAP.bottom} />
      <Crop sx={CAP.w} sy={100} sw={1} sh={CAP.bottom} x={CAP.w} y={H - CAP.bottom} w={run} />
      <Cap x={W - CAP.w} h={H} flip />

      <div
        style={{
          position: "absolute",
          left: SCREEN.left,
          top: SCREEN.top,
          width: W - SCREEN.left - SCREEN.right,
          height: H - SCREEN.top - SCREEN.bottom,
          zIndex: 1,
          boxSizing: "border-box",
          borderStyle: "solid",
          borderWidth: 3,
          borderImage: `url(${I["video_screen.jpg"].src}) 3 stretch`,
          pointerEvents: "auto",
        }}
      >
        <AlbumInfoPanel
          w={W - SCREEN.left - SCREEN.right - 6}
          h={H - SCREEN.top - SCREEN.bottom - 6}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#FFFFFF",
            accent: "#D9C588",
            muted: "#BC9A38",
            border: "#5C4A1A",
            font: "Tahoma",
            titleFont: "Verdana",
            sizePt: 8 * zoom,
          }}
        />
      </div>

      {/* The record label (btnViz's art) flips the page; the mirrored end's ✕ closes, as the
          drawer's does: a transparent bitmap over the printed ✕, lit on hover. */}
      <ImageButton
        x={12}
        y={70}
        z={2}
        img={I["viz_btn.gif"]}
        hover={I["viz_btn_mo.gif"]}
        tooltip={page === "art" ? "Album Info" : "Album Art"}
        onClick={() => setPage(page === "art" ? "info" : "art")}
      />
      <ImageButton x={W - 29} y={71} z={2} img={I["transparent.bmp"]} hover={I["tray_closebttn.gif"]} tooltip="Close" onClick={onClose} />
      <ResizeGrip win={win} x={W - 50} y={H - 34} z={3} w={16} h={12} />
    </div>
  )
}
