"use client"

// XBOX Music Mixer main window (mmixer.wms <view id="mainView">, 344x422; the art is 202x411):
// the purple remote. Its ◐ button switches the whole skin between the green theme (_1) and the
// white-on-lavender theme (_2); its ◉ button closes the screen behind a black glass shutter.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { zeroCs } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, Slider } from "@/components/wmp/sliders"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import { remoteCall } from "@/components/wmp/tsf"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { colorOf, ID, textColor, themed } from "./extras"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const P = assets.positions

/** The 2003 product page, sent to the Internet Archive. */
const MIXER_SITE = "https://web.archive.org/web/2003/http://www.xbox.com/musicmixer"

const SHUTTER = {
  "shutter_close_static.png": I["shutter_close_static.png"],
  "shutter_open_1.gif": zeroCs(I["shutter_open_1.gif"]),
  "shutter_open_2.gif": zeroCs(I["shutter_open_2.gif"]),
  "shutter_close_1.gif": zeroCs(I["shutter_close_1.gif"]),
  "shutter_close_2.gif": zeroCs(I["shutter_close_2.gif"]),
}
type ShutterImage = keyof typeof SHUTTER

export type SideView = "pl" | "eq" | "vis"

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

/** updateSeekToolTip() (js:307-337): "mm:ss / duration", hours only when non-zero. */
function seekTip(value: number, duration: string) {
  const h = Math.floor(value / 3600)
  const m = Math.floor((value - h * 3600) / 60)
  const s = Math.floor(value - m * 60 - h * 3600)
  return `${h === 0 ? "" : `${pad(h)}:`}${pad(m)}:${pad(s)} / ${duration}`
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** `album` / `toggleAlbum`: the album window (not in the original), toggled by the title text. */
  views: Record<SideView, boolean> & { album: boolean; openLibrary: () => void; toggleAlbum: () => void }
}

export function MainView({ windowManager, views }: MainViewProps) {
  const player = usePlayer()
  // eColor: the main window applies the theme at once (toggleColors / loadMainPrefs).
  const [eColor, setEColor] = usePref(ID, "eColor", "--")
  const color = colorOf(eColor)

  // ---- Shutter (js:7-41) ---------------------------------------------------------------------
  // var shutterStatus = true; the screen starts closed (shutterSub = shutter_close_static.png).
  const shutterStatus = useRef(true)
  const [shutter, setShutter] = useState<{ sub: ShutterImage; key: number; static: boolean }>({
    sub: "shutter_close_static.png",
    key: 0,
    static: false,
  })
  // mReturn / mMin / mClose / seek .enabled
  const [screenEnabled, setScreenEnabled] = useState(true)
  // mainView timerInterval="1500" onTimer="toggleShutter()": opens the screen once.
  const [interval, setTimerInterval] = useState(1500)

  /** toggleShutter(): the animation matches the theme at the time of the click. */
  const toggleShutter = () => {
    const theme = colorOf(eColor)
    if (!shutterStatus.current) {
      setShutter((s) => ({ sub: `shutter_close_${theme}.gif`, key: s.key + 1, static: true }))
      setScreenEnabled(false)
      shutterStatus.current = !shutterStatus.current
      setTimerInterval(0)
    } else {
      setShutter((s) => ({ sub: `shutter_open_${theme}.gif`, key: s.key + 1, static: false }))
      setScreenEnabled(true)
      shutterStatus.current = !shutterStatus.current
      setTimerInterval(0)
    }
  }
  useViewTimer(interval, toggleShutter)

  /** toggleColors() (js:806-822) */
  const toggleColors = () => setEColor(eColor === "true" ? "false" : "true")

  // viewHotKeys() (js:245-274): Winamp keys; L is openFile('file') (the library here).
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
    }
  })

  // ---- Display -------------------------------------------------------------------------------
  const playing = player.playState === "playing"
  const canStop = playing || player.playState === "paused" || player.playState === "buffering"
  // updateMetadata('status') (js:191-229): "<status> - <author> - <name>" once media is open.
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")
  // The volume tooltip is the number while it changes and "Volume" again on mouse-up.
  const [volTip, setVolTip] = useState("Volume")
  // updateToolTip(id, button, tip): Show/Hide by the window's pref, recomputed on mouse-over.
  const tip = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const text = textColor(color)

  return (
    <div style={{ position: "relative", width: 344, height: 422 }}>
      <Layer z={1} img={I["main_back.png"]} shaped />
      <Layer x={22} y={78} z={2} img={I["m_cover.png"]} visible={color === 2} />

      {/* mainBackFrame */}
      <Layer z={3} w={344} h={422}>
        <SkinText
          x={52}
          y={172}
          w={98}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={8}
          color={text}
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={views.toggleAlbum}
        />
        <SkinText
          x={72}
          y={140}
          z={2}
          w={60}
          value={canStop ? formatTime(player.position) : "00:00"}
          font="Arial"
          sizePt={11}
          bold
          color={text}
          align="center"
          passThrough
        />

        <ImageButton
          x={80}
          y={24}
          z={10}
          img={themed("m_pause_no", color)}
          hover={themed("m_pause_hov", color)}
          down={themed("m_pause_do", color)}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ButtonGroup
          x={38}
          y={13}
          img={themed("m_set1_no", color)}
          hover={themed("m_set1_hov", color)}
          down={themed("m_set1_do", color)}
          disabledImg={themed("m_set1_dis", color)}
          map={M["m_set1_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "0033ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            // openFile('file'): the file dialog becomes the music library.
            { color: "0066ff", tooltip: "Open Media File", onClick: views.openLibrary },
            { color: "0099ff", tooltip: "Stop", onClick: player.stop, enabled: canStop },
            { color: "00ccff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "00ffff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser, enabled: screenEnabled },
            { color: "00ffcc", tooltip: "Minimize", onClick: () => remoteCall(ID, "minimizeView"), enabled: screenEnabled },
            { color: "00ff99", tooltip: "Close", onClick: () => remoteCall(ID, "exitView"), enabled: screenEnabled },
          ]}
        />

        <Slider
          x={48}
          y={162}
          w={108}
          h={8}
          track={themed("seek_slider", color)}
          thumb={themed("seek_thumb", color)}
          thumbHover={themed("seek_thumb_hov", color)}
          borderSize={4}
          min={0}
          max={player.duration}
          value={player.position}
          onCommit={(t) => player.seek(t)}
          enabled={screenEnabled}
          tooltip={(t) => (player.mediaOpen && player.duration ? seekTip(t, durationString) : "Seek")}
        />

        <ImageButton
          x={51}
          y={238}
          img={I["m_logo_no.png"]}
          hover={I["m_logo_hov.png"]}
          down={I["m_logo_do.png"]}
          tooltip="Visit XBOX Music Mixer Website"
          onClick={() => openExternal(MIXER_SITE)}
        />

        <ButtonGroup
          x={70}
          y={263}
          img={themed("m_set2_no", color)}
          hover={themed("m_set2_hov", color)}
          down={themed("m_set2_do", color)}
          map={M["m_set2_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Toggle Skin Colors", onClick: toggleColors },
            // shutterButton has no upToolTip.
            { color: "0033ff", onClick: toggleShutter },
            { color: "0066ff", tooltip: tip(views.eq, "Equalizer"), onClick: () => remoteCall(ID, "remoteCallEq") },
            { color: "0099ff", tooltip: tip(views.pl, "Playlist"), onClick: () => remoteCall(ID, "remoteCallPl") },
            { color: "00ccff", tooltip: tip(views.vis, "Visualizations"), onClick: () => remoteCall(ID, "remoteCallVis") },
            {
              color: "00ffff",
              tooltip: player.mute ? "Sound" : "Mute",
              down: player.mute,
              onClick: () => player.setMute(!player.mute),
            },
          ]}
        />

        {/* The strip is picked at run time (volume_1 / volume_2.png, 24 frames stacked). */}
        <CustomSlider
          x={57}
          y={371}
          layout="vertical"
          img={themed("volume", color)}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v)))
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          tooltip={volTip}
          onKeyDown={(e) => {
            // volKey(event) (js:365-389): Right/Up +5, Left/Down -5, then unmute.
            const v = player.volume
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(v < 95 ? v + 5 : 100)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(v > 5 ? v - 5 : 0)
            if (e.key.startsWith("Arrow")) player.setMute(false)
          }}
        />
      </Layer>

      {/* shutterSub (z20, passThrough). shutterStatic, its child, belongs under the animation: the
          close GIF ends on a transparent frame. */}
      <Layer x={36} y={93} z={20} w={129} h={127} passThrough>
        {shutter.static && <Picture img={I["shutter_close_static.png"]} style={{ position: "absolute" }} />}
        <Picture key={shutter.key} img={SHUTTER[shutter.sub]} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}
