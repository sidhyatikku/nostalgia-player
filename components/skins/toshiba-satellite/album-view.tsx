"use client"

// The album window (not in the original: the playing album's art and info), as a second Satellite
// screen: the LCD bezel cut from the photo (background.bmp) in slices round a black screen, the
// corners, the latch and the TOSHIBA / Satellite logos at their own size and the plain bezel
// between them stretched, so the window can be resized. Two of the palm rest's embossed icons sit
// in the bezel and light up from buttonshover.bmp: the "full mode" squares flip between the info
// page and the art, the × closes the window.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { cutStyle } from "@/components/wmp/cut"

const I = assets.images
const PHOTO = I["background.bmp"]

export const ALBUM = { w: 330, h: 280, minW: 240, minH: 160 }

/** The bezel's thickness round the screen. */
const BEZEL = { top: 27, right: 20, bottom: 29, left: 21 }

/** The (sx, sy, sw, sh) part of the photo drawn into a w x h box at (x, y), stretched to fit. */
function Crop({ sx, sy, sw, sh, x, y, w = sw, h = sh }: { sx: number; sy: number; sw: number; sh: number; x: number; y: number; w?: number; h?: number }) {
  return <div style={{ position: "absolute", left: x, top: y, ...cutStyle(PHOTO, [sx, sy, sw, sh], w, h), pointerEvents: "auto" }} />
}

/** A palm-rest icon (its hover art from buttonshover.bmp), moved into the bezel. */
function Icon({ x, y, sx, sy, w, h, tooltip, onClick }: { x: number; y: number; sx: number; sy: number; w: number; h: number; tooltip: string; onClick: () => void }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={tooltip}
      title={tooltip}
      className="wmp-focus"
      onPointerDown={(e) => e.stopPropagation()}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          onClick()
        }
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: 2,
        width: w,
        height: h,
        backgroundImage: `url(${(hover ? I["buttonshover.bmp"] : PHOTO).src})`,
        backgroundPosition: `${-sx}px ${-sy}px`,
        cursor: "pointer",
        pointerEvents: "auto",
      }}
    />
  )
}

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const latch = Math.round((W - 44) / 2)
  const bottom = H - BEZEL.bottom
  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* top: the corners with their rubber bumpers, the latch in the middle */}
      <Crop sx={57} sy={7} sw={49} sh={27} x={0} y={0} />
      <Crop sx={150} sy={7} sw={1} sh={27} x={49} y={0} w={latch - 49} />
      <Crop sx={205} sy={7} sw={44} sh={27} x={latch} y={0} />
      <Crop sx={300} sy={7} sw={1} sh={27} x={latch + 44} y={0} w={W - 50 - latch - 44} />
      <Crop sx={350} sy={7} sw={50} sh={27} x={W - 50} y={0} />
      {/* sides */}
      <Crop sx={57} sy={150} sw={21} sh={1} x={0} y={BEZEL.top} h={bottom - BEZEL.top} />
      <Crop sx={380} sy={150} sw={20} sh={1} x={W - 20} y={BEZEL.top} h={bottom - BEZEL.top} />
      {/* bottom: TOSHIBA, plain bezel, Satellite */}
      <Crop sx={57} sy={258} sw={70} sh={29} x={0} y={bottom} />
      <Crop sx={200} sy={258} sw={1} sh={29} x={70} y={bottom} w={W - 140} />
      <Crop sx={330} sy={258} sw={70} sh={29} x={W - 70} y={bottom} />

      <div style={{ position: "absolute", left: BEZEL.left, top: BEZEL.top, zIndex: 1 }}>
        <AlbumInfoPanel
          w={W - BEZEL.left - BEZEL.right}
          h={bottom - BEZEL.top}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#CCCCCC",
            accent: "#00AAFF",
            muted: "#8C8FA0",
            border: "#373A48",
            font: "Tahoma",
            sizePt: 8 * zoom,
          }}
        />
      </div>

      <Icon x={W - 70 - 62} y={bottom + 7} sx={276} sy={388} w={27} h={17} tooltip={page === "art" ? "Album Info" : "Album Art"} onClick={() => setPage(page === "art" ? "info" : "art")} />
      <Icon x={W - 70 - 30} y={bottom + 9} sx={275} sy={369} w={26} h={14} tooltip="Close" onClick={onClose} />
      <ResizeGrip win={win} x={W - 14} y={H - 14} z={3} w={14} h={14} />
    </div>
  )
}
