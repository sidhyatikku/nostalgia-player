"use client"

// Protozoa's video view (protozoa.wms <VIEW id="video">) with video.js: a small console with a
// screen, reached through "Switch to Video Mode". Its width/height attributes lack `jscript:` and
// video.js calls SnaptoVideo() (the function is SnapToVideo), so it never sizes itself to a video
// and stays at its minimum, 258x139, which the console art fits exactly. For audio the screen
// shows the visualization.
//
// The console (frame, controls and screen) is shared with the album window (an addition), which
// is the same console grown to a bigger screen.

import { useState, type ReactNode } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Clipped } from "@/components/wmp/clip"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions

export const VIDEO_W = 258
export const VIDEO_H = 139

type VideoViewProps = {
  windowManager: SkinProps["windowManager"]
  /** theme.currentViewID = 'audio' */
  onAudioMode: () => void
  /** "Load Item": back to the audio view with its playlist drawer open. */
  onLoadItem: () => void
  /** The album window (an addition) is open; clicking the title toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function VideoView({ windowManager, onAudioMode, onLoadItem, album, onToggleAlbum }: VideoViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()

  // onLoad="videostart()": viswin.visible = (playing || paused) && !video. Decided once: no
  // play-state handler ever shows it later, so a view opened while stopped stays black.
  const [viswin] = useState(() => player.playState === "playing" || player.playState === "paused")

  return (
    <Console
      w={VIDEO_W}
      h={VIDEO_H}
      title={player.current?.song.title ?? ""}
      titleTip={album ? "Hide Album Info" : "Show Album Info"}
      onTitle={onToggleAlbum}
      closeTip="Close"
      onClose={windowManager.close}
      playerTip="Switch to Audio Mode"
      onPlayer={onAudioMode}
      onLoadItem={onLoadItem}
    >
      {viswin && (
        <div
          title={`${vis.current.effect}: ${vis.current.preset}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={vis.next}
          style={{ position: "absolute", inset: 0, cursor: "pointer" }}
        >
          <Visualizer w={VIDEO_W - 37} h={VIDEO_H - 42} preset={vis.index} playing={player.playState === "playing"} />
        </div>
      )}
    </Console>
  )
}

type ConsoleProps = {
  w: number
  h: number
  /** The screen's contents, (w - 37) x (h - 42) at (33, 4). */
  children?: ReactNode
  /** The scrolling title, and what clicking it does (the album window, an addition). */
  title: string
  titleTip?: string
  onTitle?: () => void
  /** The ✕ and the small "player" button on bottomleft2. */
  closeTip: string
  onClose: () => void
  playerTip: string
  onPlayer: () => void
  onLoadItem: () => void
  /** A resizable window: an invisible grip in the bottom-right corner. */
  win?: WindowApi
}

/** The video console: the frame pieces round a black screen, the knob strip and the button bar. */
export function Console({ w: W, h: H, children, title, titleTip, onTitle, closeTip, onClose, playerTip, onPlayer, onLoadItem, win }: ConsoleProps) {
  const player = usePlayer()
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0
  const b23 = M["b_23x23_clip.gif"]
  const b10 = M["b_10x10_clip.gif"]

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* VideoRgn: black, with the visualization (viswin) */}
      <div style={{ position: "absolute", left: 33, top: 4, width: W - 37, height: H - 42, background: "#000", pointerEvents: "auto" }}>
        {children}
      </div>

      {/* the frame */}
      <Layer z={2} img={I["topleft.gif"]} shaped />
      <Layer x={33} z={1} w={W - 37} h={4} img={I["top.gif"]} tiled />
      <Layer x={W - 4} z={2} img={I["topright.gif"]} shaped />
      <Layer y={4} z={1} w={33} h={H - 138} img={I["left.gif"]} tiled />
      <Layer x={W - 4} y={4} z={1} w={4} h={H - 42} img={I["right.gif"]} tiled />
      <Layer x={33} y={H - 38} z={1} w={W - 37} h={38} img={I["bottom.gif"]} tiled />
      <Layer x={W - 4} y={H - 38} z={2} img={I["bottomright.gif"]} shaped />

      {/* bottomleft1: the volume knob and play/pause */}
      <Layer y={H - 134} z={2} w={33} h={134}>
        <Clipped interactive img={I["bottomleft1.jpg"]} clip={I["bottomleft1_clip.gif"]} />
        <ButtonGroup
          x={9}
          y={98}
          z={5}
          img={I["vb_play_off.jpg"]}
          hover={I["vb_play_hover.gif"]}
          down={I["vb_play_down.jpg"]}
          map={b23}
          elements={[{ color: "00ff00", tooltip: "Play", onClick: player.play, enabled: !playing }]}
        />
        <ButtonGroup
          x={9}
          y={98}
          z={10}
          img={I["vb_pause_off.jpg"]}
          hover={I["vb_pause_hover.gif"]}
          down={I["vb_pause_down.jpg"]}
          map={b23}
          visible={playing}
          elements={[{ color: "00ff00", tooltip: "Pause", onClick: player.pause }]}
        />
        {/* The knob strip's grey corners stick out of the console's rounded top; WMP 7 cut the
            window to the subview's shape (bottomleft1_clip.gif), so they never showed. */}
        <Clipped z={100} clip={I["bottomleft1_clip.gif"]}>
          <CustomSlider
            img={I["vidvolume.gif"]}
            pos={P["vidvolume_map.gif"]}
            max={100}
            value={player.volume}
            onChange={(v) => player.setVolume(v)}
            tooltip="Volume Control"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume + 5)
              if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume - 5)
            }}
          />
        </Clipped>
      </Layer>

      {/* bottomleft2: stop, load, close, audio mode, seek, time, title */}
      <Layer x={33} y={H - 38} z={2} w={220} h={38}>
        <Clipped interactive img={I["bottomleft2.jpg"]} clip={I["bottomleft2_clip.gif"]} />
        <ButtonGroup
          x={58}
          y={7}
          z={5}
          img={I["vb_stop_off.jpg"]}
          hover={I["vb_stop_hover.gif"]}
          down={I["vb_stop_down.jpg"]}
          disabledImg={I["vb_stop_nil.jpg"]}
          map={b23}
          elements={[{ color: "00ff00", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable }]}
        />
        <ButtonGroup
          x={35}
          y={7}
          z={5}
          img={I["vb_load_off.jpg"]}
          hover={I["vb_load_hover.gif"]}
          down={I["vb_load_down.jpg"]}
          map={M["b_16x16_clip.gif"]}
          elements={[{ color: "00ff00", tooltip: "Load Item", onClick: onLoadItem }]}
        />
        <ButtonGroup
          x={201}
          y={5}
          z={5}
          img={I["vb_close_off.jpg"]}
          hover={I["vb_close_hover.jpg"]}
          down={I["vb_close_down.jpg"]}
          map={b10}
          elements={[{ color: "00ff00", tooltip: closeTip, onClick: onClose }]}
        />
        <ButtonGroup
          x={155}
          y={22}
          z={5}
          img={I["vb_player_off.jpg"]}
          hover={I["vb_player_hover.jpg"]}
          down={I["vb_player_down.jpg"]}
          map={b10}
          elements={[{ color: "00ff00", tooltip: playerTip, onClick: onPlayer }]}
        />
        <CustomSlider
          x={96}
          y={22}
          z={100}
          img={I["vidprogress.gif"]}
          pos={P["vidprogress_map.gif"]}
          max={player.duration}
          value={player.position}
          onCommit={(v) => player.seek(v)}
          enabled={seekable}
          tooltip="Seek"
        />
        {/* FontType="Verdana" isn't a WMP attribute, so this one is in the default Tahoma. */}
        <SkinText
          x={5}
          y={8}
          z={30}
          w={25}
          value={stopAvailable ? formatTime(player.position) : ""}
          font="Tahoma"
          sizePt={7}
          color="#808080"
          passThrough
        />
        <SkinText
          x={94}
          y={3}
          z={3}
          w={100}
          h={10}
          value={title}
          font="Verdana"
          sizePt={7}
          color="#808080"
          scrolling
          scrollDelay={85}
          scrollAmount={3}
          passThrough={!onTitle}
          tooltip={titleTip}
          onClick={onTitle}
        />
      </Layer>

      {win && <ResizeGrip win={win} x={W - 12} y={H - 12} z={20} w={12} h={12} />}
    </div>
  )
}
