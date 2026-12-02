"use client"

// Halo 2 main window (halo2.wms <view id="mainView">, 327x294): Master Chief's armour ring
// around an amber visor. A bronze "2" plate covers the visor until the intro opens it.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

/** The HALO 2 logo's halo2.com link, long gone: its 2004 Internet Archive snapshot. */
const HALO2_COM = "https://web.archive.org/web/2004/http://www.halo2.com/"

export type SoundName = keyof typeof assets.sounds
export type SideView = "pl" | "eq" | "vis" | "info" | "album"
export type Views = Record<SideView, boolean> & {
  toggle: (view: SideView) => void
  openLibrary: () => void
}

type ShutterImage = "m_shutter_static.png" | "m_shutter_open.gif" | "m_shutter_close.gif"
type Visual = {
  /** shutterSub.backgroundImage (a new key restarts the GIF, as reassigning it did). */
  shutter: ShutterImage
  shutterKey: number
  /** shutterStatic.visible: the still plate under the animation. */
  staticPlate: boolean
  /** mainBackGroup2.visible: the visor UI. Visible from the start, under the passThrough plate. */
  visor: boolean
  /** btnShutter.upToolTip */
  shutterTip: string
}

const INITIAL: Visual = {
  shutter: "m_shutter_static.png",
  shutterKey: 0,
  staticPlate: false,
  visor: true,
  shutterTip: "Close Shutter",
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  soundFx: boolean
  playSound: (name: SoundName) => void
  views: Views
  /** theme.savePreference('infoStart', 'true'): from now on the info window plays imode.wav. */
  onIntroDone: () => void
}

/** drawSeekDigits(), statement for statement. JS `%` keeps the sign, so negative times draw blank. */
function seekDigits(seconds: number) {
  seconds = seconds - (seconds % 1)
  const d4 = seconds % 10
  seconds = seconds - (seconds % 10)
  const d3 = (seconds % 60) / 10
  seconds = seconds - (seconds % 60)
  seconds = seconds / 60
  const d2 = seconds % 10
  seconds = seconds - (seconds % 10)
  const d1 = seconds / 10
  return [d1, d2, d3, d4]
}

/** updateSeekToolTip(): "mm:ss / duration", with "0h:" in front past an hour. */
function seekTip(value: number, duration: number) {
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n))
  const h = Math.floor(value / 3600)
  const m = Math.floor((value - h * 3600) / 60)
  const s = Math.floor(value - m * 60 - h * 3600)
  return `${h === 0 ? "" : `${pad(h)}:`}${pad(m)}:${pad(s)} / ${formatTime(duration)}`
}

export function MainView({ windowManager, powered, soundFx, playSound, views, onIntroDone }: MainViewProps) {
  const player = usePlayer()
  const [visual, setVisual] = useState<Visual>(INITIAL)
  // mainView timerInterval="1000" onTimer="introStart()"
  const [timer, setTimer] = useState(1000)
  const machine = useRef({ introStatus: false, shutterStatus: false })

  // halo2.js introStart(), statement for statement. With skin sounds on, the first tick (1 s)
  // starts the 17 s shutter_intro.wav and waits 8 s more; the plate opens at 9 s. With skin
  // sounds off (the EQ window's "wavelength" button), the plate opens on the first tick, silently:
  // TheSkinsFactory's "shortened intro".
  const introStart = () => {
    const m = machine.current
    if (soundFx && !m.introStatus) {
      playSound("shutter_intro.wav")
      setTimer(8000)
      m.introStatus = !m.introStatus
    } else {
      setVisual((v) => ({
        ...v,
        shutter: "m_shutter_open.gif",
        shutterKey: v.shutterKey + 1,
        staticPlate: false,
        visor: true,
        shutterTip: "Close Shutter",
      }))
      // Not "= true": if the shutter button was clicked during the intro, this desyncs it
      // (the next click replays the opening), as in the original.
      m.shutterStatus = !m.shutterStatus
      onIntroDone()
      setTimer(0)
    }
  }
  // The intro waits for the first click/keypress on the page so its soundtrack isn't blocked.
  useViewTimer(powered ? timer : 0, introStart)

  // toggleShutter(). The sound names are swapped in the original: closing plays shutter_open.wav.
  const toggleShutter = () => {
    const m = machine.current
    if (m.shutterStatus) {
      setVisual((v) => ({
        ...v,
        shutter: "m_shutter_close.gif",
        shutterKey: v.shutterKey + 1,
        staticPlate: true,
        visor: false,
        shutterTip: "Open Shutter",
      }))
      m.shutterStatus = !m.shutterStatus
      playSound("shutter_open.wav")
    } else {
      setVisual((v) => ({
        ...v,
        shutter: "m_shutter_open.gif",
        shutterKey: v.shutterKey + 1,
        staticPlate: false,
        visor: true,
        shutterTip: "Close Shutter",
      }))
      m.shutterStatus = !m.shutterStatus
      playSound("shutter_close.wav")
    }
  }

  // onHotKeyPress() (every view, even the invisible controlView): Winamp keys. "L" called
  // openMediaFile() without its 'file' argument, so it never opened anything; kept that way.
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
    }
  })

  // Time display: elapsed or remaining (SetTimeShowState). onLoadMain() inverts the saved
  // seekStatus and toggles it once, so a first run (no preference) starts on remaining time.
  const [seekPref, setSeekPref] = usePref(ID, "seekStatus", "--")
  const seekStatus = seekPref === "--" ? false : seekPref.toLowerCase() === "true"
  const setTimeShowState = () => setSeekPref(String(!seekStatus))

  // VOL / SEEK labels: disabled buttons at alphaBlend 0 that fade in while the arc is hovered.
  const [volLabel, setVolLabel] = useState(false)
  const [seekLabel, setSeekLabel] = useState(false)
  const [volTip, setVolTip] = useState("Volume")
  const [seekDrag, setSeekDrag] = useState<number | null>(null)

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const hasPlaylist = !!player.playlist

  // updateMetadata(): "status - author - name" once media is open, "author - name" before.
  const song = player.current
  const metadata = song
    ? player.mediaOpen
      ? [player.status, song.artist.name, song.song.title].filter(Boolean).join(" - ")
      : `${song.artist.name} - ${song.song.title}`
    : ""

  const seekValue = seekDrag ?? player.position
  const digits = hasPlaylist ? seekDigits(seekStatus ? seekValue : player.duration - seekValue) : [0, 0, 0, 0]
  const timeTip = seekStatus ? "Click to show remaining time" : "Click to show elapsed time"
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  const clock = (key: string, x: number, w: number, img: (typeof I)[keyof typeof I], offset = 0, tip?: string) => (
    <div
      key={key}
      role="button"
      aria-label={tip ?? "Time"}
      title={tip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={setTimeShowState}
      style={{
        position: "absolute",
        left: x,
        top: 0,
        width: w,
        height: 13,
        backgroundImage: `url(${img.src})`,
        backgroundPosition: `${offset}px 0`,
        backgroundRepeat: "no-repeat",
        cursor: "default",
        pointerEvents: "auto",
      }}
    />
  )

  return (
    <div style={{ position: "relative", width: 327, height: 294 }}>
      <Layer img={I["main_back.png"]} shaped />

      {/* mainBackGroup2: the visor. No zIndex (and no stacking context here), so its controls sit
          under the shutter plate (z 20) while its clock (z 30) draws over it. */}
      <Layer w={327} h={294} visible={visual.visor}>
        <SkinText
          x={103}
          y={115}
          w={118}
          h={30}
          value={metadata}
          font="Tahoma"
          sizePt={8}
          bold
          color="#fec017"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={showHide(views.album, "Album Info")}
          onClick={() => views.toggle("album")}
        />
        <Layer x={107} y={76} img={I["vol_text_hov.gif"]} opacity={volLabel ? 1 : 0} fadeMs={200} passThrough />
        <Layer x={188} y={76} img={I["seek_text_hov.gif"]} opacity={seekLabel ? 1 : 0} fadeMs={200} passThrough />

        <CustomSlider
          x={83}
          y={66}
          img={I["volume.png"]}
          hoverImg={I["volume_hov.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          tooltip={volTip}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v)))
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          onHover={() => setVolLabel(true)}
          onLeave={() => setVolLabel(false)}
          onKeyDown={(e) => {
            // onVolKeyPress(): ±5, and any key at all unmutes.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
            player.setMute(false)
          }}
        />

        <ImageButton
          x={107}
          y={129}
          z={10}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.png"]}
          down={I["m_logo_no.png"]}
          tooltip="Halo 2"
          onClick={() => {
            playSound("logo.wav")
            openExternal(HALO2_COM)
          }}
        />

        <ButtonGroup
          x={94}
          y={160}
          img={I["m_set_no.png"]}
          hover={I["m_set_hov.png"]}
          down={I["m_set_do.png"]}
          map={M["m_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: player.mute,
              tooltip: player.mute ? "Sound" : "Mute",
              onClick: () => player.setMute(!player.mute),
            },
            { color: "0033ff", tooltip: showHide(views.info, "Halo 2 Information"), onClick: () => views.toggle("info") },
            {
              color: "0066ff",
              tooltip: "Open Media File",
              onClick: () => {
                playSound("button.wav")
                views.openLibrary()
              },
            },
            {
              color: "0099ff",
              tooltip: showHide(views.vis, "Visualizations"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("vis")
              },
            },
            {
              color: "00ccff",
              tooltip: showHide(views.pl, "Playlist"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("pl")
              },
            },
            {
              color: "00ffff",
              tooltip: showHide(views.eq, "Equalizer"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("eq")
              },
            },
          ]}
        />

        <CustomSlider
          x={198}
          y={66}
          img={I["seek.png"]}
          hoverImg={I["seek_hov.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={seekValue}
          enabled={player.mediaOpen}
          tooltip={seekDrag !== null && player.mediaOpen ? seekTip(seekDrag, player.duration) : "Seek"}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          onHover={() => setSeekLabel(true)}
          onLeave={() => setSeekLabel(false)}
          onKeyDown={(e) => {
            // onSeekKeyPress(): ±10 s, only with media open.
            if (!player.mediaOpen) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.seek(Math.min(player.duration, player.position + 10))
          }}
        />

        {/* The clock: digit film strips in 19 px windows, shifted by -digit * 19. zIndex 30 is
            absolute for a subview, so it draws over the shutter plate while the intro runs. */}
        <div style={{ position: "absolute", left: 121, top: 97, width: 78, height: 13, zIndex: 30 }}>
          {clock("sign", 38, 9, I["time_sign.png"])}
          {!seekStatus && clock("dash", 0, 9, I["time_dash.png"])}
          {digits.map((d, i) =>
            clock(`t${i}`, [7, 23, 44, 59][i], 19, I[`time_${i + 1}.png` as "time_1.png"], -d * 19, timeTip),
          )}
        </div>
      </Layer>

      {/* mainBackGroup1 (z 30): shutter button and the window buttons */}
      <Layer z={30} w={327} h={294}>
        <ImageButton
          x={238}
          y={17}
          img={I["m_shutter_no.png"]}
          hover={I["m_shutter_hov.png"]}
          down={I["m_shutter_do.png"]}
          tooltip={visual.shutterTip}
          onClick={toggleShutter}
        />
        <ImageButton
          x={140}
          y={72}
          img={I["m_min_no.png"]}
          hover={I["m_min_hov.png"]}
          down={I["m_min_do.png"]}
          tooltip="Minimize"
          onClick={windowManager.minimize}
        />
        <ImageButton
          x={155}
          y={72}
          img={I["m_full_no.png"]}
          hover={I["m_full_hov.png"]}
          down={I["m_full_do.png"]}
          tooltip="Return To Full Mode"
          onClick={windowManager.openSkinChooser}
        />
        <ImageButton
          x={171}
          y={72}
          img={I["m_close_no.png"]}
          hover={I["m_close_hov.png"]}
          down={I["m_close_do.png"]}
          tooltip="Close"
          onClick={windowManager.close}
        />
      </Layer>

      {/* mainBackGroup3 (z 30): the transport on the armour's trigger block */}
      <Layer z={30} w={327} h={294}>
        <ButtonGroup
          x={205}
          y={172}
          img={I["m_trans_no.png"]}
          hover={I["m_trans_hov.png"]}
          down={I["m_trans_do.png"]}
          map={M["m_trans_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Play",
              enabled: !playing,
              onClick: () => {
                playSound("button.wav")
                player.play()
              },
            },
            {
              color: "0033ff",
              tooltip: "Previous",
              enabled: hasPlaylist,
              onClick: () => {
                playSound("button.wav")
                player.previous()
              },
            },
            {
              color: "0066ff",
              tooltip: "Stop",
              enabled: stopAvailable,
              onClick: () => {
                playSound("button.wav")
                player.stop()
              },
            },
            {
              color: "0099ff",
              tooltip: "Next",
              enabled: hasPlaylist,
              onClick: () => {
                playSound("button.wav")
                player.next()
              },
            },
          ]}
        />
        <ButtonGroup
          x={215}
          y={182}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          map={M["m_pause_map.png"]}
          visible={playing}
          elements={[
            {
              color: "0000ff",
              tooltip: "Pause",
              onClick: () => {
                playSound("button.wav")
                player.pause()
              },
            },
          ]}
        />
      </Layer>

      {/* shutterSub (z 20, passThrough): the bronze plate. shutterStatic (z 19) is a child below its
          parent's z, so it draws under the GIF, and the close animation ends on it. */}
      <Layer x={69} y={55} z={20} w={187} h={168}>
        {visual.staticPlate && <Picture img={I["m_shutter_static.png"]} style={{ position: "absolute" }} />}
        <Picture key={visual.shutterKey} img={I[visual.shutter]} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}
