"use client"

// The album window (not in the original: the playing album's art and info), as another of the
// left ear's monitors: left_ear11.gif cut into slices (the bezel's corners and edges, the control
// strip under the screen) and stretched to a bigger screen, the side the ear's hinge hides
// mirrored from the other. The strip keeps the ear's buttons and readouts: → closes the window,
// repeat is repeat, the visualisation / playlist button flips between the art and the info page,
// and the two readouts show the album and its artist.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { cutStyle } from "@/components/wmp/cut"

const I = assets.images
const EAR = I["left_ear11.gif"]
const LCD = "#CFE7F7"

export const ALBUM = { w: 320, h: 300, minW: 240, minH: 200 }

/** The monitor's bezel round its screen; the bottom is the control strip. */
const RIM = { top: 11, side: 10, bottom: 55 }

type CropProps = { sx: number; sy: number; sw: number; sh: number; x: number; y: number; w?: number; h?: number; flip?: boolean }

/** The (sx, sy, sw, sh) part of the open ear drawn into a w x h box at (x, y), stretched to fit. */
function Crop({ sx, sy, sw, sh, x, y, w = sw, h = sh, flip }: CropProps) {
  return <div style={{ position: "absolute", left: x, top: y, ...cutStyle(EAR, [sx, sy, sw, sh], w, h, { flip }), pointerEvents: "auto" }} />
}

export function AlbumView({ win, zoom, onClose }: { win: WindowApi; zoom: number; onClose: () => void }) {
  const player = usePlayer()
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const strip = H - RIM.bottom
  const album = player.current?.album ?? player.playlist?.album
  const artist = player.current?.artist ?? player.playlist?.artist
  const seekable = player.mediaOpen && player.duration > 0
  const art = page === "art"

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* bezel: corners at their size, edges stretched; the right side mirrors the left */}
      <Crop sx={8} sy={6} sw={10} sh={11} x={0} y={0} />
      <Crop sx={18} sy={6} sw={130} sh={11} x={RIM.side} y={0} w={W - 2 * RIM.side} />
      <Crop sx={8} sy={6} sw={10} sh={11} x={W - RIM.side} y={0} flip />
      <Crop sx={8} sy={17} sw={10} sh={143} x={0} y={RIM.top} h={strip - RIM.top} />
      <Crop sx={8} sy={17} sw={10} sh={143} x={W - RIM.side} y={RIM.top} h={strip - RIM.top} flip />

      {/* the control strip: buttons and the readouts' left ends, the readouts stretched, then
          (the hinge hides the real ones) their left ends and the corner mirrored; the seek
          track's printed thumb is painted over */}
      <Crop sx={8} sy={160} sw={91} sh={55} x={0} y={strip} />
      <Crop sx={140} sy={160} sw={1} sh={55} x={91} y={strip} w={W - 103} />
      <Crop sx={96} sy={160} sw={3} sh={55} x={W - 12} y={strip} flip />
      <Crop sx={8} sy={160} sw={9} sh={55} x={W - 9} y={strip} flip />
      <Crop sx={60} sy={163} sw={25} sh={9} x={14} y={strip + 3} />

      <div style={{ position: "absolute", left: RIM.side, top: RIM.top, zIndex: 1 }}>
        <AlbumInfoPanel
          w={W - 2 * RIM.side}
          h={strip - RIM.top}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#C0C0C0",
            accent: "#5479B8",
            muted: "#8A9BB0",
            border: "#3A4A66",
            font: "Tahoma",
            titleFont: "Verdana",
            sizePt: 8 * zoom,
          }}
        />
      </div>

      <WmpSlider
        x={RIM.side}
        y={strip + 3}
        z={2}
        w={W - 2 * RIM.side}
        h={8}
        borderSize={14}
        slide={false}
        tiled={false}
        thumb={I["seek_butt.gif"]}
        thumbHover={I["seek_butt_over.gif"]}
        max={player.duration}
        value={player.position}
        onCommit={(v) => player.seek(v)}
        enabled={seekable}
        step={10}
        tooltip="Seek"
      />
      <ImageButton
        x={9}
        y={strip + 16}
        z={2}
        img={I["close_left.gif"]}
        hover={I["close_left_over.gif"]}
        down={I["close_left_down.gif"]}
        tooltip="Close"
        onClick={onClose}
      />
      <ImageButton
        x={34}
        y={strip + 16}
        z={2}
        img={I["repeat.gif"]}
        hover={I["repeat_over.gif"]}
        down={I["repeat_down.gif"]}
        isDown={player.repeat}
        tooltip="Repeat OFF"
        downTooltip="Repeat ON"
        onClick={() => player.setRepeat(!player.repeat)}
      />
      <ImageButton
        x={60}
        y={strip + 16}
        z={2}
        img={I[art ? "playlist.gif" : "vis.gif"]}
        hover={I[art ? "playlist_over.gif" : "vis_over.gif"]}
        down={I[art ? "playlist_down.gif" : "vis_down.gif"]}
        tooltip={art ? "Album Info" : "Album Art"}
        onClick={() => setPage(art ? "info" : "art")}
      />
      <SkinText
        x={93}
        y={strip + 14}
        z={2}
        w={W - 116}
        h={10}
        value={album?.name ?? player.status}
        font="Verdana"
        sizePt={6}
        color={LCD}
        align="center"
        scrolling
        scrollDelay={85}
        scrollAmount={3}
        passThrough
      />
      <SkinText
        x={93}
        y={strip + 31}
        z={2}
        w={W - 116}
        h={10}
        value={[artist?.name, album?.year].filter(Boolean).join(" · ")}
        font="Verdana"
        sizePt={6}
        color={LCD}
        align="center"
        passThrough
      />
      <ResizeGrip win={win} x={W - 14} y={H - 14} z={3} w={14} h={14} />
    </div>
  )
}
