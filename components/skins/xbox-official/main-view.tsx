"use client"

// Official Xbox skin main window (xbox.wms <view id="mainBox">, 350x216): the console's "jewel"
// with a domed screen. The screen holds, back to front: the blurred green backdrop with the
// ambient nobang2.gif or a visualization, the EQ overlay, time / title / seek, the button row
// with the volume arc, and the glass bezel whose dome irises open at startup.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer, WMP_PLAY_STATE, type PlayState } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, Slider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import { useEqualizer } from "@/components/wmp/equalizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const P = assets.positions

/**
 * The X-key easter egg's page, http://www.xbox.com/downloads/wmskinee ("WM skin easter egg").
 * It was never archived with content, so this opens the Wayback capture list, which shows
 * the address existed.
 */
const WMSKINEE = "https://web.archive.org/web/2002*/xbox.com/downloads/wmskinee*"

/** The script's globals and the element properties it sets, as one immutable value. */
type Screen = {
  visStatus: number
  /** reverseA: the shutter is closed. */
  reverseA: boolean
  /** visAnimation.visible (nobang2.gif) */
  anim: boolean
  /** visEffects.visible */
  effects: boolean
  /** visButton.enabled */
  visEnabled: boolean
  /** visPrev / visNext .enabled */
  presetsEnabled: boolean
  /** visPrev / visNext moved up out of the bezel (moveTo 500 ms) */
  presetsUp: boolean
  visTip: string
  /** mainIntro.visible: the lit dome shown for the first 1.5 s */
  mainIntro: boolean
  /** introAnim.backgroundImage (a new key restarts it, as reassigning it did) */
  introGif: "intro_anim_rev.gif" | "intro_anim.gif"
  introKey: number
  /** introPNG.visible: the closed dome, under introAnim's GIF */
  introPNG: boolean
  /** plButton / eqButton .enabled */
  plEqEnabled: boolean
  reverseTip: string
}

// xbox.js, function for function. Each takes the state and returns the next one.

function disableVis(s: Screen): Screen {
  return { ...s, anim: false, effects: false, visEnabled: false, presetsEnabled: false, presetsUp: false }
}

function shuffVis(s: Screen): Screen {
  switch (s.visStatus) {
    case 1:
      return { ...s, anim: true, effects: false, presetsEnabled: false, visStatus: 1, visTip: "Vis Effects - Click to change" }
    case 2:
      return { ...s, anim: false, effects: true, presetsEnabled: true, presetsUp: true, visStatus: 2, visTip: "Hide Vis Effects" }
    case 3:
      return {
        ...s,
        anim: false,
        effects: false,
        presetsEnabled: false,
        visEnabled: true,
        visStatus: 0,
        presetsUp: false,
        visTip: "Vis Effects  - Click to change",
      }
  }
  // visStatus 0 (screen off): no case matches, nothing changes.
  return s
}

function visChooserPre(s: Screen): Screen {
  return { ...shuffVis(s), visEnabled: true }
}

/**
 * onPlayStateChange(). Audio never opens the video window, so it starts with visChooserPre().
 * hideVideo() refers to elements of the video window, which don't exist in this view's script
 * scope: it throws and silently ends the handler. That's why the screen goes blank (not to the
 * ambient animation) whenever nothing is playing.
 */
function onPlayStateChange(s: Screen, playState: PlayState, stopAvailable: boolean): Screen {
  s = visChooserPre(s)
  switch (WMP_PLAY_STATE[playState]) {
    case 1:
    case 6:
    case 7:
    case 8:
      return disableVis(s) // then hideVideo() throws
    case 2:
      s = { ...s, visEnabled: false }
      break
  }
  if (!stopAvailable) return disableVis(s) // hideVideo() throws again before shuffVis()
  return s // updateMetadata() is derived from the player at render
}

const INITIAL: Screen = {
  visStatus: 1,
  reverseA: false,
  anim: false,
  effects: false,
  visEnabled: true,
  presetsEnabled: false,
  presetsUp: false,
  visTip: "Vis Effects - Click to change",
  mainIntro: true,
  // introAnim is visible from the start (its visible="false" is misspelled "visilble"), so the
  // closing GIF plays unseen under the lit dome until pullAnimation() swaps it.
  introGif: "intro_anim_rev.gif",
  introKey: 0,
  introPNG: false,
  plEqEnabled: true,
  reverseTip: "Close Shutter",
}

const EQ_X = [26, 39, 51, 63, 76, 88, 101, 113, 125, 138]
const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  eqViewer: boolean
  setEqViewer: (on: boolean) => void
  togglePL: () => void
  toggleContent: () => void
  openLibrary: () => void
  /** The album window (not in the original): the scrolling title toggles it. */
  album: boolean
  toggleAlbum: () => void
}

export function MainView({
  windowManager,
  eqViewer,
  setEqViewer,
  togglePL,
  toggleContent,
  openLibrary,
  album,
  toggleAlbum,
}: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const eq = useEqualizer()
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // mainLoader(): loadPrefs() runs shuffVis() (visStatus always starts at 1: it's saved on
  // close but never read back), then onPlayStateChange().
  const [screen, setScreen] = useState<Screen>(() => onPlayStateChange(shuffVis(INITIAL), player.playState, stopAvailable))

  // <player PlayState_onchange / OpenState_onchange="onPlayStateChange()">
  const stateKey = `${player.playState}|${player.mediaOpen}`
  const [seenKey, setSeenKey] = useState(stateKey)
  if (seenKey !== stateKey) {
    setSeenKey(stateKey)
    setScreen((s) => onPlayStateChange(s, player.playState, stopAvailable))
  }

  // setTrigger(): animTrigger.moveTo(102, 100, 1500), a hidden 1x1 subview moved 2 px purely
  // as a 1.5 s timer. Its onEndMove, pullAnimation(), drops the lit dome and irises it open.
  useEffect(() => {
    const id = window.setTimeout(
      () => setScreen((s) => ({ ...s, mainIntro: false, introGif: "intro_anim.gif", introKey: s.introKey + 1 })),
      1500,
    )
    return () => window.clearTimeout(id)
  }, [])

  // showEQ(): the EQ overlays the display, and the vis button becomes "close the EQ".
  const showEQ = () => setEqViewer(!eqViewer)

  // reverseAnim(): the little green LED under the X logo closes / reopens the dome.
  const reverseAnim = () => {
    if (!screen.reverseA) {
      setScreen((s) => ({
        ...disableVis(s),
        introGif: "intro_anim_rev.gif",
        introKey: s.introKey + 1,
        reverseTip: "Open Shutter",
        introPNG: true,
        plEqEnabled: false,
        reverseA: true,
      }))
      // if(eqViewer = eqViewer) showEQ(): an assignment as the test, so an open EQ closes.
      if (eqViewer) showEQ()
    } else {
      setScreen((s) =>
        onPlayStateChange(
          {
            ...s,
            introGif: "intro_anim.gif",
            introKey: s.introKey + 1,
            reverseTip: "Close Shutter",
            introPNG: false,
            plEqEnabled: true,
            reverseA: false,
          },
          player.playState,
          stopAvailable,
        ),
      )
    }
  }

  // ---- THE X EASTER EGG ---------------------------------------------------------------------
  // WMP hands every handler one shared `event` object whose keyCode sticks until the next key
  // event; mouse events don't touch it. The X logo runs pressButton(event) on mouse over, mouse
  // move and key down, and launches the secret page when keyCode is 88 ('X') or 120 (meant as
  // 'x', but in keydown terms that's F9). The view timer, every 400 ms, runs resetCode(), which
  // writes 65 ('A') into it. So: press X, then move onto the logo before the next tick; or focus
  // the logo (click it) and press X or F9.
  const event = useRef({ keycode: 0 })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      event.current.keycode = e.keyCode // WMP's keyCode: virtual-key codes, as in the DOM
    }
    window.addEventListener("keydown", onKey, true)
    return () => window.removeEventListener("keydown", onKey, true)
  }, [])
  // mainBox timerInterval="400" onTimer="resetCode()"
  useViewTimer(400, () => {
    event.current.keycode = 65
  })
  const pressButton = (keycode: number) => {
    switch (keycode) {
      case 88:
      case 120:
        openExternal(WMSKINEE)
        // Every mouse-move event re-ran this in WMP until the next tick; once is enough here.
        event.current.keycode = 65
        break
    }
  }

  const metadata =
    player.mediaOpen && player.current
      ? [player.status, player.current.artist.name, player.current.song.title].filter(Boolean).join(" - ")
      : ""
  const hasPlaylist = !!player.playlist

  return (
    <div style={{ position: "relative", width: 350, height: 216 }}>
      {/* mainBack (z 1): the shell, window buttons and the X logo */}
      <Layer z={1} img={I["main.png"]} shaped>
        {/* min / full / close: image and hoverImage are swapped in the .wms, so the glow-up GIF
            is the hover. minButton's downImage is misspelled "donwImage", so it has none. */}
        <ImageButton x={169} y={9} img={I["min_hov.gif"]} hover={I["min_no.gif"]} tooltip="Minimize" onClick={windowManager.minimize} />
        <ImageButton
          x={195}
          y={9}
          img={I["full_hov.gif"]}
          hover={I["full_no.gif"]}
          down={I["full_do.gif"]}
          tooltip="Return To Full Mode"
          onClick={windowManager.openSkinChooser}
        />
        <ImageButton
          x={219}
          y={9}
          img={I["close_hov.gif"]}
          hover={I["close_no.gif"]}
          down={I["close_do.gif"]}
          tooltip="Close"
          onClick={windowManager.close}
        />

        <div
          onPointerOver={() => pressButton(event.current.keycode)}
          onPointerMove={() => pressButton(event.current.keycode)}
          onKeyDown={(e) => pressButton(e.keyCode)}
          style={{ position: "absolute", left: 37, top: 99, width: 68, height: 56, pointerEvents: "none" }}
        >
          <ImageButton
            img={I["x_pulse.png"]}
            hover={I["x_pulse.gif"]}
            down={I["x_pulse_hov.gif"]}
            tooltip="XBOX Info"
            onClick={toggleContent}
          />
        </div>
      </Layer>

      {/* The shutter LED (z 150), sticky */}
      <Layer x={102} y={149} z={150} w={20} h={20}>
        <ImageButton
          img={I["reverse_no.png"]}
          hover={I["reverse_hov.png"]}
          down={I["reverse_do.png"]}
          hoverDown={I["reverse_hov.png"]}
          isDown={screen.reverseA}
          tooltip={screen.reverseTip}
          downTooltip="Open Shutter"
          onClick={reverseAnim}
        />
      </Layer>

      {/* Transport blade (z 2): pause covers play while playing */}
      <Layer x={46} y={165} z={2} w={214} h={37}>
        <ButtonGroup
          z={3}
          img={I["up.gif"]}
          hover={I["hover.gif"]}
          down={I["down.gif"]}
          map={M["bt_map.png"]}
          elements={[
            { color: "9900ff", tooltip: "Play", enabled: !playing, onClick: player.play },
            { color: "9900cc", tooltip: "Stop", enabled: stopAvailable, onClick: player.stop },
            { color: "990066", tooltip: "Open File", onClick: openLibrary },
            { color: "990033", tooltip: "Previous", enabled: hasPlaylist, onClick: player.previous },
            { color: "993300", tooltip: "Next", enabled: hasPlaylist, onClick: player.next },
          ]}
        />
        <ImageButton
          z={4}
          img={I["pause_no.gif"]}
          hover={I["pause_hov.gif"]}
          down={I["pause_do.gif"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
      </Layer>
      <Layer x={207} y={180} z={50} img={I["min_patch.png"]} passThrough />

      {/* backAnimation (z 4): backdrop, ambient animation, visualization */}
      <Layer x={127} y={75} z={4} img={I["screen_back_blur.jpg"]}>
        <Layer z={5} img={I["nobang2.gif"]} visible={screen.anim} />
        {screen.effects && (
          <div style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "auto" }}>
            <Visualizer w={169} h={69} preset={vis.index} playing={playing} />
          </div>
        )}
      </Layer>

      {/* eqBack (z 6) */}
      <Layer x={127} y={77} z={6} img={I["eq_back.png"]} visible={eqViewer}>
        <ImageButton
          x={9}
          y={25}
          img={I["eq_prev_no.gif"]}
          hover={I["eq_prev_hov.gif"]}
          down={I["eq_prev_do.gif"]}
          tooltip="Previous EQ Preset"
          onClick={eq.previousPreset}
        />
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={EQ_X[i]}
            y={10}
            w={10}
            h={42}
            direction="vertical"
            thumb={I["thumb.png"]}
            thumbHover={I["thumb2.png"]}
            borderSize={4}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}
        <SkinText x={59} y={53} z={50} w={55} value={eq.presetTitle} font="Verdana" sizePt={7} color="#73cc00" align="center" passThrough />
        <ImageButton
          x={148}
          y={25}
          img={I["eq_next_no.gif"]}
          hover={I["eq_next_hov.gif"]}
          down={I["eq_next_do.gif"]}
          tooltip="Next EQ Preset"
          onClick={eq.nextPreset}
        />
      </Layer>

      {/* time_meta_back (z 11): time, scrolling title, seek */}
      <Layer x={124} y={49} z={11} img={I["time_meta_back.png"]} shaped>
        <SkinText
          x={37}
          y={13}
          z={19}
          w={110}
          h={10}
          value={metadata}
          font="Arial"
          sizePt={7}
          bold
          color="#9ef161"
          align="center"
          scrolling
          scrollDelay={7}
          scrollAmount={1}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={toggleAlbum}
        />
        <SkinText
          x={72}
          y={2}
          z={19}
          w={50}
          value={stopAvailable ? formatTime(player.position) : ""}
          font="Verdana"
          sizePt={8}
          bold
          color="#9ef161"
          align="center"
          passThrough
        />
        <CustomSlider
          x={26}
          y={23}
          z={10}
          img={I["seek.png"]}
          pos={P["seek_map.gif"]}
          max={player.duration}
          value={player.position}
          tooltip="Seek"
          enabled={player.mediaOpen && player.duration > 0}
          onCommit={(v) => player.seek(v)}
          onKeyDown={(e) => {
            // seekUpDown(): ±10 s, except that from 900 s on, Right jumps straight to 1000 s.
            if (e.key === "ArrowRight") player.seek(player.position < 900 ? player.position + 10 : 1000)
            if (e.key === "ArrowLeft") player.seek(player.position > 10 ? player.position - 10 : 0)
          }}
        />
      </Layer>

      {/* screen_buttons_back (z 12). Controls are clipped to it, so the vis preset buttons hide
          in the bezel until vis mode slides them up 20 px. */}
      <Layer x={124} y={125} z={12} img={I["screen_buttons_back.png"]} shaped style={{ overflow: "hidden" }}>
        <CustomSlider
          x={5}
          y={-4}
          z={10}
          img={I["vol.png"]}
          pos={P["vol_map.gif"]}
          max={100}
          value={player.volume}
          tooltip="Volume"
          onChange={(v) => player.setVolume(v)}
          onKeyDown={(e) => {
            // volUpDown(): Right / Left ±5.
            if (e.key === "ArrowRight") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            if (e.key === "ArrowLeft") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
          }}
        />
        <Layer x={32} y={screen.presetsUp ? 21 : 41} z={14} w={17} h={13} moveMs={500}>
          <ImageButton
            img={I["vis_prev_no.gif"]}
            hover={I["vis_prev_hov.gif"]}
            down={I["vis_prev_do.gif"]}
            enabled={screen.presetsEnabled}
            tooltip="Previous Vis Preset"
            onClick={vis.previous}
          />
        </Layer>
        <ImageButton
          x={56}
          y={22}
          z={14}
          img={I["eq_no.gif"]}
          hover={I["eq_hov.gif"]}
          down={I["eq_do.gif"]}
          enabled={screen.plEqEnabled}
          tooltip={eqViewer ? "Hide Equalizer" : "Show Equalizer"}
          onClick={showEQ}
        />
        {/* visButton / visButtonEQKiller: image and hoverImage swapped in the .wms here too.
            shuffVis(visStatus++): the global goes up first, so 1 → 2 (visualization),
            2 → 3 (off, stored as 0), 0 → 1 (ambient animation). */}
        <ImageButton
          x={84}
          y={23}
          z={14}
          img={I["vis_hov.gif"]}
          hover={I["vis_no.gif"]}
          down={I["vis_do.gif"]}
          visible={!eqViewer}
          enabled={screen.visEnabled}
          tooltip={screen.visTip}
          onClick={() => setScreen((s) => shuffVis({ ...s, visStatus: s.visStatus + 1 }))}
        />
        <ImageButton
          x={84}
          y={23}
          z={14}
          img={I["vis_hov.gif"]}
          hover={I["vis_no.gif"]}
          down={I["vis_do.gif"]}
          visible={eqViewer}
          tooltip="Vis Effects"
          onClick={showEQ}
        />
        <ImageButton
          x={113}
          y={22}
          z={14}
          img={I["pl_no.gif"]}
          hover={I["pl_hov.gif"]}
          down={I["pl_do.gif"]}
          enabled={screen.plEqEnabled}
          tooltip="Playlist"
          onClick={togglePL}
        />
        <Layer x={142} y={screen.presetsUp ? 20 : 40} z={14} w={17} h={13} moveMs={500}>
          <ImageButton
            img={I["vis_next_no.gif"]}
            hover={I["vis_next_hov.gif"]}
            down={I["vis_next_do.gif"]}
            enabled={screen.presetsEnabled}
            tooltip="Next Vis Preset"
            onClick={vis.next}
          />
        </Layer>
      </Layer>

      {/* screenCover (z 20, passThrough): the glass bezel. Its child subviews have lower zIndexes,
          so they draw under its picture: the lit dome, and introAnim with the closed dome
          (introPNG) under its GIF. Both GIFs end on a transparent frame. */}
      <Layer x={124} y={49} z={20} w={175} h={121}>
        <Layer x={2} w={173} h={121}>
          {screen.introPNG && <Picture img={I["intro_anim.png"]} style={{ position: "absolute", pointerEvents: "auto" }} />}
          <Picture key={screen.introKey} img={I[screen.introGif]} style={{ position: "absolute" }} />
        </Layer>
        <Layer x={2} img={I["intro_anim.png"]} visible={screen.mainIntro} />
        <Layer img={I["screen_cover.png"]} passThrough />
      </Layer>
    </div>
  )
}
