"use client"

// The album window (not in the original: the playing album's art and info), drawn as one more of
// the LCD's pixel panels grown to window size: the title bar with its two boxes (eqbg.gif), the
// playlist panel's inner frame (playlistbg.gif) and the equalizer panel's bottom bar (eqbg.gif),
// its rows and columns stretched where the art repeats. The bar keeps its buttons: ◀◀ and ▶▶
// flip between the info page and the art, and the ✕ closes the window.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { SkinText } from "@/components/wmp/skin-text"
import type { StaticImage } from "@/components/wmp/types"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { img } from "./extras"
import { cutStyle } from "@/components/wmp/cut"

const I = assets.images

export const ALBUM = { w: 320, h: 300, minW: 200, minH: 160 }

/** The (sx, sy, sw, sh) part of a panel image drawn into a w x h box at (x, y), stretched to fit. */
function Crop({ src, sx, sy, sw, sh, x, y, w = sw, h = sh }: { src: StaticImage; sx: number; sy: number; sw: number; sh: number; x: number; y: number; w?: number; h?: number }) {
  return <div style={{ position: "absolute", left: x, top: y, ...cutStyle(src, [sx, sy, sw, sh], w, h), imageRendering: "pixelated", pointerEvents: "auto" }} />
}

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const eq = I["eqbg.gif"]
  const pl = I["playlistbg.gif"]
  const bar = H - 26
  const cx = Math.round((W - 27) / 2)
  const flip = () => setPage(page === "art" ? "info" : "art")
  const flipTip = page === "art" ? "Album Info" : "Album Art"

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* title bar: the two boxes, the strip between them stretched */}
      <Crop src={eq} sx={0} sy={0} sw={24} sh={12} x={0} y={0} />
      <Crop src={eq} sx={25} sy={0} sw={1} sh={12} x={24} y={0} w={W - 48} />
      <Crop src={eq} sx={81} sy={0} sw={24} sh={12} x={W - 24} y={0} />
      <SkinText x={24} y={1} w={W - 48} h={11} value="ALBUM" font="Verdana" sizePt={7} bold color="#456878" align="center" passThrough />

      {/* the inner frame */}
      <Crop src={pl} sx={0} sy={12} sw={4} sh={1} x={0} y={12} h={bar - 12} />
      <Crop src={pl} sx={4} sy={12} sw={1} sh={1} x={4} y={12} w={W - 8} />
      <Crop src={pl} sx={4} sy={102} sw={1} sh={1} x={4} y={bar - 1} w={W - 8} />
      <Crop src={pl} sx={101} sy={12} sw={4} sh={1} x={W - 4} y={12} h={bar - 12} />
      <div style={{ position: "absolute", left: 4, top: 13, zIndex: 1 }}>
        <AlbumInfoPanel
          w={W - 8}
          h={bar - 14}
          page={page}
          onPage={setPage}
          look={{
            background: "#A1CBFF",
            color: "#456878",
            accent: "#235A72",
            muted: "#789BAB",
            border: "#456878",
            font: "Tahoma",
            titleFont: "Verdana",
            sizePt: 8 * zoom,
          }}
        />
      </div>

      {/* the equalizer's bottom bar: ◀◀ box, the ✕ box in the middle, ▶▶ box */}
      <Crop src={eq} sx={0} sy={79} sw={25} sh={26} x={0} y={bar} />
      <Crop src={eq} sx={25} sy={79} sw={1} sh={26} x={25} y={bar} w={cx - 25} />
      <Crop src={eq} sx={39} sy={79} sw={27} sh={26} x={cx} y={bar} />
      <Crop src={eq} sx={66} sy={79} sw={1} sh={26} x={cx + 27} y={bar} w={W - 25 - cx - 27} />
      <Crop src={eq} sx={80} sy={79} sw={25} sh={26} x={W - 25} y={bar} />
      <ImageButton x={3} y={bar + 2} z={2} img={I["prevpres.gif"]} hover={img("prevpresho.gif")} down={img("prevpresdn.gif")} tooltip={flipTip} onClick={flip} />
      <ImageButton x={W - 23} y={bar + 2} z={2} img={I["nextpres.gif"]} hover={img("nextpresho.gif")} down={img("nextpresdn.gif")} tooltip={flipTip} onClick={flip} />
      <ImageButton x={cx + 7} y={bar + 16} z={2} img={I["reset.gif"]} hover={img("resetho.gif")} down={img("resetdn.gif")} tooltip="Close" onClick={onClose} />
      <ResizeGrip win={win} x={W - 6} y={H - 6} z={3} w={6} h={6} />
    </div>
  )
}
