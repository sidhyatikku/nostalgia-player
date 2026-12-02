"use client"

// The baseball template's playlist and EQ windows (plView, 430x460 resizable; eqView, 349x215).
// plView reuses the video window's frame (vid_* slices); its bottom 134 px are the slot the
// video settings drawer slides out of, so they stay transparent here. The album window (not in
// the original: the playing album's info and art) wears the same frame.

import { useState, type ReactNode } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { useSaveViewSize } from "@/components/wmp/tsf"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import type { BallparkConfig } from "./ballpark"

/**
 * plView's frame: the vid_* slices, the × top-right and the corner resize grip. The stretch
 * tiles grow with the view from its 430x460 design size (and shrink to nothing at 361x391).
 */
function VidFrame({
  cfg,
  win,
  closeTip,
  onClose,
  children,
}: {
  cfg: BallparkConfig
  win: WindowApi
  closeTip: string
  onClose: () => void
  children: ReactNode
}) {
  const I = cfg.images
  const { w, h } = win
  // horizontalAlignment / verticalAlignment="stretch": the tiles grow with the view (min 430x460).
  const stretchW = 69 + (w - 430)
  const stretchH = 69 + (h - 460)

  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["vid_left.png"]} shaped />
      <Layer x={w - 182} z={5} img={I["vid_right.png"]} shaped />
      <Layer x={w - 42} y={41} z={5} img={I["vid_right_2.png"]} shaped />
      <Layer x={41} z={5} img={I["vid_top_1.png"]} shaped />
      <Layer x={180} z={4} w={stretchW} h={41} img={I["vid_top_tile.png"]} tiled />
      <Layer x={180} y={h - 175} z={4} w={stretchW} h={41} img={I["vid_bot_s.png"]} tiled />
      <Layer y={129} z={4} w={41} h={stretchH} img={I["vid_left_s.png"]} tiled />
      <Layer x={w - 42} y={129} z={4} w={41} h={stretchH} img={I["vid_right_s.png"]} tiled />
      <Layer y={h - 262} z={5} img={I["vid_bot_left.png"]} shaped />
      <Layer x={41} y={h - 175} z={5} img={I["vid_bot_1.png"]} shaped />
      <Layer x={w - 181} y={h - 175} z={5} img={I["vid_bot_2.png"]} shaped />
      <Layer x={w - 42} y={h - 262} z={8} img={I["vid_bot_right.png"]} shaped />

      <ImageButton
        x={w - 25}
        y={4}
        z={9}
        img={I["vid_close.png"]}
        hover={I["vid_close_ho.png"]}
        down={I["vid_close_dn.png"]}
        tooltip={closeTip}
        onClick={onClose}
      />

      {children}

      <ResizeGrip win={win} x={w - 42} y={h - 175} z={10} img={I["resizer.png"]} />
    </div>
  )
}

export function PlaylistView({ cfg, win, onClose }: { cfg: BallparkConfig; win: WindowApi; onClose: () => void }) {
  const { w, h } = win
  // onClosePL(): saves PlaylistWidth / PlaylistHeight (saved on every resize here).
  useSaveViewSize(cfg.id, "PlaylistWidth", "PlaylistHeight", win)

  return (
    <VidFrame cfg={cfg} win={win} closeTip="Close Playlist" onClose={onClose}>
      {/* plcenterBox + plFrame */}
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 41,
          width: w - 82,
          height: h - 216,
          zIndex: 6,
          background: "#000000",
          pointerEvents: "auto",
        }}
      >
        <PlaylistControl
          w={w - 82}
          h={h - 216}
          columns={["title", "artist", "album", "length"]}
          look={{
            background: cfg.playlistBackground,
            color: "#D3DBEB",
            playingColor: "#ffffff",
            playingBackground: "#2B3957",
            selectedBackground: "rgba(211,219,235,0.16)",
            border: "#556382",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </VidFrame>
  )
}

/** The album window: plView's frame, with the album info (first) or the zoomed cover in its box. */
export function AlbumView({ cfg, win, onClose }: { cfg: BallparkConfig; win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  return (
    <VidFrame cfg={cfg} win={win} closeTip="Close Album" onClose={onClose}>
      <div style={{ position: "absolute", left: 40, top: 41, zIndex: 6, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={w - 82}
          h={h - 216}
          page={page}
          onPage={setPage}
          look={{
            background: cfg.playlistBackground,
            color: "#D3DBEB",
            accent: "#ffffff",
            muted: "#9aa6c2",
            border: "#556382",
            font: "Tahoma",
            titleFont: "Verdana",
            sizePt: 8,
          }}
        />
      </div>
    </VidFrame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

export function EqView({ cfg, onClose }: { cfg: BallparkConfig; onClose: () => void }) {
  const I = cfg.images
  const eq = useEqualizer()
  return (
    <div style={{ position: "relative", width: 349, height: 215 }}>
      <Layer z={6} img={I["eq_body.png"]} shaped>
        <ImageButton
          x={88}
          y={48}
          img={I["eq_prevpres.png"]}
          hover={I["eq_prevpres_ho.png"]}
          down={I["eq_prevpres_dn.png"]}
          tooltip="Previous EQ Preset"
          onClick={eq.previousPreset}
        />
        {/* Each slider has two toolTips (wms:542-551); the band name wins. */}
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={63 + i * 23}
            y={75}
            w={13}
            h={83}
            direction="vertical"
            thumb={I["thumb.png"]}
            borderSize={8}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}
        <SkinText x={118} y={52} z={50} w={110} value={eq.presetTitle} font="Verdana" sizePt={8} bold color="#000000" align="center" passThrough />
        <ImageButton
          x={237}
          y={48}
          img={I["eq_nextpres.png"]}
          hover={I["eq_nextpres_ho.png"]}
          down={I["eq_nextpres_dn.png"]}
          tooltip="Next EQ Preset"
          onClick={eq.nextPreset}
        />
        <ImageButton
          x={49}
          y={48}
          img={I["eq_reset.png"]}
          hover={I["eq_reset_ho.png"]}
          down={I["eq_reset_dn.png"]}
          tooltip="Reset graphic equalizer controls"
          onClick={eq.reset}
        />
        <ImageButton
          x={278}
          y={48}
          img={I["eq_close.png"]}
          hover={I["eq_close_ho.png"]}
          down={I["eq_close_dn.png"]}
          tooltip="Close Equalizer"
          onClick={onClose}
        />
      </Layer>
    </div>
  )
}
