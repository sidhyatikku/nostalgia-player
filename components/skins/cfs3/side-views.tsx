"use client"

// Combat Flight Simulator 3 playlist and equalizer windows (cfs3.wms plView / eqView), plus the
// brushed-metal frame shared by the playlist, content and album windows.

import { useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { useEqualizer } from "@/components/wmp/equalizer"
import { wmpGif } from "@/components/wmp/gif-timing"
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

const CLOSE_HOVER = wmpGif(I["vid_close_hover.gif"])
const CLOSE_DOWN = wmpGif(I["vid_close_down.gif"])
const LOOP_HOVER = wmpGif(I["playlist_loop_hover.gif"])
const LOOP_HOVER_DOWN = wmpGif(I["playlist_loop_hoverdown.gif"])
const SHUFFLE_HOVER = wmpGif(I["playlist_shuffle_hover.gif"])
const SHUFFLE_HOVER_DOWN = wmpGif(I["playlist_shuffle_hoverdown.gif"])
const EQ_PREV_HOVER = wmpGif(I["eq_preset_prev_hover.gif"])
const EQ_PREV_DOWN = wmpGif(I["eq_preset_prev_down.gif"])
const EQ_NEXT_HOVER = wmpGif(I["eq_preset_next_hover.gif"])
const EQ_NEXT_DOWN = wmpGif(I["eq_preset_next_down.gif"])
const EQ_RESET_HOVER = wmpGif(I["eq_reset_button_hover.gif"])
const EQ_RESET_DOWN = wmpGif(I["eq_reset_button_down.gif"])

/**
 * The window frame (wms:905-1015): corners and tiles stretched with the view. The .wms sizes the
 * tiles from their images plus the growth past the declared size, which ends exactly at the next
 * corner; drawing them between the corners is the same. The left/right tiles are wide strips
 * that leave the middle empty: the content box always covers it.
 */
export function Frame({
  w,
  h,
  bottomRight = "vid_bottom_right.png",
  topLeft,
  onClose,
  children,
}: {
  w: number
  h: number
  bottomRight?: "vid_bottom_right.png" | "content_bottom_right.png"
  /** Buttons on the top-left corner piece (the playlist's repeat / shuffle). */
  topLeft?: ReactNode
  onClose: () => void
  children?: ReactNode
}) {
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["vid_top_left.png"]} shaped>
        {topLeft}
      </Layer>
      <Layer y={120} z={4} w={128} h={Math.max(0, h - 130 - 120)} img={I["vid_left_stretch.png"]} tiled />
      <Layer y={h - 130} z={9} img={I["vid_bottom_left.png"]} shaped />
      <Layer x={159} y={h - 130} z={4} w={Math.max(0, w - 172 - 159)} h={130} img={I["vid_bottom_stretch.png"]} tiled />
      <Layer x={w - 172} y={h - 130} z={9} img={I[bottomRight]} shaped />
      <Layer x={w - 106} y={120} z={4} w={106} h={Math.max(0, h - 130 - 120)} img={I["vid_right_stretch.png"]} tiled />
      <Layer x={w - 190} z={5} img={I["vid_top_right.png"]} shaped>
        {/* The × is painted in the frame: a 21x21 button with only hover/down images. */}
        <ImageButton x={153} y={5} w={21} h={21} hover={CLOSE_HOVER} down={CLOSE_DOWN} tooltip="Close" onClick={onClose} />
      </Layer>
      <Layer x={134} z={4} w={Math.max(0, w - 190 - 134)} h={120} img={I["vid_top_stretch.png"]} tiled />
      {children}
    </div>
  )
}

/** plView (wms:902-1032): onLoad loadPlPrefs() restores PlaylistWidth/Height, onClose saves them. */
export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  useSaveViewSize(ID, "PlaylistWidth", "PlaylistHeight", win)
  const { w, h } = win
  return (
    <Frame
      w={w}
      h={h}
      onClose={onClose}
      topLeft={
        <>
          <ImageButton
            x={11}
            img={I["playlist_loop.png"]}
            hover={LOOP_HOVER}
            down={I["playlist_loop_down.png"]}
            hoverDown={LOOP_HOVER_DOWN}
            isDown={player.repeat}
            tooltip="Enable Repeat"
            downTooltip="Disable Repeat"
            onClick={() => player.setRepeat(!player.repeat)}
          />
          <ImageButton
            x={41}
            img={I["playlist_shuffle.png"]}
            hover={SHUFFLE_HOVER}
            down={I["playlist_shuffle_down.gif"]}
            hoverDown={SHUFFLE_HOVER_DOWN}
            isDown={player.shuffle}
            tooltip="Enable Shuffle"
            downTooltip="Disable Shuffle"
            onClick={() => player.setShuffle(!player.shuffle)}
          />
        </>
      }
    >
      {/* The grip: an invisible 18x18 button with the skin's resize.cur. */}
      <ResizeGrip
        win={win}
        x={w - 18}
        y={h - 18}
        z={10}
        w={18}
        h={18}
        cursorUrl={assets.cursors["resize.cur"]}
        tooltip="Resize - [use mouse or arrow keys]"
      />
      {/* plcenterBox */}
      <div
        style={{
          position: "absolute",
          left: 10,
          top: 37,
          zIndex: 20,
          width: w - 21,
          height: h - 56,
          background: "#000000",
          pointerEvents: "auto",
        }}
      >
        <PlaylistControl
          w={w - 21}
          h={h - 56}
          columns={["title", "artist", "album", "length"]}
          look={{
            background: "#818192",
            color: "#101015",
            playingColor: "#cfcfdf",
            playingBackground: "#0f0f2d",
            selectedBackground: "rgba(15,15,45,0.25)",
            headerBackground: "#6c6c7c",
            border: "#555582",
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
 * frame, × and invisible resize grip, with the info page in plcenterBox's place. The frame has
 * no button to spare: clicking the cover flips to the zoomed art and back.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  return (
    <Frame w={w} h={h} onClose={onClose}>
      <ResizeGrip
        win={win}
        x={w - 18}
        y={h - 18}
        z={10}
        w={18}
        h={18}
        cursorUrl={assets.cursors["resize.cur"]}
        tooltip="Resize - [use mouse or arrow keys]"
      />
      <div style={{ position: "absolute", left: 10, top: 37, zIndex: 20, width: w - 21, height: h - 56, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={w - 21}
          h={h - 56}
          page={page}
          onPage={setPage}
          look={{
            background: "#818192",
            color: "#101015",
            accent: "#0f0f2d",
            muted: "#3c3c4c",
            border: "#555582",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

/** eqView (wms:475-593), 300x151: ten bands, presets and reset. No balance or SRS. */
export function EqView({ onClose }: { onClose: () => void }) {
  const eq = useEqualizer()
  return (
    <div style={{ position: "relative", width: 300, height: 151 }}>
      <Layer z={1} img={I["eq_bg.png"]} shaped />
      <Layer z={2} w={300} h={151}>
        {/* The close button has no image and no size, so WMP made it 192x192: everything right
            of x 264 that the later controls don't cover closes the EQ (clipped to the view). */}
        <ImageButton
          x={264}
          y={5}
          w={300 - 264}
          h={151 - 5}
          hover={CLOSE_HOVER}
          down={CLOSE_DOWN}
          tooltip="Close"
          onClick={onClose}
        />
        {/* Each band declares toolTip twice: "Equalizer Adjustment" and the band name. */}
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={32 + i * 25}
            y={42}
            w={11}
            h={68}
            direction="vertical"
            thumb={I["eq_slider_knob.png"]}
            borderSize={4}
            min={-14}
            max={14}
            value={g}
            onChange={(n) => eq.setGain(i, n)}
            tooltip={EQ_BANDS[i]}
          />
        ))}
        <SkinText
          x={96}
          y={115}
          z={50}
          w={108}
          h={12}
          value={eq.presetTitle}
          font="Arial Black"
          sizePt={7}
          bold
          color="#000000"
          align="center"
          passThrough
        />
        <ImageButton
          x={82}
          y={116}
          img={I["eq_preset_prev.png"]}
          hover={EQ_PREV_HOVER}
          down={EQ_PREV_DOWN}
          tooltip="Previous EQ Preset"
          onClick={eq.previousPreset}
        />
        <ImageButton
          x={207}
          y={116}
          img={I["eq_preset_next.png"]}
          hover={EQ_NEXT_HOVER}
          down={EQ_NEXT_DOWN}
          tooltip="Next EQ Preset"
          onClick={eq.nextPreset}
        />
        <ImageButton
          x={243}
          y={117}
          img={I["eq_reset_button.png"]}
          hover={EQ_RESET_HOVER}
          down={EQ_RESET_DOWN}
          tooltip="Reset EQ Settings"
          onClick={eq.reset}
        />
      </Layer>
    </div>
  )
}
