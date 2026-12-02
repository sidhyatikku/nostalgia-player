"use client"

// The album window (not in the original: the playing album's info and cover). The skin is one
// window, the gate, so the frame is made from it (backgroundimage.bmp): a band of the ring's
// stone (a 10x40 patch of its outer band, repeated along each side) round a black panel like the
// event horizon, with three of the gate's own buttons along its bottom, cut out with their
// mapping regions and lit by hoverimage / downimage as on the gate: the ◀ ▶ plates (Previous /
// Next Visualization) flip between the info page and the cover, the ✕ chevron closes.

import { useId, useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import type { HitMap } from "@/components/wmp/types"
import { assets } from "./assets.gen"

const I = assets.images
const GATE = I["backgroundimage.bmp"]
const MAP = assets.maps["mappingimage.bmp"]

/** The stone patch: the ring's outer band left of the glyph track. */
const STONE = { x: 57, y: 195, w: 10, h: 40 }
const BORDER = STONE.w
/** The bottom row of buttons: ◀ ▶ at 222-291 and the ✕ chevron at 303-359, y 358-395. */
const BUTTONS = { x: 222, y: 358, w: 138, h: 38 }
/** The strip under the album details that holds them. */
const STRIP = BUTTONS.h + 6

export const ALBUM_W = 300
/** Taller by the button strip, so the album details inside the band are square (278 x 278). */
export const ALBUM_H = ALBUM_W + STRIP

/**
 * The three buttons' mapping regions. Next Visualization's colour also covers nine stray pixels
 * by the Play chevron at the top of the gate; they are dropped here, as they'd float far above
 * the window.
 */
const BUTTON_MAP: HitMap = {
  w: MAP.w,
  h: MAP.h,
  regions: Object.fromEntries(
    (["ff0099", "ff99ff", "9900ff"] as const).map((c) => [
      c,
      (MAP.regions[c] ?? "")
        .split("M")
        .filter((seg) => seg && Number(seg.split(" ")[1].split("h")[0]) >= 300)
        .map((seg) => `M${seg}`)
        .join(""),
    ]),
  ),
}

export function AlbumView({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const id = `stone-${useId().replace(/[^\w-]/g, "")}`
  const w = ALBUM_W
  const h = ALBUM_H
  const flipTip = page === "art" ? "Show Album Info" : "Show Album Art"
  const flip = () => setPage(page === "art" ? "info" : "art")
  const panel = { x: BORDER, y: BORDER, w: w - 2 * BORDER, h: h - 2 * BORDER - STRIP }
  const patch = (
    <image href={GATE.src} x={-STONE.x} y={-STONE.y} width={GATE.w} height={GATE.h} style={{ imageRendering: "pixelated" }} />
  )
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 6, overflow: "hidden" }}>
      {/* The stone band, running along each side as the ring's band runs round the gate, and a
          black outline as round the gate. Kit gap: the kit's tiled Layer repeats whole images
          only, so SVG patterns repeat the patch (turned a quarter for the top and bottom). */}
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "auto" }} aria-hidden="true">
        <defs>
          <pattern id={`${id}-v`} width={STONE.w} height={STONE.h} patternUnits="userSpaceOnUse">
            {patch}
          </pattern>
          <pattern id={`${id}-h`} width={STONE.w} height={STONE.h} patternUnits="userSpaceOnUse" patternTransform="rotate(-90)">
            {patch}
          </pattern>
        </defs>
        <rect width={w} height={h} fill="#000000" />
        <rect width={w} height={BORDER} fill={`url(#${id}-h)`} />
        <rect y={h - BORDER} width={w} height={BORDER} fill={`url(#${id}-h)`} />
        <rect width={BORDER} height={h} fill={`url(#${id}-v)`} />
        <rect x={w - BORDER} width={BORDER} height={h} fill={`url(#${id}-v)`} />
        <rect x={0.5} y={0.5} width={w - 1} height={h - 1} rx={6} fill="none" stroke="#000000" />
      </svg>

      <div
        style={{
          position: "absolute",
          left: panel.x,
          top: panel.y,
          width: panel.w,
          height: panel.h,
          boxSizing: "border-box",
          border: "1px solid #000000",
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <AlbumInfoPanel
          w={panel.w - 2}
          h={panel.h - 2}
          page={page}
          onPage={setPage}
          look={{
            // The event horizon's black, the chevrons' pale highlights and lit orange, the
            // stone's greys.
            background: "#000000",
            color: "#e3d9d7",
            accent: "#ffae29",
            muted: "#ababa9",
            border: "#525252",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <ButtonGroup
        x={Math.round((w - BUTTONS.w) / 2) - BUTTONS.x}
        y={h - BORDER - STRIP + 2 - BUTTONS.y}
        img={GATE}
        hover={I["hoverimage.bmp"]}
        down={I["downimage.bmp"]}
        map={BUTTON_MAP}
        elements={[
          { color: "ff0099", tooltip: flipTip, onClick: flip },
          { color: "ff99ff", tooltip: flipTip, onClick: flip },
          { color: "9900ff", tooltip: "Close", onClick: onClose },
        ]}
      />
    </div>
  )
}
