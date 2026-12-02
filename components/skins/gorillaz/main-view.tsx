"use client"

// The Gorillaz view (gorillaz.wms <view id="noodle">, 781x467) with gorillaz.js ported function
// for function: Noodle's head rises into place, her ear pods pop out, and each pod swings open
// frame by frame on the one shared view timer: the left one into a monitor (playlist or
// visualization, seek, repeat), the right one into an EQ rack with blinking lamps.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { wmpGif } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useMover } from "@/components/wmp/motion"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { Marquee, SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

type ImageName = keyof typeof I

/** www.gorillaz.com in 2001, from the Internet Archive. */
const GORILLAZ_COM = "https://web.archive.org/web/2001/http://www.gorillaz.com/"

// The face loops, at WMP's GIF timing (authored delays in centiseconds; 0 cs ran at ~47 ms).
const GLASSES = wmpGif(I["glasses_anim.gif"], [500, 0, 0, 0, 0, 0, 0])
const SMIRK = wmpGif(I["smirk_anim.gif"], [500, 0, 0, 0, 0, 0, 0, 0, 200])

const LEFT_EAR = { x: 21, y: 93 }
const RIGHT_EAR = { x: 550, y: 110 }

/** What the script shows and hides (element.visible). */
type Shown = {
  /** The one visible left_earN / right_earN frame subview. */
  leftEar: number
  rightEar: number
  screen: boolean
  effects: boolean
  playlist: boolean
  /** The vis and pl buttons share a slot; both start visible, pl on top. */
  vis: boolean
  pl: boolean
  leds: boolean
}

const INITIAL: Shown = {
  leftEar: 1,
  rightEar: 1,
  screen: false,
  effects: true,
  playlist: false,
  vis: true,
  pl: true,
  leds: false,
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the title readout toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()

  // gorillaz.js globals.
  const script = useRef({
    bLeftOpen: false,
    iLeftEar: 1,
    bRightOpen: false,
    iRightEar: 1,
    timerEvent: "",
    bVideoVisible: false,
    shown: INITIAL,
  })
  const [shown, setShown] = useState<Shown>(INITIAL)
  /** noodle.timerInterval (the view's own timer; 0 = off). */
  const [timerInterval, setTimerInterval] = useState(0)

  // init(): head.top = 15; left_ear1.left = 31; right_ear1.left = 540 (moved on the first tick).
  const [head, moveHead] = useMover(0, 15)
  const [leftEar1, moveLeftEar1] = useMover(31, LEFT_EAR.y)
  const [rightEar1, moveRightEar1] = useMover(540, RIGHT_EAR.y)

  /** Applies visibility changes to the script's copy right away (later statements read them). */
  const show = (patch: Partial<Shown>) => {
    const s = script.current
    s.shown = { ...s.shown, ...patch }
    setShown(s.shown)
  }

  // --- gorillaz.js, statement for statement --------------------------------------------------

  function init() {
    // if (theme.loadPreference('Repeat') == 'True') player.settings.setMode('loop', down);
    // savePreferences() stores 'true'/'false', so this never runs (and `down` would throw).

    // effects.currentEffectType = mediacenter.effectType: useVisPreset() is that global.

    // Initial movement
    moveHead(0, 0, 250)
    script.current.timerEvent = "init"
    setTimerInterval(250)
  }

  // savePreferences() writes LeftOpen / RightOpen / VideoVisible / Repeat, which nothing reads
  // back (the ears always start closed), and the vis preset, which is global here anyway.

  function leftEarControls() {
    // if (player.settings.getMode('loop')) repeat.down = true;  (repeat follows player.repeat)
    // openleft.tabStop = !bLeftOpen; then ejectclose.tabStop throws (no such element), so the
    // rest never ran. Here the buttons only exist (and take focus) while their frame is shown.
  }

  function rightEarControls() {
    show({ leds: script.current.bRightOpen })
    // The rest only sets tabStops (or, for openright6 / closeright / eq_controls, overwrites
    // the element names with booleans).
  }

  function startTimer(event: string) {
    setTimerInterval(60)
    script.current.timerEvent = event
  }

  function stopTimer() {
    setTimerInterval(0)
    script.current.timerEvent = ""
  }

  function timerHandler() {
    const s = script.current

    if (s.timerEvent === "init") {
      moveLeftEar1(LEFT_EAR.x, LEFT_EAR.y, 400)
      moveRightEar1(RIGHT_EAR.x, RIGHT_EAR.y, 400)

      stopTimer()
      leftEarControls()
      rightEarControls()
      // playStateChange(): its video branch (open the left ear for a video) never fires for
      // audio; the status line it sets is derived from the play state when rendering.
    }
    if (s.timerEvent === "left") {
      if (s.iLeftEar === 11) {
        show({ playlist: false, screen: false, effects: false })
      }

      if (!s.bLeftOpen) s.iLeftEar = s.iLeftEar + 1
      else s.iLeftEar = s.iLeftEar - 1
      show({ leftEar: s.iLeftEar })

      if (s.iLeftEar === 11 || s.iLeftEar === 1) {
        stopTimer()
        s.bLeftOpen = !s.bLeftOpen

        if (s.bLeftOpen) showLeft()
        leftEarControls()
      }
    }
    if (s.timerEvent === "right") {
      if (s.iRightEar === 6) {
        show({ leds: false })
      }

      if (!s.bRightOpen) s.iRightEar = s.iRightEar + 1
      else s.iRightEar = s.iRightEar - 1
      show({ rightEar: s.iRightEar })

      if (s.iRightEar === 6 || s.iRightEar === 1) {
        stopTimer()
        s.bRightOpen = !s.bRightOpen
        rightEarControls()
      }
    }
  }

  // openStateChange(): a new track with the left ear open turns the screen on, under the
  // playlist if that is showing (so nothing visibly changes then). video.visible needs a
  // picture (ImageSourceWidth > 0), which audio never has, so the effects show.
  function openStateChange() {
    if (player.mediaOpen && script.current.bLeftOpen) {
      show({ screen: true, effects: true })
    }
  }

  function showLeft() {
    if (script.current.bVideoVisible) showVideo()
    else showPlaylist()
  }

  function showPlaylist() {
    show({ screen: false, effects: false, playlist: true, vis: true, pl: false })
    script.current.bVideoVisible = false
  }

  function showVideo() {
    show({ playlist: false, pl: true, vis: false })

    if (!script.current.bLeftOpen) {
      show({ playlist: false, screen: false, effects: false }) // just in case...
      startTimer("left")
    } else {
      show({ screen: true, effects: true })
    }

    script.current.bVideoVisible = true
  }

  /**
   * Port addition: the eject button ("Open File") opens the library, i.e. the left ear on its
   * playlist pane. Unlike any original control, it also resumes a left ear frozen mid-swing.
   */
  function openLibrary() {
    const s = script.current
    if (s.timerEvent === "left") {
      s.bVideoVisible = false
      return
    }
    if (s.bLeftOpen) showPlaylist()
    else {
      s.bVideoVisible = false
      startTimer("left")
    }
  }

  // --- wiring --------------------------------------------------------------------------------

  // onLoad="init()". Two frames first, so the head's 15 px start is painted before it rises.
  useEffect(() => {
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(init)
    })
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useViewTimer(timerInterval, timerHandler)

  const trackId = player.mediaOpen ? `${player.current?.album.name}/${player.current?.song.id}` : ""
  useEffect(() => {
    if (trackId) openStateChange()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId])

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const title = player.current?.song.title ?? ""
  const seekable = player.mediaOpen && player.duration > 0

  const leftFrame = I[`left_ear${shown.leftEar}.gif` as ImageName]
  const rightFrame = I[`right_ear${shown.rightEar}.gif` as ImageName]
  const leftPos = shown.leftEar === 1 ? leftEar1 : { ...LEFT_EAR, ms: 0 }
  const rightPos = shown.rightEar === 1 ? rightEar1 : { ...RIGHT_EAR, ms: 0 }

  const volume = (
    <WmpSlider
      x={6}
      y={11}
      w={23}
      h={99}
      direction="vertical"
      slide={false}
      tiled={false}
      background={I["vol_empty.gif"]}
      foreground={I["vol_full.gif"]}
      foregroundHover={I["vol_over.gif"]}
      thumb={I["vol_thumb.gif"]}
      max={100}
      value={player.volume}
      onChange={(v) => player.setVolume(v)}
      tooltip="Volume"
    />
  )

  return (
    <div style={{ position: "relative", width: 781, height: 467 }}>
      {/* head (z 200) and everything in it; it rises 15 px at load */}
      <Layer x={head.x} y={head.y} z={200} w={781} h={410} moveMs={head.ms}>
        {/* The ears' z (100) is under the head's (200): they draw behind Noodle's helmet. */}
        <Layer x={leftPos.x} y={leftPos.y} z={1} img={leftFrame} moveMs={leftPos.ms} shaped>
          {shown.leftEar === 1 && (
            <ImageButton
              x={175}
              y={133}
              img={I["close_right.gif"]}
              hover={I["close_right_over.gif"]}
              down={I["close_right_down.gif"]}
              tooltip="Open"
              onClick={() => startTimer("left")}
            />
          )}
          {shown.leftEar === 11 && (
            <>
              <Layer x={19} y={18} w={174} h={141} visible={shown.screen}>
                {shown.effects && (
                  <div
                    title={`${vis.current.effect}: ${vis.current.preset}`}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={vis.next}
                    style={{ position: "absolute", inset: 0, pointerEvents: "auto", cursor: "pointer" }}
                  >
                    <Visualizer w={174} h={141} preset={vis.index} playing={playing} />
                  </div>
                )}
              </Layer>
              {shown.playlist && (
                <div style={{ position: "absolute", left: 19, top: 18 }}>
                  <MiniPlaylist
                    w={174}
                    h={141}
                    look={{
                      background: "#000000",
                      color: "#C0C0C0",
                      playingColor: "#5479B8",
                      playingBackground: "#000000",
                      selectedBackground: "rgba(84,121,184,0.3)",
                      border: "#5479B8",
                      font: "Tahoma",
                      sizePt: 7,
                    }}
                  />
                </div>
              )}

              <ImageButton
                x={17}
                y={176}
                img={I["close_left.gif"]}
                hover={I["close_left_over.gif"]}
                down={I["close_left_down.gif"]}
                tooltip="Close"
                onClick={() => startTimer("left")}
              />
              <ImageButton
                x={68}
                y={176}
                img={I["vis.gif"]}
                hover={I["vis_over.gif"]}
                down={I["vis_down.gif"]}
                visible={shown.vis}
                tooltip="Visualisation & Video"
                onClick={showVideo}
              />
              <ImageButton
                x={68}
                y={176}
                img={I["playlist.gif"]}
                hover={I["playlist_over.gif"]}
                down={I["playlist_down.gif"]}
                visible={shown.pl}
                tooltip="Playlist"
                onClick={showPlaylist}
              />
              <ImageButton
                x={42}
                y={176}
                img={I["repeat.gif"]}
                hover={I["repeat_over.gif"]}
                down={I["repeat_down.gif"]}
                isDown={player.repeat}
                tooltip="Repeat OFF"
                downTooltip="Repeat ON"
                onClick={() => player.setRepeat(!player.repeat)}
              />
              <WmpSlider
                x={18}
                y={163}
                w={175}
                h={8}
                borderSize={14}
                slide={false}
                tiled={false}
                background={I["seekbar.gif"]}
                thumb={I["seek_butt.gif"]}
                thumbHover={I["seek_butt_over.gif"]}
                max={player.duration}
                value={player.position}
                onCommit={(v) => player.seek(v)}
                enabled={seekable}
                step={10}
                tooltip="Seek"
              />
              {/* media_name: the title, always scrolling while playing; the status otherwise */}
              {playing ? (
                <Marquee x={101} y={174} w={81} value={title} font="Verdana" sizePt={6} color="#CFE7F7" delay={85} amount={3} />
              ) : (
                <SkinText x={101} y={174} w={81} h={10} value={player.status} font="Verdana" sizePt={6} color="#CFE7F7" align="center" passThrough />
              )}
              {/* Port addition: the readout toggles the album window (Marquee takes no clicks, so
                  a hot spot covers it). */}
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
                style={{ position: "absolute", left: 101, top: 174, zIndex: 1, width: 81, height: 10, cursor: "pointer", pointerEvents: "auto" }}
              />
              <SkinText
                x={101}
                y={191}
                w={81}
                h={10}
                value={stopAvailable ? formatTime(player.position) : ""}
                font="Verdana"
                sizePt={6}
                color="#CFE7F7"
                align="center"
                passThrough
              />
            </>
          )}
        </Layer>

        <Layer x={rightPos.x} y={rightPos.y} z={1} img={rightFrame} moveMs={rightPos.ms} shaped>
          {shown.rightEar === 1 && (
            <>
              <ImageButton
                x={22}
                y={116}
                img={I["close_left.gif"]}
                hover={I["close_left_over.gif"]}
                down={I["close_left_down.gif"]}
                tooltip="Open EQ"
                onClick={() => startTimer("right")}
              />
              {volume}
            </>
          )}
          {shown.rightEar === 6 && (
            <>
              <Layer x={176} y={27} img={I["flasher_lights.gif"]} visible={shown.leds} />
              {volume}
              <ImageButton
                x={22}
                y={116}
                img={I["close_left.gif"]}
                hover={I["close_left_over.gif"]}
                down={I["close_left_down.gif"]}
                tooltip="Close EQ"
                onClick={() => startTimer("right")}
              />
              <ImageButton
                x={185}
                y={98}
                img={I["close_right.gif"]}
                hover={I["close_right_over.gif"]}
                down={I["close_right_down.gif"]}
                tooltip="Close EQ"
                onClick={() => startTimer("right")}
              />
              <ButtonGroup
                x={175}
                y={74}
                img={I["eq_controls.gif"]}
                hover={I["eq_controls_over.gif"]}
                down={I["eq_controls_down.gif"]}
                map={M["eq_controls_map.gif"]}
                elements={[
                  { color: "ff0000", tooltip: "Previous Preset", onClick: eq.previousPreset },
                  { color: "00cc33", tooltip: "Reset", onClick: eq.reset },
                  { color: "0000ff", tooltip: "Next Preset", onClick: eq.nextPreset },
                ]}
              />
              <SkinText
                x={177}
                y={58}
                w={39}
                h={10}
                value={eq.presetTitle}
                font="Verdana"
                sizePt={6}
                color="#CFE7F7"
                align="center"
                scrolling
                scrollDelay={85}
                scrollAmount={3}
                passThrough
              />
              {eq.gains.map((g, i) => (
                <WmpSlider
                  key={i}
                  x={65 + i * 11}
                  y={35}
                  w={7}
                  h={86}
                  direction="vertical"
                  slide={false}
                  tiled={false}
                  background={I["eq_empty.gif"]}
                  foreground={I["eq_full.gif"]}
                  thumb={I["eq_thumb.gif"]}
                  min={-20}
                  max={20}
                  value={g}
                  onChange={(v) => eq.setGain(i, v)}
                  step={2}
                />
              ))}
            </>
          )}
        </Layer>

        <Layer z={2} img={I["head_bg.gif"]} shaped />
        <Layer x={238} y={128} z={3} img={GLASSES} />
        <Layer x={258} y={222} z={3} img={SMIRK} />
        {/* The 88 badge turns into the band on hover. */}
        <ImageButton
          x={368}
          y={6}
          z={3}
          img={I["88.gif"]}
          hover={I["88_over.gif"]}
          tooltip="www.gorillaz.com"
          onClick={() => openExternal(GORILLAZ_COM)}
        />
      </Layer>

      {/* controls (z 300): the shoulders and the transport */}
      <Layer y={351} z={300} img={I["shoulders.gif"]} shaped>
        <ImageButton
          x={334}
          y={22}
          img={I["close.gif"]}
          hover={I["close_over.gif"]}
          down={I["close_down.gif"]}
          tooltip="Exit"
          onClick={windowManager.close}
        />
        <ImageButton
          x={355}
          y={22}
          img={I["min.gif"]}
          hover={I["min_over.gif"]}
          down={I["min_down.gif"]}
          tooltip="Minimize"
          onClick={windowManager.minimize}
        />
        <ImageButton
          x={432}
          y={22}
          img={I["max.gif"]}
          hover={I["max_over.gif"]}
          down={I["max_down.gif"]}
          tooltip="Maximize"
          onClick={windowManager.openSkinChooser}
        />
        <ButtonGroup
          x={297}
          y={82}
          img={I["controls.gif"]}
          hover={I["controls_over.gif"]}
          down={I["controls_down.gif"]}
          map={M["controls_map.gif"]}
          elements={[
            { color: "ff3333", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "ffffff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "ffff66", tooltip: "Open File", onClick: openLibrary },
            { color: "3366cc", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "f47d20", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
          ]}
        />
        <ImageButton
          x={414}
          y={82}
          img={I["pause.gif"]}
          hover={I["pause_over.gif"]}
          down={I["pause_down.gif"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
      </Layer>
    </div>
  )
}
