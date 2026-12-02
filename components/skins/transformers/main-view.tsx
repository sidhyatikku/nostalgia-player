"use client"

// Transformers main window (skreooo.wms <view id="mainView">, 312x431): Bumblebee's head.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets, type ImageName } from "./assets.gen"
import { SHUTTER_CLOSE, SHUTTER_OPEN, TButton } from "./extras"

const I = assets.images
const P = assets.positions

/** reooo.com in 2007, from the Internet Archive. */
export const openReooo = () => openArchived(2007, "http://reooo.com/")

type SoundName = keyof typeof assets.sounds

/** The controlView's preference mailboxes (theme.savePreference(name, 'true')). */
export type Mailbox = "remoteCallPl" | "remoteCallEq" | "remoteCallVis" | "remoteCallInfo" | "minimizeView" | "exitView"

type Shutter = {
  /** shutterAnim.backgroundImage */
  anim: "shutter_static.png" | "open" | "close"
  key: number
  /** shutterStatic.visible */
  still: boolean
  /** mainBackFrame.visible */
  controls: boolean
  tip: string
}

type MainViewProps = {
  powered: boolean
  windowManager: SkinProps["windowManager"]
  /** checkSoundPref(file): plays only while the skin-sound preference is on. */
  sound: (name: SoundName) => void
  views: {
    pl: boolean
    eq: boolean
    vis: boolean
    /** The album window (not in the original): the title text toggles it. */
    album: boolean
    openLibrary: () => void
    toggleAlbum: () => void
  }
  mailbox: (name: Mailbox) => void
}

export function MainView({ powered, windowManager, sound, views, mailbox }: MainViewProps) {
  const player = usePlayer()

  // ----- the shutter (timerEvent / toggleShutter, js:126-197) ------------------------------------
  const [shutter, setShutter] = useState<Shutter>({
    anim: "shutter_static.png",
    key: 0,
    still: false,
    controls: true,
    tip: "关闭动画",
  })
  const m = useRef({ introStatus: false, shutterStatus: false, shutter })
  const [timer, setTimer] = useState(150) // <view timerInterval="150" onTimer="timerEvent()">
  const commit = (s: Shutter) => {
    m.current.shutter = s
    setShutter(s)
  }

  /** timerEvent() (js:129-142). The sound-bearing intro waits for the first click. */
  const timerEvent = () => {
    if (!m.current.introStatus) {
      commit({ ...m.current.shutter, anim: "open", key: m.current.shutter.key + 1 })
      m.current.introStatus = true
      sound("shutter_open.wav")
      // timerInterval = 50, then checkOnState() every tick: it throws on the missing plOn
      // indicator (commented out of the wms), so the loop does nothing. Not run here.
      setTimer(0)
    }
  }
  useViewTimer(powered ? timer : 0, timerEvent)

  /** toggleShutter() (js:177-197), statement for statement. */
  const toggleShutter = () => {
    const s = { ...m.current.shutter }
    if (!m.current.shutterStatus) {
      s.anim = "close"
      s.key++
      s.still = true
      s.tip = "打开动画" // locOpenShutter
      s.controls = false
      m.current.shutterStatus = !m.current.shutterStatus
      sound("shutter_close.wav")
    } else {
      s.anim = "open"
      s.key++
      s.still = false
      s.tip = "关闭动画" // locCloseShutter
      s.controls = true
      m.current.shutterStatus = !m.current.shutterStatus
      sound("shutter_open.wav")
    }
    commit(s)
  }

  // ----- metadata (updateMetadata, js:281-319) ------------------------------------------------
  // onLoadMain() died in SetTimeShowState() (the clock digits are commented out of the wms)
  // before its updateMetadata('status') call, so the title stays blank until the first event.
  const [metadata, setMetadata] = useState("")
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  // The player's events, picked up while rendering (React's "adjust state on change" pattern).
  const [last, setLast] = useState({ status: player.status, playlist: player.playlist })
  if (last.status !== player.status || last.playlist !== player.playlist) {
    setLast({ status: player.status, playlist: player.playlist })
    const metaAuthor = author !== "" ? author + " - " : ""
    if (last.status !== player.status) {
      // status_onChange="updateMetadata('status')": nothing unless media is open.
      if (player.mediaOpen) setMetadata((player.status !== "" ? player.status + " - " : "") + metaAuthor + name)
    } else if (player.playlist?.album.songs.length) {
      // currentPlaylist_onChange="updateMetadata('playlist')": with media open it appends the
      // title to what is already there (the template's duplicate-title bug).
      if (!player.mediaOpen) setMetadata(metaAuthor + name)
      else setMetadata((v) => v + name)
    }
  }

  // ----- mute art (mutePlayer, js:5-17): set by script, only after the first click --------------
  const [muteDown, setMuteDown] = useState<ImageName | null>(null)
  const mutePlayer = () => {
    if (player.mute) {
      player.setMute(!player.mute)
      setMuteDown("btn_sound.png")
    } else {
      player.setMute(!player.mute)
      setMuteDown("btn_nosound.png")
    }
  }

  // ----- SoundNum: no binding; set at load and by volChange() ----------------------------------
  const [soundNum, setSoundNum] = useState(player.volume) // onLoadMain: SoundNum.value = volume
  /** volChange(action) (js:550-572): + doesn't unmute, − does. */
  const volChange = (action: 0 | 1) => {
    let v = player.volume
    if (action === 1) {
      v = v < 95 ? v + 5 : 100
    } else {
      v = v > 5 ? v - 5 : 0
      player.setMute(false)
    }
    player.setVolume(v)
    setSoundNum(v)
  }

  const click = (fn: () => void) => () => {
    sound("click.wav")
    fn()
  }
  const showHide = (open: boolean, show: string, hide: string) => (open ? hide : show)
  const playing = player.playState === "playing"
  const hasList = !!player.playlist
  const position = player.playState === "playing" || player.playState === "paused" || player.playState === "buffering"
  const shutterImg = shutter.anim === "open" ? SHUTTER_OPEN : shutter.anim === "close" ? SHUTTER_CLOSE : I["shutter_static.png"]

  return (
    <div style={{ position: "relative", width: 312, height: 431 }}>
      <Layer z={1} img={I["background.png"]} shaped />

      {/* mainBackSet2: the shutter key stays when the controls go. */}
      <Layer z={10} w={312} h={431}>
        <TButton x={94} y={47} n="03" tip={shutter.tip} onClick={toggleShutter} />
      </Layer>

      {/* mainBackFrame (wms:31-109) */}
      <Layer z={10} w={312} h={431} visible={shutter.controls}>
        <SkinText
          x={105}
          y={148}
          w={101}
          h={20}
          value={metadata}
          font="Arial"
          sizePt={8}
          color="#4876FF"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={views.toggleAlbum}
        />
        <SkinText
          x={130}
          y={125}
          w={60}
          value={position ? formatTime(player.position) : ""}
          font="Arial"
          sizePt={12}
          bold
          color="#4876FF"
          align="center"
          passThrough
        />

        <TButton x={94} y={61} n="05" tip="最小化" onClick={click(() => mailbox("minimizeView"))} />
        <TButton x={136} y={61} n="06" tip="返回至完整模式" onClick={click(windowManager.openSkinChooser)} />
        {/* Close: theme.savePreference('exitView','true'), without the click sound. */}
        <TButton x={174} y={61} n="07" tip="关闭" onClick={() => mailbox("exitView")} />
        <TButton x={94} y={84} n="09" tip="菜单" onClick={click(() => mailbox("remoteCallInfo"))} />

        {/* locShowVis / locHideVis say "video window" for the visualizations. */}
        <TButton
          x={52}
          y={94}
          n="11"
          tip={showHide(views.vis, "打开视频窗口", "关闭视频窗口")}
          onClick={click(() => mailbox("remoteCallVis"))}
        />
        <TButton x={52} y={117} n="15" tip="打开文件" onClick={click(views.openLibrary)} />
        <TButton
          x={217}
          y={94}
          n="12"
          tip={showHide(views.pl, "打开播放列表", "关闭播放列表")}
          onClick={click(() => mailbox("remoteCallPl"))}
        />
        <TButton
          x={217}
          y={117}
          n="16"
          tip={showHide(views.eq, "打开控制板", "关闭控制板")}
          onClick={click(() => mailbox("remoteCallEq"))}
        />

        {/* id="btnTop" and id="mute" on one element; the script uses btnTop. */}
        <ImageButton
          x={94}
          y={168}
          img={I["btn_sound.png"]}
          down={muteDown ? I[muteDown] : I["btn_sound.png"]}
          isDown={player.mute}
          tooltip="静音"
          downTooltip="声音"
          onClick={click(mutePlayer)}
        />

        {/* SoundNum: the seek bar's art; volume applied on mouse-up (wms:76-78). Its
            updateVolToolTip('音量') throws, so the tooltip stays "音量" and it never unmutes. */}
        <CustomSlider
          layout="vertical"
          x={117}
          y={173}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={100}
          value={soundNum}
          tooltip="音量"
          onCommit={(v) => {
            setSoundNum(v)
            player.setVolume(v)
          }}
        />
        <CustomSlider
          layout="vertical"
          x={120}
          y={112}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip="进度"
          onCommit={(v) => player.seek(v)}
        />

        <TButton x={94} y={205} z={23} n="23" tip="上一首" visible={hasList} onClick={click(player.previous)} />
        <TButton x={174} y={204} z={21} n="21" tip="下一首" visible={hasList} onClick={click(player.next)} />
        {/* <pausebutton> and the play <button>: the same art, swapped by availability. */}
        <ImageButton
          x={136}
          y={205}
          z={22}
          img={I["btn_24.png"]}
          hover={I["btn_hov_24.png"]}
          down={I["btn_do_24.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={click(player.pause)}
        />
        <ImageButton
          x={136}
          y={205}
          z={22}
          img={I["btn_24.png"]}
          hover={I["btn_hov_24.png"]}
          down={I["btn_do_24.png"]}
          visible={hasList && !playing}
          onClick={click(player.play)}
        />
        <TButton x={94} y={225} n="27" tip="增加音量" onClick={() => volChange(1)} />
        <TButton x={175} y={225} n="29" tip="减少音量" onClick={() => volChange(0)} />
        <TButton x={136} y={240} n="30" tip="reooo.com" onClick={click(openReooo)} />
      </Layer>

      {/* shutterAnim (z30, passThrough) with shutterStatic under the GIF. playBackAnim's
          m_playback_anim.gif is missing from the archive, so it is left out. */}
      <Layer x={51} y={61} z={30} w={209} h={226}>
        {shutter.still && <Picture img={I["shutter_static.png"]} style={{ position: "absolute" }} />}
        <Picture key={shutter.key} img={shutterImg} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}
