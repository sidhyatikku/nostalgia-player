"use client"

// WALL-E main window (wall-e.wms <view id="mainView">, 392 x 298, wall-e.js).
//
// mainView is resizable only for video: btnVidResize (the 25 x 25 corner) and btnZoom are
// enabled while a video plays, and audio puts the window back to minWidth x minHeight
// (onChangeMainPlayerState). Music plays here as audio, so the window stays 392 x 298 with the
// theme's still (vidBack) in the display and both video controls disabled, exactly as the
// original looked with music.
//
// The script's state machines are ported statement by statement: toggleSkinTheme() and its
// helpers work on a copy of the properties they assign (Ui), which is then committed.

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { layerFade, useAlphaBlends } from "@/components/wmp/motion"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useHotkeys } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { buttonImages, Frame, ID, img, MAIN_H as H, MAIN_W as W } from "./frame"

type ButtonId =
  | "btnMin"
  | "btnClose"
  | "btnFull"
  | "mute"
  | "btnPrev"
  | "btnStop"
  | "btnPlay"
  | "btnPause"
  | "btnNext"
  | "btnOpen"
  | "btnZoom"
  | "btnColor"

/** buttonList / buttonImage (js:181-208). */
const buttonList: ButtonId[] = [
  "btnMin",
  "btnClose",
  "btnFull",
  "mute",
  "btnPrev",
  "btnStop",
  "btnPlay",
  "btnPause",
  "btnNext",
  "btnOpen",
  "btnZoom",
  "btnColor",
]
const buttonImage: Record<ButtonId, string> = {
  btnMin: "m_min_",
  btnClose: "m_close_",
  btnFull: "m_full_",
  mute: "m_mute_",
  btnPrev: "m_prev_",
  btnStop: "m_stop_",
  btnPlay: "m_play_",
  btnPause: "m_pause_",
  btnNext: "m_next_",
  btnOpen: "m_open_",
  btnZoom: "m_zoom_",
  btnColor: "m_color_",
}

/** The properties toggleSkinTheme(), toggleFrame(), toggleButtons() and onResizePlayer() assign. */
type Ui = {
  /** sub1_*.backgroundImage = frameImages[i] + id + ".png" */
  sub1: 1 | 4
  /** sub2_*.visible */
  sub2: boolean
  /** Each button's image set: image = buttonImage + "no_" + set + ".png", and hov / do / dis. */
  buttons: Record<ButtonId, number>
  /** transportSub.width (horizontalAlignment="center": it stays centred). */
  transportW: number
  /** bottomSub.left, topSub.left / top, mute.top */
  bottomLeft: number
  topLeft: number
  topTop: number
  muteTop: number
  /** metaSub.left, metaLeft.left, metaSub.width (the metadata text stretches with it) */
  metaSubLeft: number
  metaLeftLeft: number
  metaW: number
  /** seekSub.width / volumeSub.width (the sliders stretch with them) */
  seekW: number
  volW: number
  /** timeTextSub.left / volumeSub.left, in sliderSub (onResizePlayer) */
  timeLeft: number
  volLeft: number
  /** volume / seek background (m_slider_bg_N) and foreground (m_slider_N) */
  sliders: number
  /** vidBack.backgroundImage = vid_back_N.png */
  vidBack: number
  /** mute.hoverDownImage = m_mute_do_hov_N.png */
  muteHoverDown: number
  /** metaLeft / metaRight backgroundImage = meta_left_N / meta_right_N */
  meta: number
  /** timeText.foregroundColor / metadata.foregroundColor */
  timeColor: string
  metaColor: string
}

type BlendId = "bnlLogoFade" | "bnlResizeFade"
/** alphaBlend = a (ms undefined) or alphaBlendTo(a, ms). */
type BlendOp = { id: BlendId; a: number; ms?: number }
/** What a script run changes: the script's colorState, the view's properties, the fades it starts. */
type Run = { colorState: number; ui: Ui; blends: BlendOp[] }

const copy = (ui: Ui): Ui => ({ ...ui, buttons: { ...ui.buttons } })

/** transportSub has no left: horizontalAlignment="center" keeps it centred in the view. */
const transportLeft = (ui: Ui) => Math.round((W - ui.transportW) / 2)

/** toggleFrameVisibility(id, state) (js:153-159): sub<id>_1..8.visible; only ever called with id 2. */
function toggleFrameVisibility(ui: Ui, id: 2, state: boolean) {
  if (id === 2) ui.sub2 = state
}

/** toggleFrame(id) (js:173-179): sub1_1..8 show f_*_<id>.png. */
function toggleFrame(ui: Ui, id: 1 | 4) {
  ui.sub1 = id
}

/** toggleButtons(id) (js:210-219): every button's four images from set <id>. */
function toggleButtons(ui: Ui, id: number) {
  for (let i = 0; i < buttonList.length; i++) ui.buttons[buttonList[i]] = id
}

/** toggleSkinTheme() (js:15-151). The button calls toggleSkinTheme(colorState++): the argument is ignored, the global is already incremented. */
function toggleSkinTheme(s: Run) {
  const ui = s.ui
  switch (s.colorState) {
    case 1: // EVE
      toggleFrameVisibility(ui, 2, true)
      toggleFrame(ui, 4)
      toggleButtons(ui, 2)

      ui.transportW = 170
      ui.bottomLeft = W - 94
      ui.topLeft = W - 89
      ui.topTop = 3
      ui.muteTop = 1
      // vidSub.left = 17; vidSub.top = 38; vidSub.width = view.width - 35; vidSub.height = view.height - 125 (video only)
      ui.metaSubLeft = 58
      ui.metaLeftLeft = 58

      ui.seekW = W / 2 - 66
      ui.volW = W / 2 - 70
      ui.metaW = W - 160

      ui.sliders = 2
      ui.vidBack = 2
      ui.muteHoverDown = 2

      ui.meta = 2

      ui.timeColor = "#ffffff"
      ui.metaColor = "#000000"
      // vidxOffset = 35; vidyOffset = 125 (video only)
      break
    case 2: // bnl
      // toggle b&l theme: only btnZoom and btnColor (buttonList[10..11]) get the _3 images.
      for (let i = 10; i < buttonList.length; i++) ui.buttons[buttonList[i]] = 3

      ui.transportW = 170
      ui.bottomLeft = W - 94
      ui.topLeft = W - 89
      ui.topTop = 3
      ui.muteTop = 1
      ui.metaSubLeft = 58
      ui.metaLeftLeft = 58

      ui.seekW = W / 2 - 66
      ui.volW = W / 2 - 70
      ui.metaW = W - 160

      s.blends.push({ id: "bnlLogoFade", a: 255, ms: 500 }, { id: "bnlResizeFade", a: 255, ms: 500 })

      ui.sliders = 3
      ui.vidBack = 3
      ui.muteHoverDown = 2

      ui.meta = 2

      ui.timeColor = "#ffffff"
      ui.metaColor = "#000000"
      break
    case 3: // wall-e
      toggleFrame(ui, 1)
      toggleFrameVisibility(ui, 2, false)
      toggleButtons(ui, 1)
      s.colorState = 0

      ui.transportW = 180
      ui.bottomLeft = W - 88
      ui.topLeft = W - 87
      ui.topTop = 4
      ui.muteTop = 0
      ui.metaSubLeft = 23
      ui.metaLeftLeft = 23

      ui.seekW = W / 2 - 72
      ui.volW = W / 2 - 72
      ui.metaW = W - 124

      ui.sliders = 1
      ui.vidBack = 1
      ui.muteHoverDown = 1

      ui.meta = 1

      s.blends.push({ id: "bnlLogoFade", a: 0 }, { id: "bnlResizeFade", a: 0 })

      ui.timeColor = "#FFF456"
      ui.metaColor = "#ffffff"
      break
  }
  // theme.savePreference('colorStatus', colorState): by the caller, after the commit.
  // SnapToVideo() when vidSnapper is on and a video plays: video only.
}

/**
 * onResizePlayer() (js:222-249). The time text and the volume slider follow transportSub's
 * left as it is now; the script runs only here and on onResize (video), so a theme switch moves
 * the transport (170 px, re-centred) but not them.
 */
function onResizePlayer(ui: Ui, colorState: number) {
  ui.timeLeft = transportLeft(ui) + 25
  ui.volLeft = transportLeft(ui) + 90
  if (colorState == 1 || colorState == 2) {
    ui.seekW = W / 2 - 66
    ui.volW = W / 2 - 70
    // vidSub.width / height (video only)
    ui.metaW = W - 160
  } else {
    ui.seekW = W / 2 - 72
    ui.volW = W / 2 - 72
    ui.metaW = W - 124
  }
  // metadata.scrolling = (metadata.textWidth > metaSub.width): SkinText scrolls only when the text is wider.
}

/** The .wms's own values (before any script). */
function wmsUi(): Ui {
  return {
    sub1: 1,
    sub2: false,
    buttons: Object.fromEntries(buttonList.map((b) => [b, 1])) as Record<ButtonId, number>,
    transportW: 180,
    bottomLeft: W - 88,
    topLeft: W - 87,
    topTop: 4,
    muteTop: 0,
    metaSubLeft: 23,
    metaLeftLeft: 23,
    metaW: W - 124,
    seekW: W - 203,
    volW: W - 203,
    timeLeft: 100,
    volLeft: W - 168,
    sliders: 1,
    vidBack: 1,
    muteHoverDown: 1,
    meta: 1,
    timeColor: "#FFF456",
    metaColor: "#ffffff",
  }
}

/** onLoadMain() (js:375-408), its view-property part: resize, then restore the saved theme. */
function onLoadMain() {
  const ui = wmsUi()
  // colorState is still 0 (the global's initial value) when onResizePlayer() runs.
  onResizePlayer(ui, 0)
  // mediacenter.videoZoom = 100; volume.value = player.settings.volume; onLoadVid():
  // video-only; onChangeMainPlayerState() / updateMetadata("status"): derived while rendering.
  const pref = loadPref(ID, "colorStatus", "--")
  // if ('--' == colorStatus) save 0 (the component's mount effect writes it).
  let colorState = parseInt(pref === "--" ? "0" : pref, 10)
  const alpha: Record<BlendId, number> = { bnlLogoFade: 0, bnlResizeFade: 0 }
  if (colorState >= 1) {
    if (colorState == 2) {
      // toggleSkinTheme()'s case 2 only touches what differs from EVE, so EVE is set up first.
      toggleFrameVisibility(ui, 2, true)
      toggleFrame(ui, 4)
      toggleButtons(ui, 2)
      alpha.bnlLogoFade = 255
      alpha.bnlResizeFade = 255
    }
    const s: Run = { colorState, ui, blends: [] }
    toggleSkinTheme(s)
    colorState = s.colorState
    // Case 2's alphaBlendTo(255, 500) starts from 255: nothing to see. Case 3 (a saved "3") sets 0.
    for (const b of s.blends) alpha[b.id] = b.a
  }
  return { ui, colorState, alpha }
}

/** updateSeekToolTip()'s "[HH:]MM:SS" (js:725-757), with its string-padded hours. */
function seekString(value: number) {
  const h = Math.floor(value / 3600)
  const seekHours = h < 10 ? "0" + h : String(h)
  const m = Math.floor((value - h * 3600) / 60)
  const seekMinutes = m < 10 ? "0" + m : String(m)
  const sec = Math.floor(value - m * 60 - h * 3600)
  const seekSeconds = sec < 10 ? "0" + sec : String(sec)
  return (h == 0 ? "" : seekHours + ":") + seekMinutes + ":" + seekSeconds
}

export function MainView({
  windowManager,
  albumOpen,
  toggleAlbum,
  openLibrary,
}: {
  windowManager: SkinProps["windowManager"]
  albumOpen: boolean
  toggleAlbum: () => void
  openLibrary: () => void
}) {
  const player = usePlayer()
  const [boot] = useState(onLoadMain)
  /** The script's globals (wall-e.js:8-13). */
  const machine = useRef({ colorState: boot.colorState })
  const [ui, setUi] = useState<Ui>(boot.ui)
  const [blends, blendApi] = useAlphaBlends<BlendId>(boot.alpha)

  // onLoadMain()'s preference writes: exitView = "false", colorStatus ('--' → 0, and what
  // toggleSkinTheme() applied).
  useEffect(() => {
    savePref(ID, "exitView", "false")
    savePref(ID, "colorStatus", String(boot.colorState))
  }, [boot])

  /** btnColor: onClick="toggleSkinTheme(colorState++)". */
  const onColor = () => {
    const s: Run = { colorState: machine.current.colorState + 1, ui: copy(ui), blends: [] }
    toggleSkinTheme(s)
    machine.current.colorState = s.colorState
    setUi(s.ui)
    for (const b of s.blends) {
      if (b.ms === undefined) blendApi.set(b.id, b.a)
      else blendApi.to(b.id, b.a, b.ms)
    }
    savePref(ID, "colorStatus", String(s.colorState))
  }

  const playing = player.playState === "playing"
  // player.controls.isAvailable("Stop")
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const count = player.playlist?.album.songs.length ?? 0
  const durationString = formatTime(player.duration)

  // timeText value="wmpprop:player.controls.currentPositionString", which the script also writes:
  // onChangeMainPlayerState() puts "00:00" there whenever nothing can be stopped, and dragging
  // the seek bar shows the dragged time until the position string next changes.
  const bound = stopAvailable && player.mediaOpen ? formatTime(player.position) : ""
  const [time, setTime] = useState({ bound, stop: stopAvailable, value: stopAvailable ? bound : "00:00" })
  if (time.bound !== bound || time.stop !== stopAvailable) {
    setTime({ bound, stop: stopAvailable, value: stopAvailable ? bound : "00:00" })
  }

  // updateMetadata() (js:629-711), run on status_onChange and at load: "author - name". With
  // media open it scrolls (1 px every 40 ms) when wider than its box; the "playlist" branch
  // (a playlist but nothing open) never scrolls.
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  const metaString = count === 0 ? "" : (author !== "" ? author + " - " : "") + name
  const metaScrolling = player.mediaOpen

  // seek: toolTip="Seek"; onPositionChange="updateSeekToolTip();"; onDragEnd="...; toolTip='Seek'; fixSeek()"
  const [seekTip, setSeekTip] = useState("Seek")
  const updateSeekToolTip = (value: number) => {
    if (!player.mediaOpen) return
    const s = seekString(value)
    setSeekTip(s + " / " + durationString)
    setTime((t) => ({ ...t, value: s }))
  }
  /** fixSeek(): "00:00" when the seek landed on 0 or the playlist is empty. */
  const fixSeek = (position: number) => {
    if (position == 0 || count == 0) setTime((t) => ({ ...t, value: "00:00" }))
  }
  /** onSeekKeyPress(event) (js:821-845): Left / Down back 10 s, Right / Up forward 10 s (past the end allowed until it is reached). */
  const onSeekKeyPress = (e: ReactKeyboardEvent) => {
    if (!player.mediaOpen) return
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowDown":
        e.preventDefault()
        if (player.position > 10) player.seek(player.position - 10)
        else player.seek(0)
        break
      case "ArrowRight":
      case "ArrowUp":
        e.preventDefault()
        if (player.position < player.duration) player.seek(player.position + 10)
        else player.seek(player.duration)
        break
    }
  }

  // volume: value_onchange="wmpprop:player.settings.volume = value; updateVolToolTip('volume');
  // player.settings.mute = false;" (the "wmpprop:" is a JScript label, so it runs as code);
  // toolTip="Volume", put back by onMouseUp. Any change unmutes.
  const [volTip, setVolTip] = useState("Volume")
  // The player's setVolume / setMute each re-apply the output with the other's value from this
  // render, so "volume = v; mute = false" in one handler would lose the new volume: it is
  // applied again once the unmute has landed.
  const pendingVolume = useRef<number | null>(null)
  useEffect(() => {
    if (pendingVolume.current !== null && !player.mute) {
      player.setVolume(pendingVolume.current)
      pendingVolume.current = null
    }
  }, [player])
  const unmute = (v: number) => {
    if (!player.mute) return
    pendingVolume.current = v
    player.setMute(false)
  }
  const volumeChange = (v: number) => {
    const vol = Math.max(0, Math.min(100, Math.round(v)))
    player.setVolume(vol)
    setVolTip(String(vol)) // updateVolToolTip('volume')
    unmute(vol)
  }
  /** onVolKeyPress(event) (js:795-819): ±5, and any key at all unmutes. */
  const onVolKeyPress = (e: ReactKeyboardEvent) => {
    let v = player.volume
    switch (e.key) {
      case "ArrowRight":
      case "ArrowUp":
        e.preventDefault()
        v = player.volume < 95 ? player.volume + 5 : 100
        break
      case "ArrowLeft":
      case "ArrowDown":
        e.preventDefault()
        v = player.volume > 5 ? player.volume - 5 : 0
        break
    }
    // The new volume reaches the slider's binding, so value_onchange runs too.
    if (v !== player.volume) {
      player.setVolume(v)
      setVolTip(String(v))
    }
    unmute(v)
  }

  /** openMediaFile(media) (js:1121-1138). */
  const openMediaFile = (media?: "file") => {
    // if (media == 'file') media = theme.openDialog('FILE_OPEN', 'FILES_ALLMEDIA'): the file
    // dialog is the music library here (a track double-clicked there plays, like player.URL =
    // media; player.controls.play()). Without 'file' (the L hotkey) nothing happens.
    if (media === "file") openLibrary()
  }

  // onHotKeyPress() (js:901-930), on mainView's onKeyPress: Winamp's Z X C V B, and L.
  useHotkeys(true, (e) => {
    switch (e.key) {
      case "z":
      case "Z":
        player.previous()
        break
      case "x":
      case "X":
        player.play()
        break
      case "c":
      case "C":
        player.pause()
        break
      case "v":
      case "V":
        player.stop()
        break
      case "b":
      case "B":
        player.next()
        break
      case "l":
      case "L":
        openMediaFile()
        break
    }
  })

  const set = (b: ButtonId) => buttonImages(buttonImage[b], ui.buttons[b])
  const slider = { background: img(`m_slider_bg_${ui.sliders}.png`), foreground: img(`m_slider_${ui.sliders}.png`) }
  // updateZoomToolTip() (onLoadVid): videoZoom is 100 at load. Never seen: the button is disabled for audio.
  const zoomTip = loadPref(ID, "vidSnapper", "--") === "false" ? "Click To Set Video Size" : "Change Video Size - Current: 100% - Next: 150%"

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <Frame
        w={W}
        h={H}
        sub1={ui.sub1}
        sub2={ui.sub2}
        bnlLogo={layerFade(blends.bnlLogoFade)}
        bnlResize={layerFade(blends.bnlResizeFade)}
      />

      {/* metaLeft / metaRight: the caps fading the metadata's ends into the frame */}
      <Layer x={ui.metaLeftLeft} y={3} z={60} img={img(`meta_left_${ui.meta}.png`)} />
      <Layer x={W - 127} y={3} z={60} img={img(`meta_right_${ui.meta}.png`)} />

      {/* metaSub > metadata (Tahoma 10, fontStyle "normal" then "bold": the last wins). Not
          passThrough here: clicking it shows / hides the album window. */}
      <SkinText
        x={ui.metaSubLeft}
        y={7}
        z={50}
        w={ui.metaW}
        h={30}
        value={metaString}
        font="Tahoma"
        sizePt={10}
        bold
        color={ui.metaColor}
        align="center"
        scrolling={metaScrolling}
        scrollDelay={40}
        scrollAmount={1}
        tooltip={albumOpen ? "Hide Album Info" : "Show Album Info"}
        onClick={toggleAlbum}
      />

      {/* topSub: btnMin / btnFull / btnClose. Minimize and close post to the controlView's mailboxes. */}
      <Layer x={ui.topLeft} y={ui.topTop} z={20} w={80} h={25}>
        <ImageButton {...set("btnMin")} tooltip="Minimize" onClick={() => savePref(ID, "minimizeView", "true")} />
        <ImageButton x={28} {...set("btnFull")} tooltip="Return To Full Mode" onClick={windowManager.openSkinChooser} />
        <ImageButton x={56} {...set("btnClose")} tooltip="Close" onClick={() => savePref(ID, "exitView", "true")} />
      </Layer>

      {/* sliderSub: seek, volume, mute and the time */}
      <Layer x={21} y={H - 82} z={18} w={W - 45} h={50}>
        <WmpSlider
          x={0}
          y={1}
          z={40}
          w={ui.seekW}
          h={16}
          {...slider}
          slide={false}
          tiled
          thumb={img("seek_thumb.png")}
          min={0}
          max={player.duration}
          value={player.position}
          tooltip={seekTip}
          label="Seek"
          keys="none"
          onKeyDown={onSeekKeyPress}
          onChange={updateSeekToolTip}
          onCommit={(v) => {
            // onDragEnd: player.controls.currentPosition = value; toolTip = 'Seek'; fixSeek()
            player.seek(v)
            setSeekTip("Seek")
            fixSeek(v)
          }}
        />
        <WmpSlider
          x={ui.volLeft}
          y={1}
          z={30}
          w={ui.volW}
          h={16}
          {...slider}
          slide={false}
          tiled
          thumb={img("seek_thumb.png")}
          min={0}
          max={100}
          value={player.volume}
          tooltip={volTip}
          label="Volume"
          keys="none"
          onKeyDown={onVolKeyPress}
          onChange={volumeChange}
          onMouseUp={() => setVolTip("Volume")}
        />
        {/* The mute button's 17 x 13 subview clips it: EVE's mute.top = 1 loses its bottom row. */}
        <div style={{ position: "absolute", left: W - 45 - 17, top: 1, zIndex: 30, width: 17, height: 13, overflow: "hidden" }}>
          <ImageButton
            y={ui.muteTop}
            {...set("mute")}
            hoverDown={img(`m_mute_do_hov_${ui.muteHoverDown}.png`)}
            isDown={player.mute}
            tooltip="Mute"
            downTooltip="Sound"
            onClick={() => player.setMute(!player.mute)}
          />
        </div>
        <SkinText x={ui.timeLeft} y={0} w={61} h={20} value={time.value} font="Tahoma" sizePt={10} bold color={ui.timeColor} align="center" passThrough />
      </Layer>

      {/* transportSub (centred; 180 wide, 170 in the EVE / BnL themes) */}
      <Layer x={transportLeft(ui)} y={H - 44} z={20} w={ui.transportW} h={40} style={{ overflow: "hidden" }}>
        <ImageButton {...set("btnPrev")} enabled={!!player.playlist} tooltip="Previous" onClick={player.previous} />
        <ImageButton x={34} {...set("btnStop")} enabled={stopAvailable} tooltip="Stop" onClick={player.stop} />
        <ImageButton x={68} {...set("btnPlay")} enabled={!playing} tooltip="Play" onClick={player.play} />
        <ImageButton x={68} z={22} {...set("btnPause")} visible={playing} tooltip="Pause" onClick={player.pause} />
        <ImageButton x={102} {...set("btnNext")} enabled={!!player.playlist} tooltip="Next" onClick={player.next} />
        <ImageButton x={136} {...set("btnOpen")} tooltip="Open Media File" onClick={() => openMediaFile("file")} />
      </Layer>

      {/* bottomSub: btnZoom (video only, enabled="false" for audio) and btnColor ("Change Theme") */}
      <Layer x={ui.bottomLeft} y={H - 39} z={20} w={60} h={30}>
        <ImageButton {...set("btnZoom")} enabled={false} tooltip={zoomTip} />
        <ImageButton x={31} {...set("btnColor")} tooltip="Change Theme" onClick={onColor} />
      </Layer>

      {/* vidBack: the theme's still, shown whenever no video plays (always, for music). */}
      <Layer x={9} y={31} z={50} img={img(`vid_back_${ui.vidBack}.png`)} />

      {/* resizeCorner > btnVidResize (f_resize.png is fully transparent): enabled only for video,
          so for music it is neither drawn nor clickable. */}
    </div>
  )
}
