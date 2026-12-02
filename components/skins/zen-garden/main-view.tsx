"use client"

// Zen Garden's one view (zengarden.wms <view>, 312x404) with zengarden.js ported function for
// function: the raked-sand panel, three wooden tabs, and the trays they open instantly (no
// animation in the original): the equalizer and playlist sand boxes above the panel and the
// visuals screen below it.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer, type PlayState } from "@/contexts/player-context"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { Marquee, SkinText } from "@/components/wmp/skin-text"
import { Slider, WmpSlider } from "@/components/wmp/sliders"
import { setVisPreset, useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images

// res://wmploc.dll/RT_TEXT/#132 constants the script uses.
const psStopped = 1
const psPlaying = 3

/** player.PlayState as zengarden.js sees it; a cued, never-played track counts as stopped. */
const PLAY_STATE: Record<PlayState, number> = {
  undefined: 0,
  stopped: psStopped,
  ready: psStopped,
  paused: 2,
  playing: psPlaying,
  buffering: 6,
}

const EQ_ROWS = [7, 18, 29, 41, 52, 65, 78, 91, 104, 117]
const EQ_TIPS = ["31Hz", "63Hz", "125Hz", "250Hz", "500Hz", "1KHz", "2KHz", "4KHz", "8KHz", "16KHz"]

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
  const mediacenter = useVisPreset()

  // Subview visibility (Plbox + plt, EQs, V + VI) and the effects element's own state.
  const [trays, setTrays] = useState({ pl: false, eq: false, vi: false })
  const [visVisible, setVisVisible] = useState(true)
  /** vis.currentPreset: the effects element's own preset, separate from mediacenter's. */
  const [visPreset, setVisPresetLocal] = useState(mediacenter.index)
  const [metadata, setMetadata] = useState("")

  // --- zengarden.js, statement for statement -------------------------------------------------

  // OnOpenStateChange(): wired to BOTH OpenState_onchange and PlayState_onchange (the skin's
  // OnPlayStateChange is only ever called from Init). Each call copies mediacenter's preset into
  // the visualization, so a preset picked by clicking the vis snaps back at the next play,
  // pause, stop or track change, or when the tray is toggled; only OnClose saves it.
  const OnOpenStateChange = () => {
    setVisPresetLocal(mediacenter.index)
    UpdateMetadata()
    if (player.mediaOpen) {
      // vidIsRunning = ImageSourceWidth > 0: never, music plays as audio.
      SetVisibility()
    }
  }

  // OnPlayStateChange(): Playb.visible = true (a no-op), then hide the vis if stopped.
  const OnPlayStateChange = () => {
    switch (PLAY_STATE[player.playState]) {
      case psStopped:
        setVisVisible(false)
        break
      case psPlaying:
        OnOpenStateChange()
        break
    }
  }

  // SetVisibility(visual). The video branch, which also forced the visuals tray open, is left
  // out with the video pane.
  const SetVisibility = () => setVisVisible(true)

  const TogglePl = () => setTrays((t) => ({ ...t, pl: !t.pl }))
  const ToggleEQs = () => setTrays((t) => ({ ...t, eq: !t.eq }))
  const ToggleVI = () => {
    setTrays((t) => ({ ...t, vi: !t.vi }))
    setVisPresetLocal(mediacenter.index)
  }

  // UpdateMetadata(): "Title -- Artist -- 03:45". The separators go in whenever the text so far
  // isn't empty, so a missing artist gives "Title --  -- 03:45".
  const UpdateMetadata = () => {
    let value = player.current?.song.title ?? ""
    if (value !== "") value += " -- "
    value += player.current?.artist.name ?? ""
    if (value !== "") value += " -- "
    value += player.duration ? formatTime(player.duration) : ""
    setMetadata(value)
  }

  // --- view and player events ----------------------------------------------------------------

  const handlers = useRef({ OnOpenStateChange, OnPlayStateChange })
  useEffect(() => {
    handlers.current = { OnOpenStateChange, OnPlayStateChange }
  })
  // onload="OnOpenStateChange();Init();", and Init() = OnOpenStateChange(); OnPlayStateChange().
  useEffect(() => {
    handlers.current.OnOpenStateChange()
    handlers.current.OnOpenStateChange()
    handlers.current.OnPlayStateChange()
  }, [])
  // OpenState_onchange / PlayState_onchange (the first run is the onload above).
  const songId = player.current?.song.id
  const seen = useRef({ songId, playState: player.playState })
  useEffect(() => {
    if (seen.current.songId === songId && seen.current.playState === player.playState) return
    seen.current = { songId, playState: player.playState }
    handlers.current.OnOpenStateChange()
  }, [songId, player.playState])

  // onClose="OnClose();": mediacenter.effectPreset = vis.currentPreset.
  const closing = useRef(visPreset)
  useEffect(() => {
    closing.current = visPreset
  }, [visPreset])
  useEffect(() => () => setVisPreset(closing.current), [])

  // --- elements ------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  return (
    <div style={{ position: "relative", width: 312, height: 404, overflow: "hidden" }}>
      {/* base: the raked-sand panel, on top of everything else */}
      <Layer y={139} z={4} img={I["bs.gif"]} shaped>
        <Marquee x={71} y={12} w={160} value={metadata} sizePt={8} bold delay={10} amount={1} />
        {/* The metadata on the long stone shows and hides the album window (Marquee takes no clicks itself). */}
        <div
          role="button"
          tabIndex={0}
          className="wmp-focus"
          title={album ? "Hide Album Info" : "Show Album Info"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onToggleAlbum}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              onToggleAlbum()
            }
          }}
          style={{ position: "absolute", left: 71, top: 12, width: 160, height: 14, cursor: "pointer", pointerEvents: "auto" }}
        />

        <ImageButton
          x={271}
          y={10}
          img={I["closebc.gif"]}
          hover={I["x.gif"]}
          down={I["closedc.gif"]}
          tooltip="Close"
          onClick={windowManager.close}
        />
        {/* The minimize stone's hover image is the confusingly named close.gif. */}
        <ImageButton
          x={258}
          y={27}
          img={I["mini.gif"]}
          hover={I["close.gif"]}
          down={I["mindc.gif"]}
          tooltip="Minimize"
          onClick={windowManager.minimize}
        />
        <ImageButton
          x={263}
          y={83}
          img={I["1.gif"]}
          hover={I["2.gif"]}
          down={I["3.gif"]}
          tooltip="Return to Full Mode"
          onClick={windowManager.openSkinChooser}
        />

        {/* Volume: a pale stone that turns dark slate from the bottom as the volume rises (the
            thumb, volbar.gif, is all transparency colour). The foreground is revealed in place
            from the min end (slide="false"), both images drawn once. */}
        <WmpSlider
          x={25}
          y={31}
          w={20}
          h={44}
          direction="vertical"
          background={I["volucc.gif"]}
          foreground={I["volubb.gif"]}
          tiled={false}
          slide={false}
          thumb={I["volbar.gif"]}
          thumbSize="base"
          min={0}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          tooltip="Volume"
        />

        <ImageButton
          x={191}
          y={36}
          img={I["playbc.gif"]}
          hover={I["playh.gif"]}
          down={I["playdc.gif"]}
          enabled={!playing}
          tooltip="Play"
          onClick={player.play}
        />
        <ImageButton
          x={191}
          y={36}
          z={2}
          img={I["pausebc.gif"]}
          hover={I["ph.gif"]}
          down={I["pausedc.gif"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ImageButton
          x={141}
          y={45}
          img={I["f3.gif"]}
          hover={I["f2.gif"]}
          down={I["f1.gif"]}
          enabled={!!player.playlist}
          tooltip="Next"
          onClick={player.next}
        />
        <ImageButton
          x={99}
          y={45}
          img={I["b1.gif"]}
          hover={I["b2.gif"]}
          down={I["b3.gif"]}
          enabled={!!player.playlist}
          tooltip="Previous"
          onClick={player.previous}
        />
        <ImageButton
          x={120}
          y={43}
          img={I["s1.gif"]}
          hover={I["s2.gif"]}
          down={I["s3.gif"]}
          enabled={stopAvailable}
          tooltip="Stop"
          onClick={player.stop}
        />

        {/* Seek: the curved stone slides along the bottom groove between its end stones. Its
            hover and pressed thumbs are set to "" (sh.gif, a blue-glow thumb, sits unused). */}
        <Slider
          x={19}
          y={86}
          w={184}
          h={27}
          track={I["progress.gif"]}
          thumb={I["p-bar.gif"]}
          borderSize={17}
          min={0}
          max={player.duration || 1}
          value={player.position}
          onCommit={player.seek}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={(v) => (player.duration ? `${formatTime(v)} / ${formatTime(player.duration)}` : "seek")}
        />
      </Layer>

      {/* The wooden tabs (zIndex -1): under the panel, over the trays. */}
      <Tab x={160} y={127} tooltip="Playlist tray" onClick={TogglePl} />
      <Tab x={4} y={127} tooltip="Equalizer tray" onClick={ToggleEQs} />
      <Layer x={40} y={253} z={3} img={I["bottum-buttonc.gif"]} shaped>
        <ImageButton img={I["bottum-buttonc.gif"]} hover={I["bottum-buttonh.gif"]} tooltip="Visuals" onClick={ToggleVI} />
      </Layer>

      {/* Plbox (zIndex -2): the playlist sand box, plback.gif behind the list */}
      <Layer x={168} z={2} img={I["topboxc.gif"]} shaped visible={trays.pl}>
        <Layer x={7} y={7} w={116} h={121} img={I["plback.gif"]} style={{ overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            <PlaylistControl
            w={116}
            h={121}
            columns={["title"]}
            look={{
              background: "transparent",
              color: "#000000",
              playingColor: "#ffffff",
              playingBackground: "#3d4182",
              selectedBackground: "rgba(61,65,130,0.25)",
              border: "#7a5a2a",
              font: "Tahoma",
                sizePt: 7,
              }}
            />
          </div>
        </Layer>
      </Layer>

      {/* EQs (zIndex -2): ten raked lines with stone thumbs, and Last / Reset / Next */}
      <Layer x={12} z={2} img={I["topboxc.gif"]} shaped visible={trays.eq}>
        {[
          { y: 61, value: "Reset", onClick: eq.reset },
          { y: 75, value: "Next", onClick: eq.nextPreset },
          { y: 47, value: "Last", onClick: eq.previousPreset },
        ].map((t) => (
          <SkinText
            key={t.value}
            x={94}
            y={t.y}
            value={t.value}
            sizePt={7}
            bold
            color="#000000"
            hoverColor="#10095C"
            onClick={t.onClick}
          />
        ))}
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={7}
            y={EQ_ROWS[i]}
            w={86}
            h={12}
            track={I["slide.gif"]}
            thumb={I["eq-barc.gif"]}
            borderSize={8}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_TIPS[i]}
          />
        ))}
      </Layer>

      {/* V (zIndex -2): the hollow wooden frame, over VI (zIndex -3), the black screen */}
      <Layer x={68} y={266} z={2} img={I["bottomboxcc.gif"]} shaped visible={trays.vi} />
      <Layer x={77} y={272} z={1} img={I["black.gif"]} shaped visible={trays.vi}>
        {visVisible && (
          // <effects onClick="vis.previous();">: steps back from the vis's own preset.
          <div
            title={`${VIS_PRESETS[visPreset].effect}: ${VIS_PRESETS[visPreset].preset}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setVisPresetLocal((p) => (p - 1 + VIS_PRESETS.length) % VIS_PRESETS.length)}
            style={{ position: "absolute", inset: 0, cursor: "pointer", pointerEvents: "auto" }}
          >
            <Visualizer w={156} h={124} preset={visPreset} playing={playing} />
          </div>
        )}
      </Layer>
    </div>
  )
}

/** A top wooden tab: subview with the log as background, and a log button that glows blue. */
function Tab({ x, y, tooltip, onClick }: { x: number; y: number; tooltip: string; onClick: () => void }) {
  return (
    <Layer x={x} y={y} z={3} img={I["top-buttoncc.gif"]} shaped>
      <ImageButton img={I["top-buttoncc.gif"]} hover={I["top-buttonh.gif"]} tooltip={tooltip} onClick={onClick} />
    </Layer>
  )
}
