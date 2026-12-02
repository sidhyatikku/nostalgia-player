"use client"

// Cerulean's one view (cerulean.wms <view>, 237x412) with cerulean.js ported function for
// function: a periwinkle cyborg face with the visualization in her monocle, and a screen that
// rises out of the skull (300 ms), widens (150 ms) and shows the audio settings or the playlist,
// then narrows and sinks back to close.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer, writeGains } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { showNow, useMover } from "@/components/wmp/motion"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

/**
 * This port's <slider>s: the background (which sets the size) and the foreground drawn once, the
 * foreground revealed in place from the left (slide="false"), the thumb centred by the plain
 * thumb image's size on its rounded distance from the min end, arrow keys that commit.
 */
const SLIDER = { thumbSize: "base", tiled: false, slide: false } as const

// cerulean.js globals. Music plays as audio here, so vidIsRunning is always false and the video
// pane (vidPane) never opens.
const noPane = 0
const audPane = 1
const plPane = 2
type Pane = typeof noPane | typeof audPane | typeof plPane

const scrUp = 0
const scrDn = 146
const scrLOpened = 11
const scrLClosed = 42
const scrROpened = 150
const scrRClosed = 119
const speedVer = 300
const speedHor = 150

/** xPlayPause / xPrevNext / xStop / xVisSep: hidden TEXT elements used as a string table. */
const xPlayPause = { toolTip: "Play", value: "Pause" }
const xPrevNext = { toolTip: "Previous", value: "Next" }
const xStop = { toolTip: "Stop" }
const xVisSep = { toolTip: "Change visualization", value: " -- " }

export function MainView({
  windowManager,
  album,
  onToggleAlbum,
}: {
  windowManager: SkinProps["windowManager"]
  /** The album window is open; clicking the metadata text toggles it. */
  album: boolean
  onToggleAlbum: () => void
}) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()
  const script = useRef({ currentPane: noPane as Pane, openingPane: noPane as Pane, screenOpen: false })

  // The screen pieces. vScrLeft / vScrMiddle / vScrRight each carry two left/top pairs in the
  // .wms; WMP applied attributes in order, so the last pair wins and they start at their
  // *opened* positions (11 / 89 / 150, top 0). The first open therefore doesn't visibly widen.
  const [small, moveSmall] = useMover(42, 145)
  const [left, moveLeft] = useMover(scrLOpened, 0)
  const [right, moveRight] = useMover(scrROpened, 0)
  const [split, setSplit] = useState(false) // vScrLeft/Middle/Right.visible; vScrSmall is the opposite
  const [pane, setPaneState] = useState<Pane>(noPane)

  // --- cerulean.js, statement for statement --------------------------------------------------

  // SetPane(newPane): exactly one of sAud / pl (/ vid) at a time, instantly.
  const SetPane = (newPane: Pane) => {
    setPaneState(newPane)
    script.current.currentPane = newPane
  }

  const OpenScreen = (p: Pane) => {
    const s = script.current
    if (s.screenOpen) {
      SetPane(p)
    } else {
      s.screenOpen = true
      s.openingPane = p
      VerScreenToggle()
    }
  }

  // CloseScreen(): the content goes at once, then the screen narrows and sinks.
  const CloseScreen = () => {
    script.current.screenOpen = false
    SetPane(noPane)
    HorScreenToggle()
  }

  // VerScreenToggle(): the small screen rises out of the skull, or sinks back (to 146, one pixel
  // lower than it started).
  function VerScreenToggle() {
    moveSmall(42, script.current.screenOpen ? scrUp : scrDn, speedVer, SmallScrEndMove)
  }

  // SmallScrEndMove(): once risen, swap the small screen for the three pieces and widen them.
  function SmallScrEndMove() {
    if (script.current.screenOpen) {
      showNow(() => setSplit(true))
      HorScreenToggle()
    }
  }

  // ScreenEndMove() (vScrLeft's onEndMove): widened -> show the pane; narrowed -> back to the
  // small screen and sink it.
  function ScreenEndMove() {
    const s = script.current
    if (s.screenOpen) {
      SetPane(s.openingPane)
    } else if (left.y === scrUp) {
      showNow(() => setSplit(false))
      VerScreenToggle()
    }
  }

  function HorScreenToggle() {
    const open = script.current.screenOpen
    moveLeft(open ? scrLOpened : scrLClosed, left.y, speedHor, ScreenEndMove)
    moveRight(open ? scrROpened : scrRClosed, right.y, speedHor)
  }

  // AdjustAudio(): Bass is band 1, Treble band 10, bands 2-9 a linear blend.
  const AdjustAudio = (bass: number, treble: number) =>
    writeGains([bass, ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => ((9 - k) * bass + k * treble) / 9), treble])
  const bass = eq.gains[0]
  const treble = eq.gains[9]

  // The Audio / Playlist buttons: open the screen on that pane, or close it if it's showing:
  // if(currentPane==audPane) vidIsRunning?SetPane(vidPane):CloseScreen(); else OpenScreen(audPane);
  const togglePane = (p: Pane) => {
    if (script.current.currentPane === p) CloseScreen()
    else OpenScreen(p)
  }

  // --- elements ------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const canSkip = !!player.playlist
  const seekable = player.mediaOpen && player.duration > 0

  // OnOpenStateChange() / UpdateMetadata(): "Artist -- Title" once media is open, player.status
  // before that. Marquee only when it doesn't fit.
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  const metadata = author + (author !== "" && name !== "" ? xVisSep.value : "") + name

  // OnPlayStateChange(): tooltips only on enabled buttons. Disabled ones show transport_04dis,
  // plain face texture, so they disappear from the temple.
  const transportTip = (enabled: boolean, tip: string) => (enabled ? tip : "")

  const label = (y: number, value: string) => (
    <SkinText y={y} w={48} value={value} sizePt={8} color="#050001" align="right" />
  )
  const thumbs = { thumb: I["eq_thumb_01.bmp"], thumbDown: I["eq_thumb_02.bmp"], borderSize: 10 }

  return (
    <div style={{ position: "relative", width: 237, height: 412 }}>
      {/* The skull dome (zIndex 1): the screen rises over it. */}
      <Layer x={24} y={106} z={1} img={I["forehead.bmp"]} shaped />

      {/* The screen (zIndex 2): above the dome, below the seek pill and the face, so it comes
          out from behind the brow. */}
      <Layer x={small.x} y={small.y} z={2} moveMs={small.ms} img={I["screen_small.bmp"]} shaped visible={!split} />
      <Layer x={left.x} y={left.y} z={2} moveMs={left.ms} img={I["screen_left.bmp"]} shaped visible={split} />
      <Layer x={89} z={2} img={I["screen_middle.bmp"]} visible={split} />
      <Layer x={right.x} y={right.y} z={2} moveMs={right.ms} img={I["screen_right.bmp"]} shaped visible={split}>
        <ImageButton
          x={47}
          y={3}
          img={I["close_01df.bmp"]}
          hover={I["close_02rv.bmp"]}
          down={I["close_03dwn.bmp"]}
          onClick={CloseScreen}
        />
      </Layer>

      {/* sAud (zIndex 3): the audio pane, drawn straight onto the raised screen */}
      <Layer x={26} y={26} z={3} w={176} h={99} visible={pane === audPane} style={{ overflow: "hidden" }}>
        <WmpSlider
          {...SLIDER}
          x={50}
          background={I["eq_slider.bmp"]}
          {...thumbs}
          min={-14}
          max={14}
          value={bass}
          onChange={(v) => AdjustAudio(v, treble)}
          step={1}
          tooltip="Bass"
        />
        {label(1, "Bass")}
        <WmpSlider
          {...SLIDER}
          x={50}
          y={21}
          background={I["eq_slider.bmp"]}
          {...thumbs}
          min={-14}
          max={14}
          value={treble}
          onChange={(v) => AdjustAudio(bass, v)}
          step={1}
          tooltip="Treble"
        />
        {label(22, "Treble")}
        {/* <balanceSlider> */}
        <WmpSlider
          {...SLIDER}
          x={50}
          y={42}
          background={I["eq_slider.bmp"]}
          {...thumbs}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          step={10}
          tooltip="Balance"
        />
        {label(43, "Balance")}
        {/* <volumeSlider>: its built-in value_onchange also un-mutes. */}
        <WmpSlider
          {...SLIDER}
          x={50}
          y={63}
          background={I["eq_slider.bmp"]}
          {...thumbs}
          min={0}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          step={5}
          tooltip="Volume"
        />
        {label(64, "Volume")}
        <ResetText onClick={eq.reset} />
      </Layer>

      {/* pl (itemsPlaylist): zIndex 0 in the .wms, but WMP drew playlists as child windows on
          top of everything, so it renders above the screen pieces here. */}
      {pane === plPane && (
        <div style={{ position: "absolute", left: 34, top: 20, zIndex: 5 }}>
          <PlaylistControl
            w={172}
            h={120}
            columns={["title", "length"]}
            look={{
              background: "#9AACDB",
              color: "#000000",
              playingColor: "#ffffff",
              playingBackground: "#4a5c94",
              selectedBackground: "rgba(74,92,148,0.3)",
              border: "#6a7cb3",
              font: "Tahoma",
              sizePt: 7,
            }}
          />
        </div>
      )}

      {/* The face (zIndex 3). Through the round socket: the visualization (zIndex -1) over the
          brass mechanical eye (bEye, zIndex -2), which only shows, ripples on hover and reopens
          the video screen while a video plays, so it stays covered here. */}
      <Layer y={170} z={3} img={I["face.bmp"]} shaped>
        <Layer x={129} y={31} z={-2} img={I["vis_area_default.bmp"]} />
        <div
          title={`${vis.current.effect}: ${vis.current.preset}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={vis.previous}
          style={{ position: "absolute", left: 118, top: 34, zIndex: -1, cursor: "pointer", pointerEvents: "auto" }}
        >
          <Visualizer w={103} h={75} preset={vis.index} playing={playing} />
        </div>

        <ButtonGroup
          x={45}
          y={6}
          img={I["eq_pl_01df.bmp"]}
          hover={I["eq_pl_02rv.bmp"]}
          down={I["eq_pl_03dwn.bmp"]}
          map={M["eq_pl_map.bmp"]}
          elements={[
            { color: "ff0000", tooltip: "Audio controls", onClick: () => togglePane(audPane) },
            { color: "00ff00", tooltip: "Playlist", onClick: () => togglePane(plPane) },
          ]}
        />
        <ButtonGroup
          x={115}
          y={9}
          z={3}
          img={I["transport_01df.bmp"]}
          hover={I["transport_02rv.bmp"]}
          down={I["transport_03dwn.bmp"]}
          disabledImg={I["transport_04dis.bmp"]}
          map={M["transport_map.bmp"]}
          elements={[
            { color: "ff0000", tooltip: transportTip(canSkip, xPrevNext.toolTip), onClick: player.previous, enabled: canSkip },
            { color: "00ff00", tooltip: transportTip(!playing, xPlayPause.toolTip), onClick: player.play, enabled: !playing },
            { color: "0000ff", tooltip: transportTip(playing, xPlayPause.value), onClick: player.pause, enabled: playing },
            { color: "ffff00", tooltip: transportTip(stopAvailable, xStop.toolTip), onClick: player.stop, enabled: stopAvailable },
            { color: "ff00ff", tooltip: transportTip(canSkip, xPrevNext.value), onClick: player.next, enabled: canSkip },
          ]}
        />
        {/* bVis: EndVideo() runs at load and sets its tooltip to "Change visualization", so its
            own upToolTip, "Next visualization", never shows. */}
        <ImageButton
          x={107}
          y={33}
          img={I["vis_01df.bmp"]}
          hover={I["vis_02rv.bmp"]}
          down={I["vis_03dwn.bmp"]}
          disabledImg={I["vis_04dis.bmp"]}
          tooltip={xVisSep.toolTip}
          onClick={vis.next}
        />
        {/* <returnButton> on the chin */}
        <ImageButton
          x={106}
          y={200}
          img={I["toggle_01df.bmp"]}
          hover={I["toggle_02rv.bmp"]}
          down={I["toggle_03dwn.bmp"]}
          tooltip="Return to Full Mode"
          onClick={windowManager.openSkinChooser}
        />
      </Layer>

      {/* The seek pill (zIndex 4): the dark rim fills up to the yellow needle; status (or
          "Artist -- Title") and the elapsed time sit on it, passThrough, so drags reach the
          slider underneath. The status / metadata text alone takes clicks here: it shows and
          hides the album window, so its line seeks no more (the rest of the pill does). */}
      <Layer x={40} y={140} z={4} w={159} h={32}>
        <WmpSlider
          {...SLIDER}
          background={I["seek.bmp"]}
          foreground={I["seek_fill.bmp"]}
          thumb={I["seek_thumb.bmp"]}
          borderSize={8}
          min={0}
          max={player.duration}
          value={player.position}
          onCommit={player.seek}
          step={10}
          enabled={seekable}
          tooltip={(v) => (player.duration ? `${formatTime(v)} / ${formatTime(player.duration)}` : "Seek")}
        />
        <SkinText
          x={7}
          y={10}
          z={2}
          w={108}
          value={player.mediaOpen ? metadata : player.status}
          sizePt={7}
          color="#000000"
          scrolling={player.mediaOpen}
          scrollDelay={50}
          scrollAmount={1}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={onToggleAlbum}
        />
        <SkinText
          x={115}
          y={10}
          z={2}
          w={37}
          value={stopAvailable ? formatTime(player.position) : ""}
          sizePt={7}
          color="#000000"
          align="right"
          passThrough
        />
      </Layer>

      {/* "- x", zIndex 40: always on top */}
      <ButtonGroup
        x={184}
        y={167}
        z={40}
        img={I["min_close_01df.bmp"]}
        hover={I["min_close_02rv.bmp"]}
        down={I["min_close_03dwn.bmp"]}
        map={M["min_close_map.bmp"]}
        elements={[
          { color: "ff0000", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "00ff00", tooltip: "Close", onClick: windowManager.close },
        ]}
      />
    </div>
  )
}

/** The underlined "reset" (jscript: volume.left + 33, volume.top + 23), cursor="hand". */
function ResetText({ onClick }: { onClick: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      className="wmp-focus"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick()
      }}
      style={{
        position: "absolute",
        left: 83,
        top: 86,
        color: "#050001",
        fontFamily: "Tahoma, Verdana, sans-serif",
        fontSize: (8 * 96) / 72,
        lineHeight: 1.15,
        textDecoration: "underline",
        cursor: "pointer",
        pointerEvents: "auto",
      }}
    >
      reset
    </div>
  )
}
