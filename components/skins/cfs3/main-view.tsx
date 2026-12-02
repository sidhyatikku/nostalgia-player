"use client"

// Combat Flight Simulator 3 main window (cfs3.wms <view id="mainView">, 584x321): a WWII
// fighter seen head-on. The round screen in its nose shows a nose-art pin-up, the "flight
// through the clouds" playback animation or the visualization, behind a swinging cover.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer, WMP_PLAY_STATE, type Player } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Clipped } from "@/components/wmp/clip"
import { wmpGif } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets, type ImageName } from "./assets.gen"

const ID = assets.id
const I = assets.images
const M = assets.maps
const P = assets.positions

const INTRO = wmpGif(I["main_intro_anim.gif"])
const SHUTTER = {
  "main_shutter_anim_open.gif": wmpGif(I["main_shutter_anim_open.gif"]),
  "main_shutter_anim_close.gif": wmpGif(I["main_shutter_anim_close.gif"]),
}
const PLAYBACK = wmpGif(I["main_playback.gif"])
const SCREEN_MASK = I["main_screen_mask.png"]
const VIS_MASK = I["main_vismask.png"]
const BG_MASK = I["main_bg_mask.png"]

const W = {
  img: I["main_wbuttongroup.png"],
  hover: wmpGif(I["main_wbuttongroup_hover.gif"]),
  down: wmpGif(I["main_wbuttongroup_down.gif"]),
  hoverDown: wmpGif(I["main_wbuttongroup_dhov.gif"]),
  map: M["main_wbuttongroup_mask.png"],
}
const C_MAP = M["main_cbuttongroup_mask.png"]
const C_PLAY = {
  img: I["main_cbuttongroup_play.png"],
  hover: wmpGif(I["main_cbuttongroup_play_hover.gif"]),
  down: wmpGif(I["main_cbuttongroup_play_down.gif"]),
  dis: I["main_cbuttongroup_play_dis.png"],
}
const C_PAUSE = {
  img: I["main_cbuttongroup_pause.png"],
  hover: wmpGif(I["main_cbuttongroup_pause_hover.gif"]),
  down: wmpGif(I["main_cbuttongroup_pause_down.gif"]),
  dis: I["main_cbuttongroup_pause_dis.png"],
}
const V = {
  img: I["main_visbuttongroup.png"],
  hover: wmpGif(I["main_visbuttongroup_hover.gif"]),
  down: wmpGif(I["main_visbuttongroup_down.gif"]),
  dis: I["main_visbuttongroup_disabled.png"],
}
const GIRL_HOVER = wmpGif(I["main_girl_button_hover.gif"])
const GIRL_DOWN = wmpGif(I["main_girl_button_down.gif"])

type ShutterImage = keyof typeof SHUTTER

type Visual = {
  /** mainIntro.visible */
  intro: boolean
  /** mainShutter.visible / .image */
  shutter: boolean
  shutterImg: ShutterImage
  shutterKey: number
  /** mainScreenGirl.image's number */
  girl: number
  /** mainGirlButton.visible */
  girlButton: boolean
  /** visBg.visible */
  visBg: boolean
  /** playbackAnim.visible / .image ("" = null) */
  playback: boolean
  playbackImg: "main_playback.gif" | "main_screen_mask.png" | null
  playbackKey: number
  /** vis.visible (the visualization subview) */
  vis: boolean
  /** visButtonView.visible, mainVisButtons.enabled */
  visButtonView: boolean
  visButtons: boolean
  /** wbuttons / seekSlider / volume visible (enableButtons / disableButtons) */
  wbuttons: boolean
  seek: boolean
  volume: boolean
  /** wbuttonsShutter.down (sticky) */
  shutterDown: boolean
  /** mainView.timerInterval */
  interval: number
}

// The .wms start-up state (wms:24-472): intro up, cover hidden, timer at 5000 ms.
const INITIAL: Visual = {
  intro: true,
  shutter: false,
  shutterImg: "main_shutter_anim_close.gif",
  shutterKey: 0,
  girl: 1,
  girlButton: true,
  visBg: false,
  playback: false,
  playbackImg: "main_screen_mask.png",
  playbackKey: 0,
  vis: false,
  visButtonView: false,
  visButtons: false,
  wbuttons: true,
  seek: true,
  volume: true,
  shutterDown: false,
  interval: 5000,
}

const isStop = (p: Player) => p.playState === "playing" || p.playState === "paused" || p.playState === "buffering"
const isPlay = (p: Player) => p.playState !== "playing" && p.playState !== "buffering"

const pad = (n: number | string) => (Number(n) < 10 ? `0${n}` : String(n))

/** updateSeekToolTip() (js:285-302): hours < 10 become the string "00", always truthy. */
function seekTip(value: number) {
  const h = Math.floor(value / 3600)
  const m = Math.floor((value - h * 3600) / 60)
  const s = Math.floor(value - m * 60 - h * 3600)
  return `Seek - [${pad(h)}:${pad(m)}:${pad(s)}]`
}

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
  // cfs3.js globals: girlNumber / lastGirl (js:78-79), visMark (js:218), startUpVoodoo (js:115).
  const machine = useRef({ girlNumber: 1, lastGirl: 8, visMark: 1, startUpVoodoo: true, visual: INITIAL })
  const playerRef = useRef(player)
  useEffect(() => {
    playerRef.current = player
  })

  const set = (patch: Partial<Visual>) => {
    const m = machine.current
    m.visual = { ...m.visual, ...patch }
    setVisual(m.visual)
  }
  const v = () => machine.current.visual

  // ---- cfs3.js, statement for statement ----------------------------------------------------

  const saveMainPrefs = () => {
    const m = machine.current
    savePref(ID, "visMark", String(m.visMark))
    savePref(ID, "girlNumber", String(m.girlNumber))
  }

  const loadMainPrefs = () => {
    const m = machine.current
    const visMark = loadPref(ID, "visMark", "--")
    m.visMark = visMark !== "--" ? Number(visMark) || 0 : 1 // visMark--; visMark++; (string → number)
    const girl = loadPref(ID, "girlNumber", "--")
    m.girlNumber = girl !== "--" ? Number(girl) || 1 : 1
  }

  const disableVisButtons = () => set({ visButtons: false })
  const hideVisButtons = () => set({ visButtonView: false, visButtons: false })
  const showVisButtons = () => set({ visButtonView: true, visButtons: false })
  const enableVisButtons = () => {
    if (!machine.current.startUpVoodoo) set({ visButtonView: true, visButtons: true })
  }
  const disableButtons = () => {
    set({ wbuttons: false, girlButton: false, seek: false, volume: false })
    hideVisButtons()
  }
  const enableButtons = () => set({ wbuttons: true, girlButton: true, seek: true, volume: true })

  // killVis() (js:211-216): visBg is left alone.
  const killVis = () => {
    disableVisButtons()
    set({ playback: false, vis: false, playbackImg: null })
  }

  // toggleVis() (js:220-245)
  const toggleVis = () => {
    const m = machine.current
    if (v().shutter) return
    killVis()
    enableVisButtons()
    switch (m.visMark) {
      case 1: // the flight through the clouds
        set({ girlButton: false, visBg: true, playback: true, playbackImg: "main_playback.gif", playbackKey: v().playbackKey + 1 })
        break
      case 2: // the visualization
        set({ visBg: true, vis: true, girlButton: false })
        break
      case 3: // the pin-up
        set({ visBg: false, girlButton: true })
        m.visMark = 0
        break
    }
    saveMainPrefs()
  }

  // toggleShutter() (js:61-76). The sticky element has already flipped `down`.
  const toggleShutter = () => {
    killVis()
    set({ shutter: true, interval: 1800 })
    hideVisButtons()
    if (v().shutterDown) {
      set({ shutterImg: "main_shutter_anim_close.gif", shutterKey: v().shutterKey + 1, interval: 0, girlButton: false })
    } else {
      set({ shutterImg: "main_shutter_anim_open.gif", shutterKey: v().shutterKey + 1, girlButton: true })
    }
  }

  // hideIntro() (js:53-58)
  const hideIntro = () => {
    set({ intro: false, shutterDown: false })
    toggleShutter()
    enableButtons()
  }

  // checkPlayerState() (js:124-178). Video media would force visMark = 3 and open the video
  // window (toggleVid); music plays as audio here, so that branch never runs.
  const checkPlayerState = () => {
    const p = playerRef.current
    killVis()
    switch (WMP_PLAY_STATE[p.playState]) {
      case 1: // stopped
        set({ girlButton: true })
        break
      case 2: // paused
      case 3: // playing
        set({ girlButton: false })
        if (v().intro) hideIntro()
        enableButtons()
        toggleVis()
        break
    }
    if (isPlay(p)) {
      killVis()
      disableVisButtons()
      set({ girlButton: true })
    }
    // updateMetadata(): derived below.
  }

  // mainTimer() (js:31-51)
  const mainTimer = () => {
    const m = machine.current
    if (!v().intro) {
      if (v().shutter) {
        if (v().shutterDown) {
          // Unreachable: toggleShutter() stops the timer whenever the cover is down.
          hideVisButtons()
          killVis()
          toggleShutter()
          set({ interval: 1800 })
        } else {
          m.startUpVoodoo = false
          set({ girl: m.girlNumber, shutter: false, interval: 0 })
          showVisButtons()
          checkPlayerState()
        }
      }
    } else {
      hideIntro()
    }
  }

  // switchGirl() (js:81-84): the "Change Pin-Up" rivet.
  const switchGirl = () => {
    const m = machine.current
    m.girlNumber = m.girlNumber < m.lastGirl ? m.girlNumber + 1 : 1
    set({ girl: m.girlNumber })
  }

  // mainStartUp() (js:15-29). No sounds, so the intro needs no `powered` gate.
  useEffect(() => {
    loadMainPrefs()
    disableButtons()
    if (isStop(playerRef.current)) enableButtons()
    checkPlayerState()
    // mainShutDown(): saveMainPrefs() (the effect type is shared through useVisPreset).
    return saveMainPrefs
    // Runs once, like the view's onLoad / onClose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // <player PlayState_onchange / OpenState_onchange / currentPlaylist_onChange="checkPlayerState()">
  const watched = `${player.playState}|${player.mediaOpen}|${player.playlist?.album.name ?? ""}`
  const lastWatched = useRef(watched)
  useEffect(() => {
    if (lastWatched.current === watched) return
    lastWatched.current = watched
    checkPlayerState()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watched])

  useViewTimer(visual.interval, mainTimer)

  // viewHotKeys() (js:363-398): Winamp keys, L open file, P playlist. F (102/70) is an empty case.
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
  const canStop = isStop(player)
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""
  const transport = (pause: boolean) => [
    pause
      ? { color: "00ff00", tooltip: "Pause", onClick: player.pause }
      : { color: "00ff00", tooltip: "Play", onClick: player.play, enabled: isPlay(player) },
    { color: "ff0000", tooltip: "Stop", onClick: player.stop, enabled: canStop },
    { color: "00ffff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
    { color: "0000ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
    // theme.openDialog('FILE_OPEN'): the file dialog becomes the music library.
    { color: "ffff00", tooltip: "Open File", onClick: views.openLibrary },
  ]

  return (
    <div style={{ position: "relative", width: 584, height: 321 }}>
      {/* mainBody (z1): the plane silhouette (main_bg_mask.png, white = cut) with its children */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `url(${I["main_bg.jpg"].src})`,
            clipPath: `path('${BG_MASK.region}')`,
            pointerEvents: "auto",
          }}
        />
        <Clipped x={210} y={97} z={2} w={163} h={163} clip={SCREEN_MASK}>
          <Picture img={I[`main_screen_girl_${visual.girl}.jpg` as ImageName]} />
        </Clipped>
        <ImageButton
          x={271}
          y={258}
          z={3}
          img={I["main_girl_button.gif"]}
          hover={GIRL_HOVER}
          down={GIRL_DOWN}
          visible={visual.girlButton}
          tooltip="Change Pin-Up"
          onClick={switchGirl}
        />
        <Clipped x={210} y={97} z={3} w={163} h={163} clip={SCREEN_MASK} visible={visual.visBg}>
          <Picture img={I["main_visbg.gif"]} />
        </Clipped>
        <Layer x={183} y={70} z={10} img={INTRO} visible={visual.intro} passThrough />
        <Layer x={210} y={97} z={11} w={163} h={163} visible={visual.shutter}>
          <Picture key={visual.shutterKey} img={SHUTTER[visual.shutterImg]} style={{ position: "absolute" }} />
        </Layer>
        {visual.playbackImg && (
          <Clipped x={210} y={97} z={55} w={163} h={163} clip={VIS_MASK} visible={visual.playback}>
            <Picture key={visual.playbackKey} img={visual.playbackImg === "main_playback.gif" ? PLAYBACK : I["main_screen_mask.png"]} />
          </Clipped>
        )}
      </div>

      {/* vis (z10): the visualization inside the inner dial, passThrough */}
      <Clipped x={210} y={97} z={10} w={163} h={163} clip={VIS_MASK} visible={visual.vis}>
        <Visualizer w={163} h={163} preset={vis.index} playing={playing} />
      </Clipped>

      {/* visButtonView (z6) in the top notch of the screen */}
      <Layer x={261} y={98} z={6} img={V.dis} visible={visual.visButtonView} shaped>
        <ButtonGroup
          img={V.img}
          hover={V.hover}
          down={V.down}
          disabledImg={V.dis}
          map={M["main_visbuttongroup_mask.png"]}
          elements={[
            {
              color: "ffff00",
              tooltip: "Previous Vis Effect Preset",
              onClick: vis.previous,
              enabled: visual.visButtons && visual.vis,
            },
            {
              color: "ff0000",
              tooltip: "Visual Effects",
              enabled: visual.visButtons,
              // toggleVis(visMark++): the post-increment runs first, so toggleVis reads the new value.
              onClick: () => {
                machine.current.visMark++
                toggleVis()
              },
            },
            { color: "00ff00", tooltip: "Next Vis Effect Preset", onClick: vis.next, enabled: visual.visButtons && visual.vis },
          ]}
        />
      </Layer>

      {/* cbuttons (z6): play group while not playing, pause group while playing */}
      <ButtonGroup
        x={181}
        y={206}
        z={6}
        img={C_PLAY.img}
        hover={C_PLAY.hover}
        down={C_PLAY.down}
        disabledImg={C_PLAY.dis}
        map={C_MAP}
        visible={!playing}
        elements={transport(false)}
      />
      <ButtonGroup
        x={181}
        y={206}
        z={6}
        img={C_PAUSE.img}
        hover={C_PAUSE.hover}
        down={C_PAUSE.down}
        disabledImg={C_PAUSE.dis}
        map={C_MAP}
        visible={playing}
        elements={transport(true)}
      />

      <CustomSlider
        x={320}
        y={204}
        z={4}
        img={I["main_seek_frames.png"]}
        hoverImg={I["main_seek_frames_hover.png"]}
        pos={P["main_seek_mask.png"]}
        max={player.duration}
        value={player.position}
        onCommit={(t) => player.seek(t)}
        visible={visual.seek}
        tooltip={seekTip(player.position)}
        onKeyDown={(e) => {
          // seekUpDown(event) (js:325-344): inverted. Right/Up rewind, Left/Down go forward
          // (jumping to exactly 1000 s past 900 s).
          const t = player.position
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(t > 10 ? t - 10 : 0)
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(t < 900 ? t + 10 : 1000)
        }}
      />
      <CustomSlider
        x={365}
        y={150}
        z={4}
        img={I["main_volume_frames.png"]}
        hoverImg={I["main_volume_frames_hover.png"]}
        pos={P["main_volume_mask.png"]}
        max={100}
        value={player.volume}
        onChange={(n) => player.setVolume(n)}
        visible={visual.volume}
        tooltip={`Volume - [${Math.round(player.volume)}%]`}
        onKeyDown={(e) => {
          // volUpDown(event) (js:304-323)
          const n = player.volume
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(n < 95 ? n + 5 : 100)
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(n > 5 ? n - 5 : 0)
        }}
      />

      {/* wbuttons (z5): the round buttons on the cowling */}
      <ButtonGroup
        x={196}
        y={70}
        z={5}
        img={W.img}
        hover={W.hover}
        down={W.down}
        hoverDown={W.hoverDown}
        map={W.map}
        visible={visual.wbuttons}
        elements={[
          { color: "ffffff", tooltip: "Close", onClick: windowManager.close },
          { color: "0000ff", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "00ffff", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          {
            color: "000000",
            tooltip: visual.shutterDown ? "Open Visualization Cover" : "Close Visualization Cover",
            down: visual.shutterDown,
            onClick: () => {
              set({ shutterDown: !v().shutterDown }) // sticky: WMP flips `down` before onClick
              toggleShutter()
            },
          },
          { color: "00ff00", tooltip: "View Combat Flight Simulator 3 Content", onClick: () => views.toggle("content") },
          { color: "ffff00", tooltip: "Open Playlist Window", onClick: () => views.toggle("pl") },
          { color: "ff0000", tooltip: "Open Graphic Equalizer Window", onClick: () => views.toggle("eq") },
        ]}
      />

      {/* meta (z6); clicking it toggles the album window (an addition) */}
      <SkinText
        x={240}
        y={293}
        z={6}
        w={104}
        h={11}
        value={metadata}
        font="Arial Narrow"
        sizePt={7}
        color="#a0a0b0"
        align="center"
        scrolling
        scrollDelay={33}
        scrollAmount={2}
        tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
        onClick={() => views.toggle("album")}
      />
      <SkinText
        x={260}
        y={302}
        z={6}
        w={65}
        h={15}
        value={canStop ? formatTime(player.position) : ""}
        font="Arial Black"
        sizePt={8}
        bold
        color="#808090"
        align="center"
        passThrough
      />
    </div>
  )
}
