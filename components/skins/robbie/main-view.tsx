"use client"

// Robbie's one view (robbie.wms <view id="Robbie">, 673x419) with robbie.js ported function for
// function. The head is two "doors" over a 40-px control panel; each ear is the front of a
// drawer: the left one pulls out the equalizer and playlist plate, the right one the screen. The
// doors jump 20 px apart (no animation), the drawers slide for 500 ms.
//
// The script's errors are part of the skin: WMP swallowed a JScript error and the handler simply
// stopped there. They're modelled as a thrown JScriptError, caught per handler (wmpHandler).

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { formatTime, usePlayer, WMP_PLAY_STATE } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ptToPx } from "@/components/wmp/geometry"
import { zeroCs } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openExternal } from "@/components/wmp/links"
import { useMover } from "@/components/wmp/motion"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText, WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const ID = assets.id
const I = assets.images
const M = assets.maps

// res://wmploc.dll/RT_TEXT/#132.
const psPlaying = 3

/** The panel's hover GIFs: 4 frames of 0 cs, looping, which WMP showed for its minimum ~47 ms each. */
const OVER = {
  open: zeroCs(I["open_over.gif"]),
  play: zeroCs(I["play_over.gif"]),
  pause: zeroCs(I["pause_over.gif"]),
  stop: zeroCs(I["stop_over.gif"]),
  rw: zeroCs(I["rw_over.gif"]),
  next: zeroCs(I["next_over.gif"]),
  prev: zeroCs(I["prev_over.gif"]),
  vis: zeroCs(I["vis_over.gif"]),
  pl: zeroCs(I["pl_over.gif"]),
}

const BANDS = ["31", "62", "125", "250", "500", "1K", "2K", "4K", "8K", "16K"]
const ARIAL_7 = { font: "Arial", sizePt: 7, color: "#FFFFFF" } as const

/** A JScript runtime error ("'x' is undefined"). WMP swallowed it, ending the handler right there. */
class JScriptError extends Error {}

/** Runs `fn` as a WMP event handler does: a script error stops it silently. */
function wmpHandler(fn: () => void) {
  try {
    fn()
  } catch (e) {
    if (!(e instanceof JScriptError)) throw e
  }
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the track name on the screen toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  // effects.currentEffectType / currentPreset = mediacenter.*: the app-wide preset.
  const vis = useVisPreset()

  // robbie.js globals.
  const script = useRef({ bDoorsOpen: false, bLeftEarOpen: false, bRightEarOpen: false })
  /** The player as the script reads it (player.*), up to date inside onEndMove timers. */
  const live = useRef(player)
  useEffect(() => {
    live.current = player
  })

  // left_door.left / right_door.left: assigned, never animated.
  const [doors, setDoors] = useState({ left: 224, right: 319 })
  const [leftEar, leftEarMoveTo, , leftEarJump] = useMover(190, 0)
  const [rightEar, rightEarMoveTo, rightEarAt, rightEarJump] = useMover(211, 0)
  /** operateDoorsL and operateDoorsR: the script always sets both the same. */
  const [eyes, setEyes] = useState({ down: false, downToolTip: "Open Control Panel" })
  /** pl_view, visavid and effects .visible (video stays hidden: music has no picture). */
  const [shown, setShown] = useState({ pl_view: false, visavid: false, effects: false })
  const show = (patch: Partial<typeof shown>) => setShown((s) => ({ ...s, ...patch }))
  /**
   * The .enabled the script assigns: `open` (enableMidControls), the left drawer's controls
   * (enableLeftControls) and the right drawer's (enableRightControls). Elements start enabled.
   */
  const [enabled, setEnabled] = useState({ open: true, left: true, right: true })
  const [tips, setTips] = useState({ PL: "Open Playlist", vis: "Open Visualization / Video" })
  /** repeat.down / shuffle.down: getMode() once at load, then the sticky toggle and enableRightControls(). */
  const [modes, setModes] = useState(() => ({ repeat: player.repeat, shuffle: player.shuffle }))
  /** media_name.value and .scrolling, assigned by playStateChange() (empty until then). */
  const [mediaName, setMediaName] = useState({ value: "", scrolling: false })

  // --- robbie.js, statement for statement ----------------------------------------------------

  function init() {
    if (loadPref(ID, "DoorsOpen", "") === "True") {
      moveDoors() // ...whose enableMidControls() throws: a head saved open comes back without its ears
    }
    if (loadPref(ID, "LeftOpen", "") === "True") {
      moveLeftEar()
    }
    if (loadPref(ID, "RightOpen", "") === "True") {
      moveRightEar()
    }
    // player.settings.setMode('loop', down): `down` only exists in a button's own handlers.
    // (WMP keeps loop and shuffle itself, so nothing is lost.)
    if (loadPref(ID, "Repeat", "") === "True") {
      throw new JScriptError("'down' is undefined")
    }
    if (loadPref(ID, "Shuffle", "") === "True") {
      throw new JScriptError("'down' is undefined")
    }
    // effects.currentEffectType = mediacenter.effectType; effects.currentPreset = mediacenter.effectPreset:
    // useVisPreset() is that global.

    enableLeftControls()
    enableMidControls() // throws, every time: the next two never run at load
    enableRightControls()

    playStateChange()
  }

  // onClose. Booleans saved as WMP's "True" / "False" (init compares with 'True').
  function savePreferences() {
    const s = script.current
    const str = (b: boolean) => (b ? "True" : "False")
    savePref(ID, "DoorsOpen", str(s.bDoorsOpen))
    savePref(ID, "LeftOpen", str(s.bLeftEarOpen))
    savePref(ID, "RightOpen", str(s.bRightEarOpen))
    savePref(ID, "Repeat", str(live.current.repeat))
    savePref(ID, "Shuffle", str(live.current.shuffle))
    // mediacenter.effectType / effectPreset = effects.*: already the global preset.
  }

  // The eyes: the head's halves (and any ear that is out) jump 20 px apart or back together.
  function moveDoors() {
    const s = script.current
    if (s.bDoorsOpen) {
      if (s.bLeftEarOpen) {
        leftEarJump(20)
      } else {
        leftEarJump(190)
      }

      if (s.bRightEarOpen) {
        rightEarJump(415)
      } else {
        rightEarJump(211)
      }
      setDoors({ left: 224, right: 319 })

      setEyes({ downToolTip: "Open Control Panel", down: false })

      s.bDoorsOpen = false
    } else {
      if (s.bLeftEarOpen) {
        leftEarJump(0)
      } else {
        leftEarJump(170)
      }

      if (s.bRightEarOpen) {
        rightEarJump(435)
      } else {
        rightEarJump(231)
      }
      setDoors({ left: 204, right: 339 })

      setEyes({ downToolTip: "Close Control Panel", down: true })

      s.bDoorsOpen = true
    }
    enableMidControls()
  }

  // "couldn't seem to disable groups of control... say a complete subview"
  function enableMidControls() {
    const on = script.current.bDoorsOpen
    setEnabled((e) => ({ ...e, open: on }))
    // hypnosis.enabled = bDoorsOpen: there is no element "hypnosis" any more (v1.1 redrew the
    // panel and RW took the old logo button's place), so this throws, and play, pause, stop, RW,
    // next, prev, vis and PL are never disabled.
    throw new JScriptError("'hypnosis' is undefined")
  }

  function enableLeftControls() {
    // eq1..eq10, eq_close, preset_prev, eq_curpreset, preset_next, eq_reset, playlist
    const on = script.current.bLeftEarOpen
    setEnabled((e) => ({ ...e, left: on }))
  }

  function enableRightControls() {
    // visavid (a subview has no `enabled`; assumed not to throw), close_screen, repeat, shuffle,
    // playback_slider
    const on = script.current.bRightEarOpen
    setEnabled((e) => ({ ...e, right: on }))

    if (live.current.repeat) {
      setModes((m) => ({ ...m, repeat: true }))
    }
    if (live.current.shuffle) {
      setModes((m) => ({ ...m, shuffle: true }))
    }
  }

  // Hovering either eye with the head shut holds both eyes down, so both turn red together (and
  // the eyes' only tooltip, a downToolTip, shows).
  function eyesOver() {
    if (!script.current.bDoorsOpen) {
      setEyes((e) => ({ ...e, down: true }))
    }
  }

  function eyesOut() {
    if (!script.current.bDoorsOpen) {
      setEyes((e) => ({ ...e, down: false }))
    }
  }

  // The left drawer flips its flag as it starts moving (unlike the right one).
  function moveLeftEar() {
    const s = script.current
    if (s.bDoorsOpen) {
      if (s.bLeftEarOpen) {
        //close
        leftEarMoveTo(170, 0, 500, leftEarOnEndMove)
        s.bLeftEarOpen = false
        showPlaylist()
        setTips((t) => ({ ...t, PL: "Open Playlist / Equalizer" }))
      } else {
        leftEarMoveTo(0, 0, 500, leftEarOnEndMove)
        s.bLeftEarOpen = true
        setTips((t) => ({ ...t, PL: "Close Playlist / Equalizer" }))
      }
    } else {
      // open
      if (s.bLeftEarOpen) {
        leftEarMoveTo(190, 0, 500, leftEarOnEndMove)
        s.bLeftEarOpen = false
        showPlaylist()
        setTips((t) => ({ ...t, PL: "Open Playlist / Equalizer" }))
      } else {
        leftEarMoveTo(20, 0, 500, leftEarOnEndMove)
        s.bLeftEarOpen = true
        setTips((t) => ({ ...t, PL: "Close Playlist / Equalizer" }))
      }
    }
    enableLeftControls()
  }

  // The right drawer decides by bRightEarOpen, which only setRightEarState() (its onEndMove)
  // updates: a second click mid-slide repeats the same move.
  function moveRightEar() {
    const s = script.current
    if (s.bDoorsOpen) {
      if (s.bRightEarOpen) {
        show({ visavid: false, effects: false })
        rightEarMoveTo(231, 0, 500, rightEarOnEndMove)
        setTips((t) => ({ ...t, vis: "Open Visualization / Video" }))
      } else {
        rightEarMoveTo(435, 0, 500, rightEarOnEndMove)
        setTips((t) => ({ ...t, vis: "Close Visualization / Video" }))
      }
    } else {
      if (s.bRightEarOpen) {
        show({ visavid: false, effects: false })
        rightEarMoveTo(211, 0, 500, rightEarOnEndMove)
        setTips((t) => ({ ...t, vis: "Open Visualization / Video" }))
      } else {
        rightEarMoveTo(415, 0, 500, rightEarOnEndMove)
        setTips((t) => ({ ...t, vis: "Close Visualization / Video" }))
      }
    }
  }

  function openStateChange() {
    if (live.current.mediaOpen && script.current.bRightEarOpen) {
      // video.visible = (ImageSourceWidth > 0): never, music plays as audio.
      show({ effects: true })
    }
  }

  function playStateChange() {
    const p = live.current
    // Playing / buffering / waiting / connecting a video with the screen shut -> moveRightEar():
    // never, the media here has no picture.

    // Display status //
    if (WMP_PLAY_STATE[p.playState] === psPlaying) {
      // textwidth_onchange sets scrolling = (textwidth > width) first; this overrides it.
      setMediaName({ value: p.current?.song.title ?? "", scrolling: true })
    } else {
      setMediaName({ value: p.status, scrolling: false })
    }
  }

  // right_ear's onEndMove: where the ear stopped decides whether it's open.
  function setRightEarState() {
    const s = script.current
    const left = rightEarAt().x
    if (left === 435 || left === 415) {
      s.bRightEarOpen = true
      showVisuals()
    } else {
      s.bRightEarOpen = false
    }

    enableRightControls()
  }

  // showVideo() (the video's onVideoStart: opens the head and the screen) never runs here.

  function showVisuals() {
    // no movement
    if (script.current.bRightEarOpen) {
      show({ visavid: true, effects: true })
    } else {
      show({ visavid: false, effects: false })
    }
  }

  function showPlaylist() {
    show({ pl_view: script.current.bLeftEarOpen })
  }

  const leftEarOnEndMove = () => wmpHandler(showPlaylist)
  const rightEarOnEndMove = () => wmpHandler(setRightEarState)

  /**
   * Port addition: "Open File" (theme.openDialog) opens the library instead, sliding the left
   * drawer out if it's shut.
   */
  const openLibrary = () => {
    if (!script.current.bLeftEarOpen) wmpHandler(moveLeftEar)
  }

  // --- view and player events ----------------------------------------------------------------

  const handlers = useRef({ init, savePreferences, openStateChange, playStateChange })
  useEffect(() => {
    handlers.current = { init, savePreferences, openStateChange, playStateChange }
  })

  // onLoad="init();" (once: React's dev remount must not run it twice) and
  // onClose="savePreferences();" (closing the skin, or leaving the page).
  const loaded = useRef(false)
  useEffect(() => {
    const h = handlers.current
    if (!loaded.current) {
      loaded.current = true
      wmpHandler(h.init)
    }
    const onHide = () => handlers.current.savePreferences()
    window.addEventListener("pagehide", onHide)
    return () => {
      window.removeEventListener("pagehide", onHide)
      handlers.current.savePreferences()
    }
  }, [])

  // OpenState_onchange / PlayState_onchange. WMP fires neither when the skin loads.
  const songId = player.mediaOpen ? (player.current?.song.id ?? "") : ""
  const seen = useRef({ playState: player.playState, songId })
  useEffect(() => {
    const was = seen.current
    seen.current = { playState: player.playState, songId }
    if (songId && was.songId !== songId) wmpHandler(handlers.current.openStateChange)
    if (was.playState !== player.playState) wmpHandler(handlers.current.playStateChange)
  }, [player.playState, songId])

  // --- elements ------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const canSkip = !!player.playlist
  const L = enabled.left
  const R = enabled.right

  // sticky: `down` flips before onClick="player.settings.setMode('loop', down)".
  const toggleRepeat = () => {
    const down = !modes.repeat
    setModes((m) => ({ ...m, repeat: down }))
    player.setRepeat(down)
  }
  const toggleShuffle = () => {
    const down = !modes.shuffle
    setModes((m) => ({ ...m, shuffle: down }))
    player.setShuffle(down)
  }

  // A pressed button without a downImage shows its hover art (see the spec's Port notes), which
  // is what turns both eyes red while they're held down.
  const eye = (side: "left" | "right") => {
    const img = I[`${side}_eye.bmp`]
    const lit = I[`${side}_eye_h.bmp`]
    return (
      <ImageButton
        img={img}
        hover={lit}
        down={lit}
        isDown={eyes.down}
        downTooltip={eyes.downToolTip}
        onClick={() => wmpHandler(moveDoors)}
        onHover={eyesOver}
        onLeave={eyesOut}
      />
    )
  }

  return (
    <div style={{ position: "relative", width: 673, height: 419 }}>
      {/* right_ear (z 50): the screen drawer. The screen (z 40, below its parent) is drawn under
          the ear's picture. */}
      <Layer x={rightEar.x} y={rightEar.y} moveMs={rightEar.ms} z={50} w={238} h={419}>
        <Layer y={85} z={0} img={I["screen.bmp"]}>
          {/* visavid: black, shown once the screen has slid out; effects inside. A click is the
              next preset; double-click calls visEffects.settings() on an element that doesn't
              exist (it's `effects`), so the second click of a double-click does nothing. */}
          <Layer x={4} y={12} z={1} w={175} h={144} visible={shown.visavid} style={{ background: "#000000" }}>
            {shown.effects && (
              <div
                title={`${vis.current.effect}: ${vis.current.preset}`}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  if (e.detail % 2 === 1) vis.next()
                }}
                style={{ position: "absolute", inset: 0, cursor: "pointer", pointerEvents: "auto" }}
              >
                <Visualizer w={175} h={144} preset={vis.index} playing={playing} />
              </div>
            )}
          </Layer>

          <ImageButton
            x={179}
            y={70}
            z={1}
            img={I["screen_close.gif"]}
            hover={I["screen_close_over.gif"]}
            down={I["screen_close_over.gif"]}
            enabled={R}
            tooltip="Close"
            onClick={() => wmpHandler(moveRightEar)}
          />
          <ImageButton
            x={179}
            y={117}
            z={1}
            img={I["screen_repeat.gif"]}
            down={I["screen_repeat_over.gif"]}
            isDown={modes.repeat}
            enabled={R}
            tooltip="Repeat mode ON"
            downTooltip="Reapeat mode OFF"
            onClick={toggleRepeat}
          />
          <ImageButton
            x={179}
            y={138}
            z={1}
            img={I["screen_shuffle.gif"]}
            down={I["screen_shuffle_over.gif"]}
            isDown={modes.shuffle}
            enabled={R}
            tooltip="Shuffle mode ON"
            downTooltip="Shuffle mode OFF"
            onClick={toggleShuffle}
          />

          {/* media_name: the track name while playing (always scrolling), else the status. */}
          {mediaName.scrolling ? (
            <NameMarquee key={mediaName.value} x={8} y={161} w={84} h={12} value={mediaName.value} />
          ) : (
            <WmpText x={8} y={161} z={1} w={84} h={12} value={mediaName.value} tooltip="" {...ARIAL_7} />
          )}
          {/* The (disabled) name box shows and hides the album window. */}
          <div
            role="button"
            tabIndex={R ? 0 : -1}
            aria-label={album ? "Hide Album Info" : "Show Album Info"}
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
            style={{ position: "absolute", left: 8, top: 161, width: 84, height: 12, zIndex: 2, cursor: "pointer", pointerEvents: "auto" }}
          />
          <SkinText
            x={130}
            y={161}
            z={1}
            w={46}
            h={12}
            value={stopAvailable ? formatTime(player.position) : ""}
            align="center"
            {...ARIAL_7}
          />

          <WmpSlider
            x={4}
            y={176}
            z={1}
            background={I["playback_track.bmp"]}
            thumb={I["playback_slider.bmp"]}
            thumbHover={I["playback_slider_over.bmp"]}
            borderSize={7}
            tiled={false}
            slide={false}
            min={0}
            max={player.duration}
            value={player.position}
            onCommit={player.seek}
            enabled={R}
            foregroundWhenDisabled={false}
            tooltip="Seek"
          />
        </Layer>
        <Layer z={1} img={I["robbie_ear_right.bmp"]} shaped />
      </Layer>

      {/* left_ear (z 60): the equalizer and playlist drawer; the ear's lobe is the volume. */}
      <Layer x={leftEar.x} y={leftEar.y} moveMs={leftEar.ms} z={60} img={I["robbie_ear_left.bmp"]} shaped>
        <Layer x={34} y={67} z={1} img={I["eq_playlist.bmp"]}>
          {/* The ten bands: orange LED ladders revealed from the bottom (−20..20 dB); the thumbs
              are all transparency colour. Disabled (drawer shut) they draw no ladder. */}
          {eq.gains.map((gain, i) => (
            <WmpSlider
              key={BANDS[i]}
              x={15 + 15 * i}
              y={15}
              direction="vertical"
              background={I["eq_empty.bmp"]}
              foreground={I["eq_full.bmp"]}
              thumb={I["eq_thumb.bmp"]}
              slide={false}
              tiled={false}
              min={-20}
              max={20}
              value={gain}
              onChange={(v) => eq.setGain(i, v)}
              enabled={L}
              foregroundWhenDisabled={false}
              step={1}
              label={`${BANDS[i]}Hz`}
            />
          ))}
          <ImageButton
            x={9}
            y={89}
            img={I["eq_close.gif"]}
            hover={I["eq_close_over.gif"]}
            down={I["eq_close_over.gif"]}
            enabled={L}
            tooltip="Close"
            onClick={() => wmpHandler(moveLeftEar)}
          />
          <ImageButton
            x={27}
            y={89}
            img={I["eq_back.gif"]}
            hover={I["eq_back_over.gif"]}
            down={I["eq_back_over.gif"]}
            enabled={L}
            tooltip="Previous Preset"
            onClick={eq.previousPreset}
          />
          <SkinText
            x={45}
            y={92}
            w={62}
            h={8}
            value={eq.presetTitle}
            font="Verdana"
            sizePt={6}
            color="#000000"
            align="center"
            scrolling
            scrollDelay={85}
            scrollAmount={3}
          />
          <ImageButton
            x={111}
            y={89}
            img={I["eq_next.gif"]}
            hover={I["eq_next_over.gif"]}
            down={I["eq_next_over.gif"]}
            enabled={L}
            tooltip="Next Preset"
            onClick={eq.nextPreset}
          />
          {/* uptooltip="Click to reset" and upTooltip="Reset Equalizer": the later one wins. */}
          <ImageButton
            x={125}
            y={89}
            img={I["eq_reset.gif"]}
            hover={I["eq_reset_over.gif"]}
            down={I["eq_reset_over.gif"]}
            enabled={L}
            tooltip="Reset Equalizer"
            onClick={eq.reset}
          />
          {/* pl_view: the playlist, which is the music library here. */}
          {shown.pl_view && (
            <div style={{ position: "absolute", left: 14, top: 114, zIndex: 1 }}>
              <MiniPlaylist
                w={145}
                h={90}
                look={{
                  background: "#000000",
                  color: "#7C8296",
                  playingColor: "#F69700",
                  selectedColor: "#FFFFFF",
                  selectedBackground: "rgba(124,130,150,0.3)",
                  border: "#4a4e5c",
                  font: "Tahoma",
                  sizePt: 7,
                }}
              />
            </div>
          )}
        </Layer>

        {/* vol: the bars on the lobe, gold when low, silver up to the volume, amber under the
            mouse. Only the volume changes (no un-mute). */}
        <WmpSlider
          y={193}
          z={2}
          direction="vertical"
          background={I["vol_empty.bmp"]}
          foreground={I["vol_full.bmp"]}
          foregroundHover={I["vol_over.bmp"]}
          thumb={I["vol_thumb.bmp"]}
          slide={false}
          tiled={false}
          min={0}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          step={5}
          label="Volume"
        />
      </Layer>

      {/* controls (z 80): the panel inside the head. */}
      <Layer x={299} y={20} z={80} img={I["inner_head.bmp"]}>
        <ImageButton
          y={22}
          z={112}
          img={I["open.gif"]}
          hover={OVER.open}
          down={OVER.open}
          enabled={enabled.open}
          tooltip="Open File"
          onClick={openLibrary}
        />
        <ImageButton
          y={87}
          z={112}
          img={I["play.gif"]}
          hover={OVER.play}
          down={OVER.play}
          enabled={!playing}
          tooltip="Play"
          onClick={player.play}
        />
        {/* visible="wmpenabled:player.controls.pause": over play while playing. */}
        <ImageButton
          y={87}
          z={113}
          img={I["pause.gif"]}
          hover={OVER.pause}
          down={OVER.pause}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ImageButton
          y={117}
          z={112}
          img={I["stop.gif"]}
          hover={OVER.stop}
          down={OVER.stop}
          enabled={stopAvailable}
          tooltip="Stop"
          onClick={player.stop}
        />
        <ImageButton
          x={8}
          y={165}
          z={112}
          img={I["rw.gif"]}
          hover={OVER.rw}
          down={OVER.rw}
          tooltip="www.robbiewilliams.com"
          onClick={() => openExternal("http://www.robbiewilliams.com")}
        />
        <ImageButton
          y={215}
          z={112}
          img={I["next.gif"]}
          hover={OVER.next}
          down={OVER.next}
          enabled={canSkip}
          tooltip="Next"
          onClick={player.next}
        />
        <ImageButton
          y={245}
          z={112}
          img={I["prev.gif"]}
          hover={OVER.prev}
          down={OVER.prev}
          enabled={canSkip}
          tooltip="Previous"
          onClick={player.previous}
        />
        <ImageButton
          y={301}
          z={112}
          img={I["vis.gif"]}
          hover={OVER.vis}
          down={OVER.vis}
          tooltip={tips.vis}
          onClick={() => wmpHandler(moveRightEar)}
        />
        <ImageButton
          y={340}
          z={112}
          img={I["pl.gif"]}
          hover={OVER.pl}
          down={OVER.pl}
          tooltip={tips.PL}
          onClick={() => wmpHandler(moveLeftEar)}
        />
      </Layer>

      {/* left_door (z 100) and right_door (z 110): the two halves of the face, clipped to it. */}
      <Layer x={doors.left} z={100} img={I["robbie_head_left.bmp"]} shaped>
        <Layer x={22} y={201} z={1} img={I["left_eye.bmp"]}>
          {eye("left")}
        </Layer>
      </Layer>
      <Layer x={doors.right} z={110} img={I["robbie_head_right.bmp"]} shaped>
        <Layer x={26} y={197} z={1} img={I["right_eye.bmp"]}>
          {eye("right")}
        </Layer>
        {/* The boxes inked on the forehead: "_", "□" (Maximize: back to full mode) and "X". */}
        <ButtonGroup
          x={12}
          y={113}
          img={I["close.bmp"]}
          hover={I["close_over.bmp"]}
          down={I["close_over.bmp"]}
          map={M["close_map.bmp"]}
          elements={[
            { color: "ff00ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00ffff", tooltip: "Maximize", onClick: windowManager.openSkinChooser },
            { color: "ffcc00", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
      </Layer>
    </div>
  )
}

/**
 * media_name while playing: script forces `scrolling` on, so the name scrolls even when it fits,
 * from the left (justification="left"), 3 px every 85 ms (scrollingDelay="6" is under WMP's
 * 30 ms minimum, so its default), two spaces before each repeat; a short name leaves at the left
 * and comes back in from the right. The kit's Marquee starts centred, and takes no clicks.
 */
function NameMarquee({ x, y, w, h, value }: { x: number; y: number; w: number; h: number; value: string }) {
  const measure = useRef<HTMLSpanElement>(null)
  const [textW, setTextW] = useState(0)
  const [offset, setOffset] = useState(0)

  useLayoutEffect(() => {
    if (measure.current) setTextW(measure.current.offsetWidth)
  }, [value])

  const cycle = Math.max(textW, w)
  useEffect(() => {
    if (!value || !textW) return
    const id = window.setInterval(() => setOffset((o) => (o + 3) % cycle), 85)
    return () => window.clearInterval(id)
  }, [value, textW, cycle])

  const left = -(offset % cycle)
  const text = { position: "absolute", top: 0, whiteSpace: "pre" } as const
  return (
    <div
      aria-label={value}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: 1,
        width: w,
        height: h,
        overflow: "hidden",
        color: ARIAL_7.color,
        fontFamily: `"${ARIAL_7.font}", Tahoma, Verdana, sans-serif`,
        fontSize: ptToPx(ARIAL_7.sizePt),
        lineHeight: 1.15,
        pointerEvents: "none",
      }}
    >
      {textW > 0 && (
        <>
          <span style={{ ...text, left }}>{value}</span>
          <span style={{ ...text, left: left + cycle }}>{value}</span>
        </>
      )}
      <span ref={measure} aria-hidden style={{ ...text, visibility: "hidden" }}>
        {value + "  "}
      </span>
    </div>
  )
}
