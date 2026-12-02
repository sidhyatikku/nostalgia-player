"use client"

// Age of Mythology playlist and equalizer windows (aom.wms plView / eqView), plus the
// 8-slice red-and-gold frame shared by the playlist, content and album windows.

import { useState, type ReactNode } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { ResizeGrip, useSaveViewSize } from "@/components/wmp/tsf"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"

const ID = assets.id
const I = assets.images

/**
 * The window frame (wms:120-127): corners, and tiles stretched with the view. The .wms sizes
 * each tile from its image plus the growth past the declared 375x296; drawing the tiles between
 * the corners looks the same.
 */
export function Frame({ w, h, children }: { w: number; h: number; children?: ReactNode }) {
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} shaped />
      <Layer y={138} z={4} w={31} h={Math.max(0, h - 140 - 138)} img={I["f_left_s.png"]} tiled />
      <Layer y={h - 140} z={5} img={I["f_bot_left.png"]} shaped />
      <Layer x={162} y={h - 33} z={4} w={Math.max(0, w - 155 - 162)} h={33} img={I["f_bot_s.png"]} tiled />
      <Layer x={w - 155} y={h - 140} z={5} img={I["f_bot_right.png"]} shaped />
      <Layer x={w - 41} y={131} z={4} w={41} h={Math.max(0, h - 140 - 131)} img={I["f_right_s.png"]} tiled />
      <Layer x={w - 152} z={5} img={I["f_top_right.png"]} shaped />
      <Layer x={204} z={4} w={Math.max(0, w - 152 - 204)} h={41} img={I["f_top_s.png"]} tiled />
      {children}
    </div>
  )
}

/** The gold × (a subview with f_close_no.png behind a button with the same image). */
export function CloseButton({ x, y, z = 20, onClick }: { x: number; y: number; z?: number; onClick: () => void }) {
  return (
    <ImageButton
      x={x}
      y={y}
      z={z}
      img={I["f_close_no.png"]}
      hover={I["f_close_hov.png"]}
      down={I["f_close_do.png"]}
      tooltip="Close"
      onClick={onClick}
    />
  )
}

/** plView (wms:117-144): onLoad loadPlPrefs() restores PlaylistWidth/Height, onClose saves them. */
export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  useSaveViewSize(ID, "PlaylistWidth", "PlaylistHeight", win)
  const { w, h } = win
  return (
    <Frame w={w} h={h}>
      <CloseButton x={w - 33} y={7} onClick={onClose} />
      <ResizeGrip
        win={win}
        x={w - 30}
        y={h - 29}
        img={I["f_resizer.png"]}
        cursorUrl={assets.cursors["resize.cur"]}
        tooltip="Resize - [use mouse or arrow keys]"
      />
      {/* plcenterBox (#430101) holding plFrame */}
      <div
        style={{
          position: "absolute",
          left: 23,
          top: 32,
          zIndex: 20,
          width: w - 47,
          height: h - 59,
          background: "#430101",
          pointerEvents: "auto",
        }}
      >
        <PlaylistControl
          w={w - 47}
          h={h - 59}
          columns={["title", "artist", "album", "length"]}
          look={{
            background: "#852e30",
            color: "#ffe988",
            playingColor: "#ffffff",
            playingBackground: "#461919",
            selectedBackground: "rgba(255,233,136,0.2)",
            headerBackground: "#430101",
            border: "#430101",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

/**
 * The album window (not in the original: the playing album's art and info) on the playlist's
 * frame, × and resize grip, with the info page in plcenterBox. The frame has no other buttons:
 * clicking the cover flips to the zoomed art and back.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  return (
    <Frame w={w} h={h}>
      <CloseButton x={w - 33} y={7} onClick={onClose} />
      <ResizeGrip
        win={win}
        x={w - 30}
        y={h - 29}
        img={I["f_resizer.png"]}
        cursorUrl={assets.cursors["resize.cur"]}
        tooltip="Resize - [use mouse or arrow keys]"
      />
      <div style={{ position: "absolute", left: 23, top: 32, zIndex: 20, width: w - 47, height: h - 59, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={w - 47}
          h={h - 59}
          page={page}
          onPage={setPage}
          look={{
            background: "#852e30",
            color: "#ffe988",
            accent: "#ffffff",
            muted: "#d0b060",
            border: "#430101",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
const EQ_X = [38, 55, 72, 89, 105, 122, 139, 156, 173, 190]

/** eqView (wms:82-112), 241x184: ten bands, presets and reset. No balance or SRS. */
export function EqView({ onClose }: { onClose: () => void }) {
  const eq = useEqualizer()
  return (
    <div style={{ position: "relative", width: 241, height: 184 }}>
      <Layer z={1} img={I["eq_back.png"]} shaped />
      <Layer x={210} y={121} z={3} img={I["f_content_patch.png"]} shaped />
      <Layer z={2} w={241} h={184}>
        <CloseButton x={208} y={7} onClick={onClose} />
        <ImageButton
          x={102}
          y={28}
          img={I["eq_reset_no.png"]}
          hover={I["eq_reset_hov.png"]}
          down={I["eq_reset_do.png"]}
          tooltip="Reset EQ Settings"
          onClick={eq.reset}
        />
        {/* Each band declares toolTip twice: "Equaliser Adjustment" and the band name. */}
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={EQ_X[i]}
            y={49}
            w={9}
            h={76}
            direction="vertical"
            thumb={I["eq_slider_knob.png"]}
            borderSize={5}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}
        <ImageButton
          x={69}
          y={133}
          img={I["eq_prev_no.png"]}
          hover={I["eq_prev_hov.png"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous EQ Preset"
          onClick={eq.previousPreset}
        />
        <ImageButton
          x={156}
          y={133}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next EQ Preset"
          onClick={eq.nextPreset}
        />
        <SkinText
          x={75}
          y={138}
          z={50}
          w={86}
          h={12}
          value={eq.presetTitle}
          font="Arial"
          sizePt={8}
          bold
          color="#ffffa0"
          align="center"
          passThrough
        />
      </Layer>
    </div>
  )
}
