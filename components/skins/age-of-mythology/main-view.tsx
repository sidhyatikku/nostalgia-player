"use client"

// Age of Mythology main window (aom.wms <view id="mainView">, 282x397): the Anubis head.
// Its glass "screen" holds the AoM logo, a visualization and a marble shutter; the eyes glow
// red while music plays.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer, WMP_PLAY_STATE, type Player } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { wmpTimed } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useOneShotTimer } from "@/components/wmp/timers"
import { useAlphaBlend } from "@/components/wmp/tsf"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions

// GIFs with WMP's frame timing (1 cs shutter frames, 5 cs glows).
const OPEN_SHUTTER = wmpTimed(I["open_shutter.gif"])
const CLOSE_SHUTTER = wmpTimed(I["close_shutter.gif"])
const EYES = {
  "anubishead_eyes_fade.gif": wmpTimed(I["anubishead_eyes_fade.gif"]),
  "anubishead_eyes_glow.gif": wmpTimed(I["anubishead_eyes_glow.gif"]),
}
const BUTTONS_HOVER = wmpTimed(I["anubishead_buttons_hover.gif"])
const BUTTONS_DOWN = wmpTimed(I["anubishead_buttons_down.gif"])
const PAUSE_HOVER = wmpTimed(I["anubishead_buttons_pause_hover.gif"])
const PAUSE_DOWN = wmpTimed(I["anubishead_buttons_pause_down.gif"])
const JEWEL_HOVER = wmpTimed(I["anubishead_jewel_hover.gif"])
const JEWEL_DOWN = wmpTimed(I["anubishead_jewel_down.gif"])
const CLOSED_DISC = I["open_shutter_full.gif"]

type Eye = keyof typeof EYES
type ShutterImage = "open_shutter.gif" | "close_shutter.gif" | "open_shutter_full.gif"

type Visual = {
  /** eyeGlow.backgroundImage */
  eye: Eye
  eyeKey: number
  /** shutterSub.backgroundImage ("" = null) */
  sub: ShutterImage | null
  subKey: number
  /** shutterTrigger.backgroundImage */
  trigger: ShutterImage | null
  triggerKey: number
  visPrev: boolean
  visNext: boolean
  /** visEffects.visible */
  visEffects: boolean
  /** visButton.enabled (the ✲ element of the transport group) */
  visButton: boolean
  /** shutterButton.enabled / upToolTip */
  jewel: boolean
  jewelTip: string
}

// The .wms start-up images: the shutter opening under the closed disc, the eyes fading out.
const INITIAL: Visual = {
  eye: "anubishead_eyes_fade.gif",
  eyeKey: 0,
  sub: "open_shutter.gif",
  subKey: 0,
  trigger: "open_shutter_full.gif",
  triggerKey: 0,
  visPrev: true,
  visNext: true,
  visEffects: true,
  visButton: true,
  jewel: true,
  jewelTip: "Close Shutter",
}

const SHUTTER_IMG = {
  "open_shutter.gif": OPEN_SHUTTER,
  "close_shutter.gif": CLOSE_SHUTTER,
  "open_shutter_full.gif": CLOSED_DISC,
}

/** player.controls.isAvailable("Stop") */
const stopAvailable = (p: Player) => p.playState === "playing" || p.playState === "paused" || p.playState === "buffering"

export type SideView = "pl" | "eq" | "content" | "album"

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  views: {
    toggle: (view: SideView) => void
    openLibrary: () => void
    /** The album window is open (the metadata text toggles it). */
    album: boolean
  }
}

export function MainView({ windowManager, views }: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const [visual, setVisual] = useState<Visual>(INITIAL)
  // aom.js globals: visMark = 2 (js:121), shutterOn = false (js:154).
  const machine = useRef({ visMark: 2, shutterOn: false, visual: INITIAL })
  const playerRef = useRef(player)
  useEffect(() => {
    playerRef.current = player
  })

  // visMask: alphaBlend="0" (wms:32).
  const visMask = useAlphaBlend(0)
  // aomLogo.moveTo(70, 217, ms) with onEndMove="showVisStuff()", and shutterTrigger.moveTo(...)
  // with onEndMove="initShutter()": zero-distance moves used as timers.
  const aomLogoMove = useOneShotTimer()
  const shutterTriggerMove = useOneShotTimer()

  const set = (patch: Partial<Visual>) => {
    const m = machine.current
    m.visual = { ...m.visual, ...patch }
    setVisual(m.visual)
  }
  /** eyeGlow.backgroundImage = name (a one-shot GIF restarts only when the image changes). */
  const setEye = (eye: Eye) => {
    const v = machine.current.visual
    if (v.eye !== eye) set({ eye, eyeKey: v.eyeKey + 1 })
  }
  const setSub = (sub: ShutterImage | null) => set({ sub, subKey: machine.current.visual.subKey + 1 })
  const setTrigger = (trigger: ShutterImage | null) =>
    set({ trigger, triggerKey: machine.current.visual.triggerKey + 1 })

  // toggleVis() (js:123-152)
  const toggleVis = () => {
    const m = machine.current
    const p = playerRef.current
    switch (m.visMark) {
      case 1:
        if (!stopAvailable(p)) {
          set({ visButton: false })
          visMask.alphaBlendTo(0, 500)
          break
        }
        visMask.alphaBlendTo(255, 500)
        if (!m.shutterOn) {
          // visNavButtons.visible = true (it never goes invisible)
          set({ visPrev: true, visNext: true, visEffects: true })
        }
        break
      case 2:
        visMask.alphaBlendTo(0, 500)
        set({ visPrev: false, visNext: false })
        m.visMark = 0
        break
    }
    if (WMP_PLAY_STATE[p.playState] === 1) set({ visEffects: false })
  }

  // checkPlayerState() (js:22-89). The video branches (ImageSourceWidth > 0: open the video
  // window, force the vis off) never apply: music plays as audio.
  const checkPlayerState = () => {
    const m = machine.current
    const p = playerRef.current
    switch (WMP_PLAY_STATE[p.playState]) {
      case 2: // paused: the vis button can't be used
        set({ visButton: false })
        break
      case 3: // playing: re-apply the vis state, light the eyes
        toggleVis()
        setEye("anubishead_eyes_glow.gif")
        set({ visButton: !m.shutterOn })
        break
    }
    if (!stopAvailable(p)) {
      set({ visButton: false })
      visMask.alphaBlendTo(0, 500)
      setEye("anubishead_eyes_fade.gif")
    }
    // updateMetadata(): derived from the player below.
  }

  // showVisStuff() (js:186-203): the logo's onEndMove.
  const showVisStuff = () => {
    toggleVis()
    set({ jewel: true })
    setSub(null)
    if (WMP_PLAY_STATE[playerRef.current.playState] === 3) set({ visButton: true })
  }

  // initShutter() (js:17-19): the closed disc on top starts opening.
  const initShutter = () => setTrigger("open_shutter.gif")

  // toggleShutter() (js:156-184), statement for statement. (The tabStop changes aren't
  // reproduced: the kit's controls are always focusable.)
  const toggleShutter = () => {
    const m = machine.current
    if (!m.shutterOn) {
      setSub("close_shutter.gif")
      visMask.alphaBlendTo(0, 400)
      set({ visPrev: false, visNext: false, visButton: false, jewelTip: "Open Shutter" })
      m.shutterOn = !m.shutterOn
    } else {
      setSub("open_shutter.gif")
      set({ visEffects: false, jewel: false })
      aomLogoMove(600, showVisStuff)
      set({ jewelTip: "Close Shutter" })
      m.shutterOn = !m.shutterOn
    }
    setTrigger(null)
  }

  // mainStartUp() (js:6-15). loadMainPrefs() lives in index.tsx (the windows reopen from their
  // prefs); the effect type is shared through useVisPreset. No sounds, so no `powered` gate.
  useEffect(() => {
    aomLogoMove(1000, showVisStuff)
    checkPlayerState()
    shutterTriggerMove(1200, initShutter)
    // Runs once, like the view's onLoad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // <player PlayState_onchange="checkPlayerState()">
  const lastState = useRef(player.playState)
  useEffect(() => {
    if (lastState.current === player.playState) return
    lastState.current = player.playState
    checkPlayerState()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.playState])

  // viewHotKeys() (js:320-358), on every view: Winamp keys, L open file, P playlist.
  // F (102/70) did nothing: its videoZoom() call is commented out.
  useHotkeys(true, (e) => {
    switch (e.key.toLowerCase()) {
      case "z":
        player.previous()
        break
      case "x":
        player.play()
        break
      case "c":
        player.pause()
        break
      case "v":
        player.stop()
        break
      case "b":
        player.next()
        break
      case "l":
        views.openLibrary()
        break
      case "p":
        views.toggle("pl")
        break
    }
  })

  const playing = player.playState === "playing"
  const canStop = stopAvailable(player)
  // updateMetadata() (js:93-117): "<status> - <author> - <name>" once media is open.
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""
  const position = canStop ? formatTime(player.position) : ""
  const volume = Math.round(player.volume)

  const sub = visual.sub ? SHUTTER_IMG[visual.sub] : null
  const trigger = visual.trigger ? SHUTTER_IMG[visual.trigger] : null

  return (
    <div style={{ position: "relative", width: 282, height: 397 }}>
      <Layer z={10} img={I["mainback.png"]} shaped />

      {/* eyeGlow: the eyes light up while playing */}
      <Layer x={72} y={52} z={15} w={138} h={94}>
        <Picture key={visual.eyeKey} img={EYES[visual.eye]} style={{ position: "absolute" }} />
      </Layer>

      {/* visMask: the visualization plays through vis_back.png's transparent centre and fades
          with it. Clicking the windowless effect runs WMPEFFECTS' built-in onclick="next()",
          even while it is faded out. */}
      <Layer x={40} y={171} z={15} w={203} h={142} opacity={visMask.opacity} fadeMs={visMask.fadeMs}>
        {visual.visEffects && (
          <div style={{ position: "absolute", inset: 0 }}>
            <Visualizer w={203} h={142} preset={vis.index} playing={playing} />
          </div>
        )}
        <Picture img={I["vis_back.png"]} style={{ position: "absolute", left: 0, top: 0 }} />
        {visual.visEffects && (
          <div
            aria-hidden
            onPointerDown={(e) => e.stopPropagation()}
            onClick={vis.next}
            style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}
          />
        )}
      </Layer>

      {/* metaSub (clicking it toggles the album window, an addition) */}
      <SkinText
        x={80}
        y={269}
        z={16}
        w={125}
        h={20}
        value={metadata}
        font="Tahoma"
        sizePt={7}
        color="#ffffa0"
        align="center"
        scrolling
        scrollDelay={50}
        scrollAmount={2}
        tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
        onClick={() => views.toggle("album")}
      />
      <SkinText
        x={126}
        y={285}
        z={16}
        w={60}
        value={position}
        font="Arial Narrow"
        sizePt={10}
        bold
        color="#ffffa0"
        passThrough
      />

      {/* aomLogo: opens the content window */}
      <ImageButton
        x={70}
        y={217}
        z={20}
        img={I["aom_logo.png"]}
        hover={I["aom_logo_hov.png"]}
        down={I["aom_logo.png"]}
        tooltip="Enter the Age of Mythology"
        onClick={() => views.toggle("content")}
      />

      {/* visNavButtons */}
      <ImageButton
        x={49}
        y={233}
        z={20}
        img={I["vis_prev_no.png"]}
        hover={I["vis_prev_hov.png"]}
        down={I["vis_prev_do.png"]}
        enabled={visual.visPrev}
        tooltip="Previous Visual Effect"
        onClick={vis.previous}
      />
      <ImageButton
        x={220}
        y={233}
        z={20}
        img={I["vis_next_no.png"]}
        hover={I["vis_next_hov.png"]}
        down={I["vis_next_do.png"]}
        enabled={visual.visNext}
        tooltip="Next Visual Effect"
        onClick={vis.next}
      />

      <CustomSlider
        x={60}
        y={282}
        z={20}
        img={I["vol.png"]}
        hoverImg={I["vol_hov.png"]}
        pos={P["vol_map.gif"]}
        max={100}
        value={player.volume}
        onChange={(v) => player.setVolume(v)}
        tooltip={`Volume - [${volume}%]`}
        onKeyDown={(e) => {
          // volUpDown(event) (js:261-280): Left/Up louder, Right/Down quieter.
          const v = player.volume
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") player.setVolume(v < 95 ? v + 5 : 100)
          if (e.key === "ArrowRight" || e.key === "ArrowDown") player.setVolume(v > 5 ? v - 5 : 0)
        }}
      />
      <CustomSlider
        x={174}
        y={282}
        z={20}
        img={I["seek.png"]}
        hoverImg={I["seek_hov.png"]}
        pos={P["seek_map.gif"]}
        max={player.duration}
        value={player.position}
        onCommit={(v) => player.seek(v)}
        tooltip={player.mediaOpen ? `Seek - [${position}]` : undefined}
        onKeyDown={(e) => {
          // seekUpDown(event) (js:282-301): past 900 s, forward jumps to exactly 1000 s.
          const t = player.position
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(t > 10 ? t - 10 : 0)
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(t < 900 ? t + 10 : 1000)
        }}
      />

      {/* mainButton */}
      <ButtonGroup
        x={2}
        y={271}
        z={20}
        img={I["anubishead_buttons.png"]}
        hover={BUTTONS_HOVER}
        down={BUTTONS_DOWN}
        disabledImg={I["anubishead_buttons_dis.png"]}
        map={M["anubishead_buttons_map.png"]}
        elements={[
          { color: "66ff00", tooltip: "Play", onClick: player.play, enabled: !playing },
          { color: "66ff33", tooltip: "Stop", onClick: player.stop, enabled: canStop },
          { color: "66ff66", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
          { color: "66ff99", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
          { color: "66ffcc", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
          { color: "66ffff", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "66ccff", tooltip: "Close", onClick: windowManager.close },
          // theme.openDialog('FILE_OPEN'): the file dialog becomes the music library.
          { color: "66cccc", tooltip: "Open File", onClick: views.openLibrary },
          { color: "66cc99", tooltip: "Equalizer Settings", onClick: () => views.toggle("eq") },
          { color: "66cc66", tooltip: "Playlist", onClick: () => views.toggle("pl") },
          {
            color: "66cc00",
            tooltip: "Visual Effects",
            enabled: visual.visButton,
            // toggleVis(visMark++): the post-increment runs first, so toggleVis reads the new value.
            onClick: () => {
              machine.current.visMark++
              toggleVis()
            },
          },
        ]}
      />
      <ButtonGroup
        x={2}
        y={271}
        z={22}
        img={I["anubishead_buttons_pause.png"]}
        hover={PAUSE_HOVER}
        down={PAUSE_DOWN}
        map={M["anubishead_buttons_pause_map.png"]}
        visible={playing}
        elements={[{ color: "66ff00", tooltip: "Pause", onClick: player.pause }]}
      />

      {/* shutterSub + shutterTrigger (z26, trigger declared last so on top). The closed disc
          left by close_shutter.gif blocks the controls under it; the trigger is passThrough. */}
      <Layer x={43} y={167} z={26} w={198} h={173}>
        {sub && <Picture key={`sub${visual.subKey}`} img={sub} style={{ position: "absolute" }} />}
        {visual.sub === "close_shutter.gif" && (
          <div style={{ position: "absolute", inset: 0, clipPath: `path('${CLOSED_DISC.region}')`, pointerEvents: "auto" }} />
        )}
        {trigger && <Picture key={`trigger${visual.triggerKey}`} img={trigger} style={{ position: "absolute" }} />}
      </Layer>

      {/* shutterButton: the red jewel */}
      <ImageButton
        x={107}
        y={145}
        z={30}
        img={I["anubishead_jewel.png"]}
        hover={JEWEL_HOVER}
        down={JEWEL_DOWN}
        enabled={visual.jewel}
        tooltip={visual.jewelTip}
        onClick={toggleShutter}
      />
    </div>
  )
}
