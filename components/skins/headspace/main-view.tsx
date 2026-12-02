"use client"

// Headspace's one view (headspace.wms <view>, 760x394) with headspace.js ported function for
// function: the lime-green head, its speaker ears that slide out in 120 ms to reveal the EQ and
// playlist drawers, and the visualization chooser that drops out of the forehead bezel.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { showNow, useMover } from "@/components/wmp/motion"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { EqEar, PlEar } from "./drawers"

const I = assets.images
const M = assets.maps

// headspace.js globals.
const eqClosedPos = 207
const eqOpenedPos = 0
const plClosedPos = 277
const plOpenedPos = 488
const visClosedPos = 33
const visOpenedPos = 59
const speed = 120

/**
 * xEqTt / xPlTt / xVisTt: invisible TEXT elements the skin uses as a string table, the "open"
 * tooltip in toolTip and the "close" one in value.
 */
const xEqTt = { toolTip: "Open graphic equalizer controls", value: "Close graphic equalizer controls" }
const xPlTt = { toolTip: "Open playlist", value: "Close playlist" }
const xVisTt = { toolTip: "Open visualization chooser", value: "Close visualization chooser" }

export function MainView({
  windowManager,
  album,
  onToggleAlbum,
}: {
  windowManager: SkinProps["windowManager"]
  /** The album window is open; clicking the forehead screen toggles it. */
  album: boolean
  onToggleAlbum: () => void
}) {
  const player = usePlayer()
  const vis = useVisPreset()
  const script = useRef({ eqIsOpen: false, plIsOpen: false, visIsOpen: false, vidIsPlaying: false })

  const [eqEar, moveEqEar] = useMover(eqClosedPos, 86)
  const [plEar, movePlEar] = useMover(plClosedPos, 86)
  const [visDrop, moveVisDrop] = useMover(30, visClosedPos)
  const [shown, setShown] = useState({
    sEqView: false,
    bEqClose: false,
    pl: false,
    bPlClose: false,
    visDrop: false,
    /** Init() -> EndVideo(): visEffects.visible = true. Music never has video here. */
    visEffects: true,
  })
  const show = (patch: Partial<typeof shown>) => setShown((s) => ({ ...s, ...patch }))
  const [eqHandle, setEqHandle] = useState<"open" | "close">("open")
  const [plHandle, setPlHandle] = useState<"open" | "close">("open")
  const [tips, setTips] = useState({ eq: xEqTt.toolTip, pl: xPlTt.toolTip, vis: xVisTt.toolTip })

  // --- headspace.js, statement for statement -------------------------------------------------

  const ToggleEqView = () => {
    const s = script.current
    if (s.eqIsOpen) {
      moveEqEar(eqClosedPos, 86, speed, EqOnEndMove)
      setEqHandle("open")
      setTips((t) => ({ ...t, eq: xEqTt.toolTip }))
    } else {
      show({ sEqView: true, bEqClose: true })
      moveEqEar(eqOpenedPos, 86, speed, EqOnEndMove)
      setEqHandle("close")
      setTips((t) => ({ ...t, eq: xEqTt.value }))
    }
    s.eqIsOpen = !s.eqIsOpen
  }

  // TogglePlView() also sets view.width: 760 when opening, and PlOnEndMove() 549 after closing,
  // so the window is 760 wide at load and only narrows once the drawer has been opened and
  // closed. Nothing is drawn past 549 while the drawer is shut, so the port keeps the window at
  // 760 (resizing it would rescale the skin on narrow screens).
  const TogglePlView = () => {
    const s = script.current
    if (s.plIsOpen) {
      show({ pl: false })
      movePlEar(plClosedPos, 86, speed, PlOnEndMove)
      setPlHandle("open")
      // xPlTt.tooltip, lower-case: WMP's names are case-insensitive.
      setTips((t) => ({ ...t, pl: xPlTt.toolTip }))
    } else {
      show({ bPlClose: true })
      movePlEar(plOpenedPos, 86, speed, PlOnEndMove)
      setPlHandle("close")
      setTips((t) => ({ ...t, pl: xPlTt.value }))
    }
    s.plIsOpen = !s.plIsOpen
  }

  // ToggleVisView(): the chooser bar drops from under the top bezel into the screen. Both
  // branches set the orb's tooltip to xVisTt.value, so after the first click it says "Close
  // visualization chooser" for good.
  const ToggleVisView = () => {
    const s = script.current
    if (s.visIsOpen) {
      moveVisDrop(30, visClosedPos, speed, VisDropOnEndMove)
      setTips((t) => ({ ...t, vis: xVisTt.value }))
      s.visIsOpen = false
    } else if (!s.vidIsPlaying) {
      showNow(() => show({ visDrop: true }))
      moveVisDrop(30, visOpenedPos, speed, VisDropOnEndMove)
      setTips((t) => ({ ...t, vis: xVisTt.value }))
      s.visIsOpen = true
    }
  }

  function PlOnEndMove() {
    const open = script.current.plIsOpen
    show({ pl: open, bPlClose: open })
  }

  function EqOnEndMove() {
    const open = script.current.eqIsOpen
    show({ sEqView: open, bEqClose: open })
  }

  // VisDropOnEndMove(): hides the bar once it's back under the bezel. Its "if a video started
  // meanwhile, StartVideo()" branch never runs here: music plays as audio.
  function VisDropOnEndMove() {
    show({ visDrop: script.current.visIsOpen })
  }

  // --- elements ------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const canSkip = !!player.playlist
  const seekable = player.mediaOpen && player.duration > 0

  return (
    <div style={{ position: "relative", width: 760, height: 394 }}>
      {/* The ears (zIndex -1) slide out from behind the head. */}
      <EqEar
        pos={eqEar}
        handle={eqHandle}
        tooltip={tips.eq}
        contents={shown.sEqView}
        closeButton={shown.bEqClose}
        onToggle={ToggleEqView}
      />
      <PlEar
        pos={plEar}
        handle={plHandle}
        tooltip={tips.pl}
        contents={shown.pl}
        closeButton={shown.bPlClose}
        onToggle={TogglePlView}
      />

      {/* The head. Red outside it is clipped away; the magenta forehead is a hole the screen
          (zIndex -2) and the chooser bar (zIndex -1) show through. */}
      <Layer x={261} z={2} img={I["head.bmp"]} shaped>
        <ButtonGroup
          x={101}
          y={4}
          z={2}
          img={I["minimize_close_01_default.bmp"]}
          hover={I["minimize_close_02_rollover.bmp"]}
          down={I["minimize_close_03_down.bmp"]}
          disabledImg={I["minimize_close_04_disabled.bmp"]}
          map={M["minimize_close_map.bmp"]}
          elements={[
            { color: "ff00cc", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "cc0066", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
        <ButtonGroup
          x={48}
          y={31}
          z={2}
          img={I["play_controls_01_default.bmp"]}
          hover={I["play_controls_02_rollover.bmp"]}
          down={I["play_controls_03_down.bmp"]}
          disabledImg={I["play_controls_04_disabled.bmp"]}
          map={M["play_controls_map.bmp"]}
          elements={[
            { color: "ff0033", tooltip: "Previous", onClick: player.previous, enabled: canSkip },
            { color: "ffff00", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "00ff00", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "00ffff", tooltip: "Next", onClick: player.next, enabled: canSkip },
            { color: "0000ff", tooltip: tips.vis, onClick: ToggleVisView },
          ]}
        />
        <ImageButton
          x={74}
          y={32}
          z={3}
          img={I["pause_01_default.bmp"]}
          hover={I["pause_02_rollover.bmp"]}
          down={I["pause_03_down.bmp"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ImageButton
          x={15}
          y={214}
          z={2}
          img={I["eq_01_df.bmp"]}
          hover={I["eq_02_rv.bmp"]}
          down={I["eq_03_dwn.bmp"]}
          disabledImg={I["eq_04_dis.bmp"]}
          tooltip={tips.eq}
          onClick={ToggleEqView}
        />
        <ImageButton
          x={204}
          y={214}
          z={2}
          img={I["pl_01_df.bmp"]}
          hover={I["pl_02_rv.bmp"]}
          down={I["pl_03_dwn.bmp"]}
          disabledImg={I["pl_04_dis.bmp"]}
          tooltip={tips.pl}
          onClick={TogglePlView}
        />
        {/* Seek: the thumb follows playback; the purple foreground is the download progress
            (useForegroundProgress), which WMP reported as 100 % for anything already loaded.
            Drags only seek on release; the arrow keys seek 10 s at once. */}
        <WmpSlider
          x={39}
          y={223}
          z={2}
          background={I["progressbar.bmp"]}
          foreground={I["progressbar_foreground.bmp"]}
          tiled={false}
          progress={seekable ? 1 : 0}
          thumb={I["thumb_01_default.bmp"]}
          thumbHover={I["thumb_02_rollover.bmp"]}
          thumbDown={I["thumb_03_down.bmp"]}
          thumbSize="base"
          borderSize={9}
          max={player.duration}
          value={player.position}
          onCommit={player.seek}
          enabled={seekable}
          keys="none"
          onKeyDown={(e) => {
            if (!seekable || player.duration <= 0) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(Math.max(0, player.position - 10))
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(player.duration, player.position + 10))
          }}
          label="Seek"
          tooltip={(v) => (player.duration ? `${formatTime(v)} / ${formatTime(player.duration)}` : "Seek")}
        />
        <ImageButton
          x={101}
          y={232}
          z={2}
          img={I["themebutton_01_default.bmp"]}
          hover={I["themebutton_02_rollover.bmp"]}
          down={I["themebutton_03_down.bmp"]}
          tooltip="Return to Full Mode"
          onClick={windowManager.openSkinChooser}
        />

        {/* The screen (zIndex -2): vid_bkgd.bmp with its white top corners clipped away, which
            also rounds the visualization. It had no onClick; the skin shows no track name, so
            here a click shows and hides the album window. */}
        <Layer
          x={9}
          y={59}
          z={-2}
          w={216}
          h={158}
          img={I["vid_bkgd.bmp"]}
          style={{ clipPath: `path('${I["vid_bkgd.bmp"].region}')` }}
        >
          {shown.visEffects && (
            <div
              title={album ? "Hide Album Info" : "Show Album Info"}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onToggleAlbum}
              style={{ position: "absolute", left: 0, top: 0, pointerEvents: "auto", cursor: "pointer" }}
            >
              <Visualizer w={216} h={158} preset={vis.index} playing={playing} />
            </div>
          )}
        </Layer>

        {/* visDrop (zIndex -1): the chooser bar, previous / next and the preset title */}
        <Layer x={visDrop.x} y={visDrop.y} z={-1} moveMs={visDrop.ms} img={I["viz_drop.bmp"]} shaped visible={shown.visDrop}>
          <ImageButton
            x={9}
            y={3}
            z={1}
            img={I["viz_drop_l_01_default.bmp"]}
            hover={I["viz_drop_l_02_rollover.bmp"]}
            down={I["viz_drop_l_03_down.bmp"]}
            disabledImg={I["viz_drop_l_04_disabled.bmp"]}
            tooltip="Previous visualization"
            onClick={vis.previous}
          />
          <ImageButton
            x={135}
            y={3}
            z={1}
            img={I["viz_drop_r_01_default.bmp"]}
            hover={I["viz_drop_r_02_rollover.bmp"]}
            down={I["viz_drop_r_03_down.bmp"]}
            disabledImg={I["viz_drop_r_04_disabled.bmp"]}
            tooltip="Next visualization"
            onClick={vis.next}
          />
          <ImageButton
            x={157}
            y={8}
            z={1}
            img={I["viz_drop_x_01_default.bmp"]}
            hover={I["viz_drop_x_02_rollover.bmp"]}
            down={I["viz_drop_x_03_down.bmp"]}
            disabledImg={I["viz_drop_x_04_disabled.bmp"]}
            tooltip="Close visualization chooser"
            onClick={ToggleVisView}
          />
          {/* wmpprop:visEffects.currentPresetTitle, in TEXT's defaults (10 pt, black). */}
          <SkinText x={30} y={6} z={2} w={105} value={vis.current.preset} sizePt={10} color="#000000" align="center" />
        </Layer>
      </Layer>
    </div>
  )
}
