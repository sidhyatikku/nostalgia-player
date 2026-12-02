"use client"

// Protozoa's audio view (protozoa.wms <VIEW id="audio">, 405x417) with protozoa.js ported
// function for function: a brass nucleus in a chrome pod whose drawer halves slide apart to show
// the playlist (right) and the equalizer (left). Several buttons live in the drawer halves under
// the ball, so they only appear once a drawer is open.

import { useEffect, useRef, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Clipped } from "@/components/wmp/clip"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { showNow, useMover } from "@/components/wmp/motion"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, useAcceptedValues } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const P = assets.positions

/** The designer's 2001 site, from the Internet Archive. */
const INFINIL = "https://web.archive.org/web/2001/http://infinil.gfxsites.net/"

/** The EQ band sliders' range (eq1 min/max; eq2..eq10 copy it). WMP's bands go to ±20. */
const EQ_MIN = -4
const EQ_MAX = 4

type AudioViewProps = {
  windowManager: SkinProps["windowManager"]
  /** theme.currentViewID = 'video' */
  onVideoMode: () => void
  /** Open the playlist drawer at load (the video view's "Load Item"). */
  openPlaylist?: boolean
  /** Counts the album window's "Load Item" presses: each opens the playlist drawer. */
  playlistRequests: number
  /** The album window (an addition) is open; clicking the nucleus toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function AudioView({ windowManager, onVideoMode, openPlaylist, playlistRequests, album, onToggleAlbum }: AudioViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()
  const eqValues = useAcceptedValues(eq.gains, EQ_MIN, EQ_MAX)

  // protozoa.js globals.
  const script = useRef({ EQIsOpen: false, PLIsOpen: false, visvisible: false })

  const [eqbottom, moveEqBottom] = useMover(50, 208)
  const [eqtop, moveEqTop] = useMover(50, 112)
  const [eqPane, moveEqPane] = useMover(60, 158)
  const [plbottom, movePlBottom] = useMover(188, 208)
  const [pltop, movePlTop] = useMover(188, 70)
  const [shown, setShown] = useState({ equalizer_pane: false, pl: false, viseffects: false })
  // The slide buttons have no tooltip until the script first sets one.
  const [eqTip, setEqTip] = useState<string>()
  const [plTip, setPlTip] = useState<string>()

  // --- protozoa.js, statement for statement --------------------------------------------------

  function moveEQ() {
    const s = script.current
    if (s.EQIsOpen) {
      moveEqBottom(50, 208, 300)
      moveEqTop(50, 112, 300)
      moveEqPane(60, 158, 300)
      setShown((v) => ({ ...v, equalizer_pane: false }))
      s.EQIsOpen = false
      setEqTip("View Equalizer")
    } else {
      moveEqBottom(0, 258, 300)
      moveEqTop(0, 62, 300)
      // The pane is shown first, so its move animates from behind the ball.
      showNow(() => setShown((v) => ({ ...v, equalizer_pane: true })))
      moveEqPane(0, 158, 300)
      s.EQIsOpen = true
      setEqTip("Hide Equalizer")
    }
  }

  function movePL() {
    const s = script.current
    if (s.PLIsOpen) {
      movePlBottom(188, 208, 100)
      movePlTop(188, 70, 100)
      s.PLIsOpen = false
      setShown((v) => ({ ...v, pl: false }))
      setPlTip("View Playlist")
    } else {
      movePlBottom(188, 278, 100)
      movePlTop(188, 0, 100)
      s.PLIsOpen = true
      setShown((v) => ({ ...v, pl: true }))
      setPlTip("Hide Playlist")
    }
  }

  function Vistoggle() {
    const s = script.current
    s.visvisible = !s.visvisible
    setShown((v) => ({ ...v, viseffects: s.visvisible }))
  }

  // Port addition: "Load Item" opens the playlist drawer (the library) instead of a file dialog.
  const loadItem = () => {
    if (!script.current.PLIsOpen) movePL()
  }

  useEffect(() => {
    if (openPlaylist) loadItem()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The album window's "Load Item" presses since this view opened.
  const lastRequests = useRef(playlistRequests)
  useEffect(() => {
    if (playlistRequests === lastRequests.current) return
    lastRequests.current = playlistRequests
    loadItem()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistRequests])

  // --- elements ------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0
  const round = M["b_31x31_clip.gif"]

  return (
    <div style={{ position: "relative", width: 405, height: 417 }}>
      {/* equalizer_pane (z 40): behind the drawer halves and the pod */}
      <Layer x={eqPane.x} y={eqPane.y} z={40} img={I["equalizer.gif"]} moveMs={eqPane.ms} visible={shown.equalizer_pane}>
        {eqValues.map((g, i) => (
          <CustomSlider
            key={i}
            x={4 + i * 10}
            y={3}
            img={I["eq_percent.gif"]}
            pos={P["eq_percent_map.gif"]}
            min={EQ_MIN}
            max={EQ_MAX}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={i === 4 ? "Graphic Equalizer Control" : "Equalizer Control"}
          />
        ))}
        <SkinText x={6} y={71} w={45} value={eq.presetTitle} font="Verdana" sizePt={7} color="#808080" align="center" passThrough />
        <ButtonGroup
          x={53}
          y={60}
          img={I["b_eqset_off.gif"]}
          hover={I["b_eqset_on.gif"]}
          down={I["b_eqset_off.gif"]}
          map={M["b_eqset_map.gif"]}
          elements={[
            { color: "ff0000", tooltip: "Reset Equalizer", onClick: eq.reset },
            { color: "ff00ff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
            { color: "ffff00", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
          ]}
        />
      </Layer>

      {/* pl (z 40): the playlist pane between the playlist drawer halves */}
      <Layer x={188} y={138} z={40} img={I["playlist.jpg"]} visible={shown.pl}>
        <div style={{ position: "absolute", left: 82, top: 0 }}>
          <MiniPlaylist
            w={135}
            h={140}
            look={{
              background: "#333333",
              backgroundImage: I["pl_back.gif"].src,
              color: "#666666",
              playingColor: "#FFFFFF",
              playingBackground: "#333333",
              selectedColor: "#CCCCCC",
              selectedBackground: "rgba(255,255,255,0.08)",
              border: "#666666",
              font: "Tahoma",
              sizePt: 7,
            }}
          />
        </div>
      </Layer>

      {/* pltop (z 50) */}
      <Layer x={pltop.x} y={pltop.y} z={50} w={217} h={138} moveMs={pltop.ms}>
        <Clipped interactive img={I["pltop.jpg"]} clip={I["pltop_clip.gif"]} />
        <ImageButton x={147} y={111} z={60} img={I["pltop_slidebutton.jpg"]} tooltip={plTip} onClick={movePL} />
        <ButtonGroup
          x={10}
          y={15}
          z={5}
          img={I["b_minimize_off.jpg"]}
          hover={I["b_minimize_hover.gif"]}
          down={I["b_minimize_down.jpg"]}
          map={round}
          elements={[{ color: "00ff00", tooltip: "Minimize", onClick: windowManager.minimize }]}
        />
        <ButtonGroup
          x={53}
          y={29}
          z={5}
          img={I["b_full_off.jpg"]}
          hover={I["b_full_hover.gif"]}
          down={I["b_full_down.jpg"]}
          map={M["b_23x23_clip.gif"]}
          elements={[{ color: "00ff00", tooltip: "Full Mode", onClick: windowManager.openSkinChooser }]}
        />
        <ButtonGroup
          x={85}
          y={47}
          z={5}
          img={I["b_close_off.jpg"]}
          hover={I["b_close_hover.gif"]}
          down={I["b_close_down.jpg"]}
          map={M["b_16x16_clip.gif"]}
          elements={[{ color: "00ff00", tooltip: "Close", onClick: windowManager.close }]}
        />
        {/* Repeat: under the ball until the drawer opens. */}
        <ButtonGroup
          x={10}
          y={85}
          z={5}
          img={I["b_repeat_off.jpg"]}
          down={I["b_repeat_on.jpg"]}
          map={round}
          elements={[
            {
              color: "00ff00",
              down: player.repeat,
              tooltip: player.repeat ? "Repeat Off" : "Repeat On",
              onClick: () => player.setRepeat(!player.repeat),
            },
          ]}
        />
        <CustomSlider
          x={81}
          y={94}
          z={100}
          img={I["progress_volume.gif"]}
          pos={P["progress_volume_map.gif"]}
          max={100}
          value={player.volume}
          onChange={(v) => player.setVolume(v)}
          tooltip="Volume Controls"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume + 5)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume - 5)
          }}
        />
      </Layer>

      {/* plbottom (z 50) */}
      <Layer x={plbottom.x} y={plbottom.y} z={50} w={217} h={139} moveMs={plbottom.ms}>
        <Clipped interactive img={I["plbottom.jpg"]} clip={I["plbottom_clip.gif"]} />
        <ImageButton x={147} y={0} z={60} img={I["plbottom_slidebutton.jpg"]} tooltip={plTip} onClick={movePL} />
        <ButtonGroup
          x={10}
          y={92}
          z={5}
          img={I["b_load_off.jpg"]}
          hover={I["b_load_hover.gif"]}
          down={I["b_load_down.jpg"]}
          map={round}
          elements={[{ color: "00ff00", tooltip: "Load Item", onClick: loadItem }]}
        />
        <ButtonGroup
          x={56}
          y={86}
          z={5}
          img={I["b_video_off.jpg"]}
          hover={I["b_video_hover.gif"]}
          down={I["b_video_down.jpg"]}
          map={M["b_27x27_clip.gif"]}
          elements={[{ color: "00ff00", tooltip: "Switch to Video Mode", onClick: onVideoMode }]}
        />
        {/* Shuffle: under the ball until the drawer opens. */}
        <ButtonGroup
          x={10}
          y={22}
          z={5}
          img={I["b_shuffle_off.jpg"]}
          down={I["b_shuffle_on.jpg"]}
          map={round}
          elements={[
            {
              color: "00ff00",
              down: player.shuffle,
              tooltip: player.shuffle ? "Shuffle Off" : "Shuffle On",
              onClick: () => player.setShuffle(!player.shuffle),
            },
          ]}
        />
        <CustomSlider
          x={81}
          y={32}
          z={100}
          img={I["progress_volume.gif"]}
          pos={P["progress_volume_map.gif"]}
          max={player.duration}
          value={player.position}
          onCommit={(v) => player.seek(v)}
          enabled={seekable}
          tooltip="Seek"
          onKeyDown={(e) => {
            if (!seekable) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(Math.max(0, player.position - 10))
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(player.duration, player.position + 10))
          }}
        />
      </Layer>

      {/* eqtop (z 50) */}
      <Layer x={eqtop.x} y={eqtop.y} z={50} w={137} h={96} moveMs={eqtop.ms}>
        <Clipped interactive img={I["eqtop.jpg"]} clip={I["eqtop_clip.gif"]} />
        <ImageButton x={10} y={76} z={60} img={I["eqtop_slidebutton.jpg"]} tooltip={eqTip} onClick={moveEQ} />
        {/* The visualization toggle: under the ball until the drawer opens. Its hover and
            pressed images (b_vis_*_hover / _down) were never wired. */}
        <ButtonGroup
          x={69}
          y={60}
          z={5}
          img={I["b_vis_off.jpg"]}
          down={I["b_vis_on.jpg"]}
          map={M["b_27x27_clip.gif"]}
          elements={[
            {
              color: "00ff00",
              down: shown.viseffects,
              tooltip: shown.viseffects ? "Visualization Off" : "Visualization On",
              onClick: Vistoggle,
            },
          ]}
        />
      </Layer>

      {/* eqbottom (z 50) */}
      <Layer x={eqbottom.x} y={eqbottom.y} z={50} w={137} h={97} moveMs={eqbottom.ms}>
        <Clipped interactive img={I["eqbottom.jpg"]} clip={I["eqbottom_clip.gif"]} />
        <ImageButton x={10} y={0} z={60} img={I["eqbottom_slidebutton.jpg"]} tooltip={eqTip} onClick={moveEQ} />
        {/* The designer's link: under the ball until the drawer opens. */}
        <ButtonGroup
          x={69}
          y={9}
          z={5}
          img={I["b_infinil_off.jpg"]}
          hover={I["b_infinil_hover.gif"]}
          down={I["b_infinil_down.jpg"]}
          map={M["b_27x27_clip.gif"]}
          elements={[
            {
              color: "00ff00",
              tooltip: "Visit Designer's Webpage",
              onClick: () => openExternal(INFINIL),
            },
          ]}
        />
      </Layer>

      {/* main (z 100): the pod and the nucleus */}
      <Layer z={100} w={405} h={417}>
        <Clipped interactive z={1} img={I["base.jpg"]} clip={I["base_clip.gif"]} />
        {/* Port addition: the nucleus toggles the album window (the visualization, when shown
            over it, keeps its own click). */}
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
          style={{
            position: "absolute",
            left: 106,
            top: 127,
            zIndex: 2,
            width: 164,
            height: 164,
            clipPath: "circle(82px at 82px 82px)",
            pointerEvents: "auto",
            cursor: "pointer",
          }}
        />
        {shown.viseffects && (
          <div
            title={`${vis.current.effect}: ${vis.current.preset}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={vis.next}
            style={{
              position: "absolute",
              left: 106,
              top: 127,
              zIndex: 200,
              width: 164,
              height: 164,
              // vis_clip.gif: everything but the 164 px disc is clipped (drawing and clicks).
              clipPath: "circle(82px at 82px 82px)",
              pointerEvents: "auto",
              cursor: "pointer",
            }}
          >
            <Visualizer w={164} h={164} preset={vis.index} playing={playing} />
          </div>
        )}
        <ButtonGroup
          x={147}
          y={85}
          z={5}
          img={I["b_play_off.jpg"]}
          hover={I["b_play_hover.gif"]}
          down={I["b_play_down.jpg"]}
          map={round}
          elements={[{ color: "00ff00", tooltip: "Play", onClick: player.play, enabled: !playing }]}
        />
        <ButtonGroup
          x={147}
          y={85}
          z={10}
          img={I["b_pause_off.jpg"]}
          hover={I["b_pause_hover.gif"]}
          down={I["b_pause_down.jpg"]}
          map={round}
          visible={playing}
          elements={[{ color: "00ff00", tooltip: "Pause", onClick: player.pause }]}
        />
        <ButtonGroup
          x={113}
          y={100}
          z={5}
          img={I["b_stop_off.jpg"]}
          hover={I["b_stop_hover.gif"]}
          down={I["b_stop_down.jpg"]}
          disabledImg={I["b_stop_nil.jpg"]}
          map={round}
          elements={[{ color: "00ff00", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable }]}
        />
        <ButtonGroup
          x={113}
          y={285}
          z={5}
          img={I["b_prev_off.jpg"]}
          hover={I["b_prev_hover.gif"]}
          down={I["b_prev_down.jpg"]}
          disabledImg={I["b_prev_nil.jpg"]}
          map={round}
          elements={[{ color: "00ff00", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist }]}
        />
        <ButtonGroup
          x={147}
          y={300}
          z={5}
          img={I["b_next_off.jpg"]}
          hover={I["b_next_hover.gif"]}
          down={I["b_next_down.jpg"]}
          disabledImg={I["b_next_nil.jpg"]}
          map={round}
          elements={[{ color: "00ff00", tooltip: "Next", onClick: player.next, enabled: !!player.playlist }]}
        />
      </Layer>
    </div>
  )
}
