"use client"

// Headspace's album window: one of the drawers the ears pull out, as a window of its own. The
// drawer frame (the playlist drawer's left edge, top and bottom rails, the equalizer drawer's
// right edge) and the inner bevel on the dark-green face are stretched to the window's size, and
// the drawer's little X closes it. Clicking the cover flips between the album info and the cover;
// the window resizes from its bottom-right corner.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import type { SkinImage } from "@/components/wmp/types"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const GREEN = "#285F03"

export const ALBUM_SIZE = { w: 300, h: 270, minW: 220, minH: 180 }

/** A whole image stretched to x, y, w, h. Frame pieces drag the window. */
function Stretch({ img, x, y, w, h }: { img: SkinImage; x: number; y: number; w: number; h: number }) {
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        backgroundImage: `url(${img.src})`,
        backgroundSize: "100% 100%",
        pointerEvents: "auto",
      }}
    />
  )
}

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  // The face inside the frame, as sPlEar's 172x140 at 13,10.
  const fw = w - 13 - 16
  const fh = h - 20
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: 13, top: 10, width: fw, height: fh, background: GREEN, pointerEvents: "auto" }}>
        {/* drawers.tsx Bevel, stretched */}
        <Stretch img={I["drawer_bkgrnd_left.bmp"]} x={0} y={0} w={10} h={fh} />
        <Stretch img={I["drawer_bkgrnd_top.bmp"]} x={10} y={0} w={fw - 15} h={11} />
        <Stretch img={I["drawer_bkgrnd_bottom.bmp"]} x={10} y={fh - 3} w={fw - 15} h={3} />
        <Stretch img={I["drawer_bkgrnd_right.bmp"]} x={fw - 5} y={0} w={5} h={fh} />
      </div>
      <Stretch img={I["right_drawer_left.bmp"]} x={0} y={0} w={13} h={h} />
      <Stretch img={I["left_drawer_right.bmp"]} x={w - 16} y={0} w={16} h={h} />
      <Stretch img={I["right_drawer_top.bmp"]} x={13} y={0} w={fw} h={10} />
      <Stretch img={I["right_drawer_bottom.bmp"]} x={13} y={h - 10} w={fw} h={10} />

      <ImageButton
        x={w - 33}
        y={13}
        z={1}
        img={I["right_x_01_default.bmp"]}
        hover={I["right_x_02_rollover.bmp"]}
        disabledImg={I["right_x_04_disabled.bmp"]}
        tooltip="Close"
        onClick={onClose}
      />

      <div style={{ position: "absolute", left: 13 + 10, top: 10 + 17 }}>
        {/* The playlist's look: white on the drawer's green, lime for what's playing. */}
        <AlbumInfoPanel
          w={fw - 15}
          h={fh - 20}
          page={page}
          onPage={setPage}
          look={{
            background: GREEN,
            color: "#FFFFFF",
            accent: "#A4EB0C",
            muted: "#77CE07",
            border: "#4E8A0B",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
      <ResizeGrip win={win} x={w - 16} y={h - 16} w={16} h={16} />
    </div>
  )
}
