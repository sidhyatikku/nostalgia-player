"use client"

// Xbox: Live Remix main window (xlive.wms <view id="mainView">, 364x221): the Xbox "jewel" in
// chrome and black with orange glow. The dome screen shows a sunburst backdrop with the "fire"
// playback animation, under a glass bezel; an orange dome covers it until the intro opens it.

import { useState } from "react"
import { formatTime, usePlayer, type PlayState } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { runs, wmpGifCs } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions

// The GIFs at WMP's frame timing (each authored delay rounded up to the 1/64 s tick, at least
// ~47 ms; docs/wmp-engine-semantics.md B.9) from their authored delays in cs: the manifest can't
// tell 0/1 cs from 10 cs (all 100 ms there), and the importer's browser rule would stretch the
// 145-frame intro to 19.3 s against a 13.9 s soundtrack. In WMP it runs ~13.5 s.
const INTRO_GIF = wmpGifCs(
  I["intro_anim.gif"],
  runs([0, 88], [80, 1], [1, 13], [50, 1], [4, 27], [150, 1], [1, 4], [10, 1], [1, 8], [400, 1]),
)
const SHUTTER_CLOSE_GIF = wmpGifCs(I["shutter_close.gif"], runs([1, 9], [20, 1], [1, 15]))
const SHUTTER_OPEN_GIF = wmpGifCs(I["shutter_open.gif"], runs([1, 14], [20, 1], [1, 10]))

export type SoundName = keyof typeof assets.sounds
/** The skin's side windows, plus the album window (not in the original). */
export type SideView = "pl" | "eq" | "vis" | "info" | "album"

/** The script's globals and the element properties it sets, as one immutable value. */
type Main = {
  introAnim: boolean
  playAnim: boolean
  visStatus: number
  shutterStatus: boolean
  /** mainIntro.backgroundImage: the static orange dome, then the intro GIF (a new key restarts it) */
  introGif: boolean
  /** mainShutter.backgroundImage (empty at first) */
  shutter: "close" | "open" | null
  shutterKey: number
  /** shutterStatic.visible: the closed dome, under the shutter GIF */
  shutterStatic: boolean
  /** volume.visible = seek.visible */
  sliders: boolean
  /** playbackAnim: visible, alphaBlend target and fade time */
  anim: { visible: boolean; alpha: 0 | 255; ms: number }
  shutterEnabled: boolean
  visEnabled: boolean
}

const INITIAL: Main = {
  introAnim: true,
  playAnim: false,
  visStatus: 1,
  shutterStatus: false,
  introGif: false,
  shutter: null,
  shutterKey: 0,
  shutterStatic: false,
  sliders: true,
  anim: { visible: false, alpha: 0, ms: 0 },
  shutterEnabled: false,
  visEnabled: false,
}

const fade = (s: Main, alpha: 0 | 255): Main => ({ ...s, anim: { ...s.anim, alpha, ms: 500 } })

/**
 * checkPlayerState(), for audio (the video branches only ran for video). The fire animation
 * fades in when playing starts, but only once the intro has begun (introAnim false), with
 * the shutter open and the vis button on its first setting.
 */
function checkPlayerState(s: Main, playState: PlayState, stopAvailable: boolean): Main {
  if (playState === "playing") {
    if (!s.introAnim && s.visStatus === 1 && !s.shutterStatus) s = { ...fade(s, 255), visEnabled: true }
    else if (!s.introAnim && s.visStatus === 2 && !s.shutterStatus) s = { ...fade(s, 0), visEnabled: true }
    // visStatus 0: toggleVis() matches no case.
    else s = { ...s, visEnabled: true }
  }
  if (!stopAvailable) {
    if (s.anim.alpha === 255) s = fade(s, 0)
    s = { ...s, visEnabled: false }
  }
  return s // updateMetadata() is derived from the player at render
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  playSound: (name: SoundName) => void
  open: Record<SideView, boolean>
  toggle: (view: SideView) => void
  openLibrary: () => void
}

export function MainView({ windowManager, powered, playSound, open, toggle, openLibrary }: MainViewProps) {
  const player = usePlayer()
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // mainStartUp() ends with checkPlayerState().
  const [s, setS] = useState<Main>(() => checkPlayerState(INITIAL, player.playState, stopAvailable))
  // <player PlayState_onchange / OpenState_onchange="checkPlayerState()">
  const stateKey = `${player.playState}|${player.mediaOpen}`
  const [seenKey, setSeenKey] = useState(stateKey)
  if (seenKey !== stateKey) {
    setSeenKey(stateKey)
    setS((m) => checkPlayerState(m, player.playState, stopAvailable))
  }

  // mainView timerInterval="2000" onTimer="introSequence()". At 2 s the dome becomes the
  // 145-frame XBOX LIVE intro with its 13.9 s soundtrack; 13.2 s later the shutter button
  // unlocks and the fire animation is allowed to show. Waits for the power-on click (sound).
  const [timer, setTimer] = useState(2000)
  const introSequence = () => {
    if (s.introAnim) {
      setS((m) => ({ ...m, introGif: true, introAnim: false, playAnim: true }))
      playSound("intro.wav")
      setTimer(13200)
    } else if (s.playAnim) {
      setS((m) => ({ ...m, shutterEnabled: true, anim: { ...m.anim, visible: true }, playAnim: false }))
      setTimer(0)
      // (The rest of the branch tests playAnim right after setting it false: dead code.)
    }
  }
  useViewTimer(powered ? timer : 0, introSequence)

  // toggleShutter(), after its shutter.wav.
  const toggleShutter = () => {
    playSound("shutter.wav")
    setS((m) =>
      !m.shutterStatus
        ? {
            ...m,
            shutter: "close",
            shutterKey: m.shutterKey + 1,
            shutterStatic: true,
            sliders: false,
            anim: { ...m.anim, visible: false },
            shutterStatus: true,
          }
        : {
            ...m,
            shutter: "open",
            shutterKey: m.shutterKey + 1,
            shutterStatic: false,
            sliders: true,
            anim: { ...m.anim, visible: true },
            shutterStatus: false,
          },
    )
  }

  // toggleVis(visStatus++): the global goes up before the switch reads it.
  // 1: the fire animation fades in; 2: it fades out and the vis window opens; 3: the vis window
  // closes and visStatus becomes 0. If the vis window was closed by its own button, 3 → 1.
  const toggleVis = () => {
    playSound("button.wav")
    let visStatus = s.visStatus + 1
    if (!open.vis && visStatus === 3) visStatus = 1
    switch (visStatus) {
      case 1:
        setS((m) => ({ ...m, anim: { visible: true, alpha: 255, ms: 500 }, visStatus }))
        break
      case 2:
        setS((m) => ({ ...fade(m, 0), visStatus }))
        toggle("vis")
        break
      case 3:
        toggle("vis")
        setS((m) => ({ ...m, visStatus: 0 }))
        break
      default:
        setS((m) => ({ ...m, visStatus }))
    }
  }

  // updateToolTip(): Show/Hide tooltips set on mouse-over. The XBOX LIVE badge's own
  // onMouseOver passes 'eqButton', so it rewrites the EQ button's tooltip instead of its own
  // (it has none); the EQ button's mouse-over puts it back.
  const showHide = (on: boolean, what: string) => `${on ? "Hide" : "Show"} ${what}`
  const [eqTip, setEqTip] = useState("")

  // viewHotKeys() (every view): Winamp keys; L opens a file, here the library.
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
        openLibrary()
        break
    }
  })

  const [volTip, setVolTip] = useState("Volume")
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const hasPlaylist = !!player.playlist
  const metadata =
    player.mediaOpen && player.current
      ? [player.status, player.current.artist.name, player.current.song.title].filter(Boolean).join(" - ")
      : ""
  const button = (name: string) => ({
    img: I[`m_${name}_no.gif` as "m_eq_no.gif"],
    hover: I[`m_${name}_hov.gif` as "m_eq_no.gif"],
    down: I[`m_${name}_do.gif` as "m_eq_no.gif"],
  })
  const sound = (fn: () => void) => () => {
    playSound("button.wav")
    fn()
  }

  return (
    <div style={{ position: "relative", width: 364, height: 221 }}>
      {/* Under the shell (z 0 and 5): the sunburst screen and the fire animation */}
      <Layer x={139} y={74} z={0} img={I["main_screen_back.png"]} />
      <Layer
        x={139}
        y={76}
        z={5}
        img={I["playback_anim.gif"]}
        visible={s.anim.visible}
        opacity={s.anim.alpha / 255}
        fadeMs={s.anim.ms}
      />

      <Layer z={10} img={I["main_back.png"]} shaped />

      {/* mainBackButtonsSub (z 15) */}
      <Layer z={15} w={364} h={221}>
        {/* min / full / close: image and hoverImage are swapped in the .wms */}
        <ImageButton
          x={184}
          y={13}
          img={I["m_min_hov.gif"]}
          hover={I["m_min_no.gif"]}
          down={I["m_min_do.gif"]}
          tooltip="Minimize"
          onClick={sound(windowManager.minimize)}
        />
        <ImageButton
          x={205}
          y={9}
          img={I["m_full_hov.gif"]}
          hover={I["m_full_no.gif"]}
          down={I["m_full_do.gif"]}
          tooltip="Return To Full Mode"
          onClick={windowManager.openSkinChooser}
        />
        <ImageButton
          x={227}
          y={12}
          img={I["m_close_hov.gif"]}
          hover={I["m_close_no.gif"]}
          down={I["m_close_do.gif"]}
          tooltip="Close"
          onClick={windowManager.close}
        />

        {/* The shutter LED: locked until the intro is over, blinks while the shutter is shut. */}
        <ImageButton
          x={108}
          y={148}
          img={I["m_shutter_no.png"]}
          hover={I["m_shutter_hov.png"]}
          down={I["m_shutter_do.gif"]}
          hoverDown={I["m_shutter_do_hov.png"]}
          isDown={s.shutterStatus}
          enabled={s.shutterEnabled}
          tooltip="Close Shutter"
          downTooltip="Open Shutter"
          onClick={toggleShutter}
        />

        <CustomSlider
          x={160}
          y={71}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={seekDrag ?? player.position}
          visible={s.sliders}
          enabled={player.mediaOpen}
          tooltip="Seek"
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
        />
        <CustomSlider
          x={138}
          y={124}
          img={I["vol.png"]}
          pos={P["vol_map.png"]}
          max={100}
          value={player.volume}
          visible={s.sliders}
          tooltip={volTip}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v)))
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          onKeyDown={(e) => {
            // volKey(): ±5, and any key unmutes.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            player.setMute(false)
          }}
        />

        <ImageButton
          x={190}
          y={148}
          {...button("eq")}
          tooltip={eqTip}
          onHover={() => setEqTip(showHide(open.eq, "Equalizer"))}
          onClick={sound(() => toggle("eq"))}
        />
        <ImageButton
          x={219}
          y={148}
          {...button("vis")}
          enabled={s.visEnabled}
          tooltip={showHide(open.vis, "Visualizations")}
          onClick={toggleVis}
        />
        <ImageButton
          x={248}
          y={148}
          {...button("pl")}
          tooltip={showHide(open.pl, "Playlist")}
          onClick={sound(() => toggle("pl"))}
        />

        {/* The XBOX LIVE badge: live.wav and the Xbox Live information window. */}
        <ImageButton
          x={23}
          y={92}
          {...button("logo")}
          onHover={() => setEqTip(showHide(open.eq, "XBOX LIVE Information"))}
          onClick={() => {
            playSound("live.wav")
            toggle("info")
          }}
        />

        <ButtonGroup
          x={54}
          y={168}
          img={I["m_set_no.gif"]}
          hover={I["m_set_hov.gif"]}
          down={I["m_set_do.gif"]}
          map={M["m_set_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Play", enabled: !playing, onClick: sound(player.play) },
            { color: "0033ff", tooltip: "Stop", enabled: stopAvailable, onClick: sound(player.stop) },
            { color: "0066ff", tooltip: "Previous", enabled: hasPlaylist, onClick: sound(player.previous) },
            { color: "0099ff", tooltip: "Next", enabled: hasPlaylist, onClick: sound(player.next) },
            { color: "00ccff", tooltip: "Open Media File", onClick: sound(openLibrary) },
          ]}
        />
        <ImageButton
          x={56}
          y={169}
          z={3}
          {...button("pause")}
          visible={playing}
          tooltip="Pause"
          onClick={sound(player.pause)}
        />

        <SkinText
          x={204}
          y={54}
          w={62}
          value={stopAvailable ? formatTime(player.position) : ""}
          font="Arial Narrow"
          sizePt={7}
          bold
          color="#FFE633"
          align="center"
        />
        <SkinText
          x={177}
          y={62}
          w={100}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={7}
          color="#FFE633"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={open.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => toggle("album")}
        />
      </Layer>

      {/* mainIntro (z 19, passThrough): the orange dome, then the intro GIF, whose last frame is
          transparent. */}
      <Layer x={141} y={54} z={19} w={167} h={115}>
        <Picture key={s.introGif ? "gif" : "static"} img={s.introGif ? INTRO_GIF : I["intro_anim_static.png"]} />
      </Layer>
      {/* mainShutter (z 19, passThrough), its static dome (z 18) under the GIF */}
      <Layer x={141} y={54} z={19} w={167} h={115}>
        {s.shutterStatic && <Picture img={I["shutter_static.png"]} style={{ position: "absolute" }} />}
        {s.shutter && (
          <Picture
            key={s.shutterKey}
            img={s.shutter === "close" ? SHUTTER_CLOSE_GIF : SHUTTER_OPEN_GIF}
            style={{ position: "absolute" }}
          />
        )}
      </Layer>
      <Layer x={112} y={28} z={20} img={I["main_screen_cover.png"]} passThrough />
    </div>
  )
}
