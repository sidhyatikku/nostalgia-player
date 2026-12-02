"use client"

// The album window (not in the original: the playing album's art and info), built as a second
// Utomjording screen: the main screen's bevelled rim, sliced from the four frame bitmaps
// (BaseTop / BaseLeft / BaseRight / BaseBottom) and stretched along its edges, set in a plate of
// the side panel's silver (BaseRight) with its dark edge. The title bar carries two of the
// brow's pebbles (minfullclose.bmp, with their hover / pressed art): ▲ ("full") flips between
// the info page and the zoomed cover, ✕ closes. The screen inside uses the LCD's colours.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumInfoLook, type AlbumPage } from "@/components/wmp/album-info"
import { Cut, cutStyle, type CutRect } from "@/components/wmp/cut"
import { SkinText } from "@/components/wmp/skin-text"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { SCREEN } from "./screens"

const I = assets.images

export const ALBUM = { w: 310, h: 320, minW: 200, minH: 210 }

/** Title bar height, plate margin, rim width (the main screen's bevel). */
const BAR = 16
const PLATE = 6
const RIM = 5

// Source rectangles in the frame bitmaps (main-window coordinates in comments).
const SIDE_PANEL: CutRect = [6, 61, 18, 1] // BaseRight: the side keys' silver, 333..350 × 165
const PANEL_EDGE: CutRect = [25, 61, 1, 1] // BaseRight: its dark edge, 352 × 165
const WHITE: CutRect = [5, 61, 1, 1] // BaseRight: the highlight right of the rim, 332 × 165
const RIM_TL: CutRect = [122, 99, RIM, RIM] // BaseTop
const RIM_T: CutRect = [127, 99, 200, RIM] // BaseTop, the whole top edge
const RIM_TR: CutRect = [327, 99, RIM, RIM] // BaseTop
const RIM_L: CutRect = [122, 0, RIM, 148] // BaseLeft, the whole left edge (shaded towards the top)
const RIM_R: CutRect = [0, 0, RIM, 148] // BaseRight
const RIM_BL: CutRect = [122, 148, RIM, RIM] // BaseLeft
const RIM_B: CutRect = [0, 0, 200, RIM] // BaseBottom
const RIM_BR: CutRect = [0, 148, RIM, RIM] // BaseRight

/** A pebble of the brow's ▼ ▲ ✕ strip: one rectangle of minfullclose.bmp (normal / hover / pressed), cut round. */
function Pebble({
  x,
  y,
  s,
  circle,
  tooltip,
  onClick,
}: {
  x: number
  y: number
  s: CutRect
  circle: string
  tooltip: string
  onClick: () => void
}) {
  const [hover, setHover] = useState(false)
  const [down, setDown] = useState(false)
  const img = down ? I["minfullclosedn.bmp"] : hover ? I["minfullclosero.bmp"] : I["minfullclose.bmp"]
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={tooltip}
      title={tooltip}
      className="wmp-focus"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => {
        setHover(false)
        setDown(false)
      }}
      onPointerDown={(e) => {
        e.stopPropagation()
        if (e.button === 0) setDown(true)
      }}
      onPointerUp={() => {
        if (down) onClick()
        setDown(false)
      }}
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
        zIndex: 3,
        ...cutStyle(img, s),
        clipPath: `circle(${circle})`,
        cursor: "pointer",
        pointerEvents: "auto",
      }}
    />
  )
}

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const top = I["basetop.bmp"]
  const left = I["baseleft.bmp"]
  const right = I["baseright.bmp"]
  const bottom = I["basebottom.bmp"]

  // The rim's box, and the screen inside it.
  const rx = PLATE
  const ry = BAR
  const rw = W - 2 * PLATE
  const rh = H - BAR - PLATE
  const look: AlbumInfoLook = {
    background: SCREEN.background,
    color: SCREEN.title,
    accent: SCREEN.link,
    muted: SCREEN.playlistText,
    border: "#8B9597",
    font: "Tahoma",
    titleFont: "Tahoma",
    sizePt: 7 * zoom,
  }

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* The plate: the side panel's silver, framed by its dark edge. */}
      <Cut img={right} s={SIDE_PANEL} x={0} y={0} w={W} h={H} />
      <Cut img={right} s={PANEL_EDGE} x={0} y={0} w={W} h={1} />
      <Cut img={right} s={PANEL_EDGE} x={0} y={H - 1} w={W} h={1} />
      <Cut img={right} s={PANEL_EDGE} x={0} y={0} w={1} h={H} />
      <Cut img={right} s={PANEL_EDGE} x={W - 1} y={0} w={1} h={H} />

      {/* Title bar: the time display's Tahoma 7 bold black, and two of the brow's pebbles. */}
      <SkinText x={8} y={3} value="Album" sizePt={7} bold color="#000000" />
      <Pebble
        x={W - 30}
        y={2}
        s={[16, 3, 11, 11]}
        circle="5.5px at 5.5px 5.5px"
        tooltip={page === "art" ? "Album Info" : "Album Art"}
        onClick={() => setPage(page === "art" ? "info" : "art")}
      />
      <Pebble x={W - 17} y={3} s={[30, 10, 11, 10]} circle="5px at 6px 5px" tooltip="Close" onClick={onClose} />

      {/* The main screen's rim, its edges stretched, and the white line right of and under it. */}
      <Cut img={top} s={RIM_TL} x={rx} y={ry} />
      <Cut img={top} s={RIM_T} x={rx + RIM} y={ry} w={rw - 2 * RIM} h={RIM} />
      <Cut img={top} s={RIM_TR} x={rx + rw - RIM} y={ry} />
      <Cut img={left} s={RIM_L} x={rx} y={ry + RIM} w={RIM} h={rh - 2 * RIM} />
      <Cut img={right} s={RIM_R} x={rx + rw - RIM} y={ry + RIM} w={RIM} h={rh - 2 * RIM} />
      <Cut img={left} s={RIM_BL} x={rx} y={ry + rh - RIM} />
      <Cut img={bottom} s={RIM_B} x={rx + RIM} y={ry + rh - RIM} w={rw - 2 * RIM} h={RIM} />
      <Cut img={right} s={RIM_BR} x={rx + rw - RIM} y={ry + rh - RIM} />
      <Cut img={right} s={WHITE} x={rx + rw} y={ry} w={1} h={rh + 1} />
      <Cut img={right} s={WHITE} x={rx} y={ry + rh} w={rw} h={1} />

      <div style={{ position: "absolute", left: rx + RIM, top: ry + RIM, zIndex: 1 }}>
        <AlbumInfoPanel w={rw - 2 * RIM} h={rh - 2 * RIM} page={page} onPage={setPage} look={look} />
      </div>

      <ResizeGrip win={win} x={W - PLATE} y={H - PLATE} z={3} w={PLATE} h={PLATE} />
    </div>
  )
}
