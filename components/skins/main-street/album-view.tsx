"use client"

// The album window (not in the original: the playing album's info and cover), in Main Street's
// own chrome:
//
// - the frame is the splash screen's (nmsplash.bmp cut into slices): the orange-striped title
//   bar with its square close button at the top left (pressed art from nmsplashbutdown.bmp,
//   through the splash's own mapping image), and the 3-px bevel round a black screen;
// - under the title bar, the visualization selector's strip (nmvisbg.bmp, stretched) with its
//   ◀ ▶ buttons (vsbut*.bmp), which here flip between the info page and the cover, the page's
//   name in the field where the preset name goes.
//
// The slices stretch, so the window resizes (an invisible grip at the bottom right).

import { useState } from "react"
import { AlbumInfoPanel, type AlbumInfoLook, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Cut } from "@/components/wmp/cut"
import { WmpText } from "@/components/wmp/skin-text"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const SPLASH = I["nmsplash.bmp"]
const STRIP = I["nmvisbg.bmp"]

/** Title bar, selector strip and the panel's insets (left 7, top 54, right 7, bottom 7). */
const TITLE = 22
const STRIP_H = 28
const PANEL = { x: 7, y: TITLE + STRIP_H + 4, right: 7, bottom: 7 }

/** The panel stays square: h = w - 14 + 61. */
export const ALBUM = { w: 300, h: 347, minW: 220, minH: 267 }

// The playlist's colours, the title stripe's orange and the street sign's silver.
const LOOK: AlbumInfoLook = {
  background: "#000000",
  color: "#FFFFFF",
  accent: "#FFAA25",
  muted: "#ABABAB",
  border: "#626262",
  font: "Tahoma",
  sizePt: 8,
}

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => setPage((p) => (p === "info" ? "art" : "info"))
  const { w: W, h: H } = win
  const stripW = W - 6
  // nmvisbg.bmp: a 10-px left end, the field (one column stretched), the 37-px button end.
  const fieldEnd = 3 + stripW - 37
  const other = page === "info" ? "Album Art" : "Album Info"

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* Frame: nmsplash.bmp's title bar and bevel. */}
      <Cut img={SPLASH} s={[0, 0, 22, TITLE]} x={0} y={0} />
      <Cut img={SPLASH} s={[100, 0, 1, TITLE]} x={22} y={0} w={W - 27} h={TITLE} />
      <Cut img={SPLASH} s={[261, 0, 5, TITLE]} x={W - 5} y={0} />
      <Cut img={SPLASH} s={[0, 40, 3, 1]} x={0} y={TITLE} w={3} h={H - TITLE - 3} />
      <Cut img={SPLASH} s={[263, 40, 3, 1]} x={W - 3} y={TITLE} w={3} h={H - TITLE - 3} />
      <Cut img={SPLASH} s={[0, 132, 3, 3]} x={0} y={H - 3} />
      <Cut img={SPLASH} s={[100, 132, 1, 3]} x={3} y={H - 3} w={W - 6} h={3} />
      <Cut img={SPLASH} s={[263, 132, 3, 3]} x={W - 3} y={H - 3} />
      <div style={{ position: "absolute", left: 3, top: TITLE, width: W - 6, height: H - TITLE - 3, background: "#000", pointerEvents: "auto" }} />

      {/* The splash's close button, through the splash's own mapping image. */}
      <ButtonGroup
        z={2}
        img={I["nmsplashbutup.bmp"]}
        down={I["nmsplashbutdown.bmp"]}
        map={M["nmsplashbutmap.bmp"]}
        elements={[{ color: "ff0000", tooltip: "Close", onClick: onClose }]}
      />

      {/* The visualization selector's strip. */}
      <Cut img={STRIP} s={[0, 0, 10, STRIP_H]} x={3} y={TITLE} />
      <Cut img={STRIP} s={[10, 0, 1, STRIP_H]} x={13} y={TITLE} w={fieldEnd - 13} h={STRIP_H} />
      <Cut img={STRIP} s={[129, 0, 37, STRIP_H]} x={fieldEnd} y={TITLE} />
      <WmpText x={10} y={TITLE + 4} w={fieldEnd - 12} h={20} value={page === "info" ? "Album Info" : "Album Art"} color="#FFFFFF" />
      <ButtonGroup
        x={fieldEnd + 4}
        y={TITLE + 3}
        z={2}
        img={I["vsbutup.bmp"]}
        down={I["vsbutdown.bmp"]}
        map={M["vsbutmap.bmp"]}
        elements={[
          { color: "000000", tooltip: other, onClick: flip },
          { color: "ffffff", tooltip: other, onClick: flip },
        ]}
      />

      <div style={{ position: "absolute", left: PANEL.x, top: PANEL.y }}>
        <AlbumInfoPanel w={W - PANEL.x - PANEL.right} h={H - PANEL.y - PANEL.bottom} page={page} onPage={setPage} look={LOOK} />
      </div>

      <ResizeGrip win={win} x={W - 12} y={H - 12} w={12} h={12} />
    </div>
  )
}
