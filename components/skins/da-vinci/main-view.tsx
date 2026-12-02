"use client"

// Plus! da Vinci's one view (davinci.wms <view>, 626x548) with davinci.js ported function for
// function: Leonardo's flying machine with a small screen that can grow into a 320x240 monitor,
// and a parchment scroll that drops down from under the machine with the playlist or the audio
// controls.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer, writeGains } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useMover } from "@/components/wmp/motion"
import { PlaylistControl } from "@/components/wmp/playlist"
import { WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { AlbumArt, FullScreenVis, useFullScreen } from "./extras"

const I = assets.images
const M = assets.maps

// davinci.js globals. (visClosedPos, visOpenedPos, visIsOpen and vidIsPlaying, also declared
// there, are leftovers from Headspace's script and never used.)
const iBaseOffsetTop = 20
const iDrawerClosedPos = 132 + iBaseOffsetTop
const iDrawerOpenedPos = iDrawerClosedPos + 200
const kPlaylist = 1
const kEqualizer = 2
const kVideoSmall = 1
const kVideo320 = 2
const speed = 120
const DRAWER_LEFT = 264

/** ShowVideoSmall() / ShowVideo320() positions. */
const MODES = {
  [kVideoSmall]: {
    screenCtrls: { x: 321, y: 152 + iBaseOffsetTop },
    volume: { x: 520, y: 137 + iBaseOffsetTop },
    display: { x: 297, y: 192 + iBaseOffsetTop, w: 157, h: 80 },
  },
  [kVideo320]: {
    screenCtrls: { x: 429, y: 10 },
    volume: { x: 553, y: 82 },
    display: { x: 228, y: 50, w: 320, h: 240 },
  },
} as const

/** xEqTt / xPlTt: invisible TEXT elements used as a tooltip string table. */
const xEqTt = { toolTip: "Open audio controls", value: "Close audio controls" }
const xPlTt = { toolTip: "Open playlist", value: "Close playlist" }

type Ui = {
  btnEqualizerReset: boolean
  txtEqualizerReset: boolean
  btnDrawerClose: boolean
  svEqualizer: boolean
  playlist: boolean
  btnDrawerCloseTip: string
  btnEqualizerToggleTip: string
  btnPlaylistToggleTip: string
  btnDrawerToggleTip: string
  sv320: boolean
  iVideoMode: typeof kVideoSmall | typeof kVideo320
  Visualizer: boolean
  btnAlbumArt: boolean
  btnAlbumArtImage: "WMPImage_AlbumArtSmall" | "WMPImage_AlbumArtLarge"
}

// The .wms initial state; Init() -> VideoEnd() shows the visualizer.
const INITIAL: Ui = {
  btnEqualizerReset: false,
  txtEqualizerReset: false,
  btnDrawerClose: false,
  svEqualizer: false,
  playlist: false,
  btnDrawerCloseTip: "",
  btnEqualizerToggleTip: xEqTt.toolTip,
  btnPlaylistToggleTip: xPlTt.toolTip,
  btnDrawerToggleTip: xPlTt.toolTip,
  sv320: false,
  iVideoMode: kVideoSmall,
  Visualizer: true,
  btnAlbumArt: false,
  btnAlbumArtImage: "WMPImage_AlbumArtSmall",
}

/**
 * WMP 7/8 <slider> rendering (shared with Windows Classic, Claw and Aquarium): positions rounded
 * from the left / top edge, the thumb centred by the plain thumb image's size, images tiled the
 * WMP way (borderSize caps, the middle repeated), and no foreground while disabled.
 */
const SLIDER = { snap: "start", thumbSize: "base", tiled: "caps", foregroundWhenDisabled: false } as const

const thumbs = {
  thumb: I["btn_eq_slider_default.bmp"],
  thumbHover: I["btn_eq_slider_rv.bmp"],
  thumbDown: I["btn_eq_slider_down.bmp"],
  background: I["img_eq_slider_track_5.bmp"],
  w: 100,
  h: 13,
  borderSize: 8,
}

export function MainView({
  windowManager,
  album,
  onToggleAlbum,
}: {
  windowManager: SkinProps["windowManager"]
  /** The album window is open; clicking the track name toggles it. */
  album: boolean
  onToggleAlbum: () => void
}) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()
  const fullScreen = useFullScreen()
  const [drawer, moveDrawer] = useMover(DRAWER_LEFT, iDrawerClosedPos)
  const [ui, setUi] = useState<Ui>(INITIAL)
  const script = useRef({ bEqualizerOpen: false, bPlaylistOpen: false, iLastOpenDrawer: kPlaylist, ui: { ...INITIAL } })

  /** Runs a script entry point (from an event), then shows what it changed. */
  const run = (fn: () => void) => {
    fn()
    setUi({ ...script.current.ui })
  }

  // --- davinci.js, statement for statement ---------------------------------------------------

  const DrawerToggle = () => {
    const s = script.current
    if (s.bEqualizerOpen || s.bPlaylistOpen) {
      DrawerClose()
    } else {
      if (s.iLastOpenDrawer === kEqualizer) ToggleEqualizer()
      else if (s.iLastOpenDrawer === kPlaylist) TogglePlaylist()
    }
  }

  // Only this function records which page was open, so closing a page with the option button
  // that opened it leaves iLastOpenDrawer as it was: the pull tab may then bring down the other
  // page while its tooltip names this one.
  function DrawerClose() {
    const s = script.current
    if (s.bEqualizerOpen) {
      ToggleEqualizer()
      s.iLastOpenDrawer = kEqualizer
    } else if (s.bPlaylistOpen) {
      TogglePlaylist()
      s.iLastOpenDrawer = kPlaylist
    }
  }

  // onEndMove: the playlist only appears once the scroll is down. It also runs after the
  // zero-distance move that replaces a closing one when the pages are swapped.
  function DrawerEndMove() {
    const s = script.current
    if (s.bEqualizerOpen) {
      // (empty in the original)
    } else if (s.bPlaylistOpen) {
      s.ui.playlist = true
    }
    setUi({ ...s.ui })
  }

  function ToggleEqualizer() {
    const s = script.current
    const u = s.ui
    if (s.bEqualizerOpen) {
      u.btnEqualizerReset = false
      u.txtEqualizerReset = false
      u.btnDrawerClose = false
      s.bEqualizerOpen = false
      u.svEqualizer = false
      moveDrawer(DRAWER_LEFT, iDrawerClosedPos, speed, DrawerEndMove)
      u.btnDrawerCloseTip = ""
      u.btnEqualizerToggleTip = xEqTt.toolTip
      u.btnDrawerToggleTip = xEqTt.toolTip
    } else {
      DrawerClose()

      s.bEqualizerOpen = true
      u.svEqualizer = true
      u.btnEqualizerReset = true
      u.txtEqualizerReset = true
      u.btnDrawerClose = true
      moveDrawer(DRAWER_LEFT, iDrawerOpenedPos, speed, DrawerEndMove)
      u.btnDrawerCloseTip = xEqTt.value
      u.btnEqualizerToggleTip = xEqTt.value
      u.btnDrawerToggleTip = xEqTt.value
    }
  }

  function TogglePlaylist() {
    const s = script.current
    const u = s.ui
    if (s.bPlaylistOpen) {
      u.btnDrawerClose = false
      u.playlist = false
      s.bPlaylistOpen = false
      moveDrawer(DRAWER_LEFT, iDrawerClosedPos, speed, DrawerEndMove)
      u.btnDrawerCloseTip = ""
      u.btnPlaylistToggleTip = xPlTt.toolTip
      u.btnDrawerToggleTip = xPlTt.toolTip
    } else {
      DrawerClose()

      s.bPlaylistOpen = true
      u.btnDrawerClose = true
      moveDrawer(DRAWER_LEFT, iDrawerOpenedPos, speed, DrawerEndMove)
      u.btnDrawerCloseTip = xPlTt.value
      u.btnPlaylistToggleTip = xPlTt.value
      u.btnDrawerToggleTip = xPlTt.value
    }
  }

  const DisplayVisualizer = () => {
    const u = script.current.ui
    u.btnAlbumArt = false
    u.Visualizer = true
  }

  function DisplayAlbumArt() {
    const u = script.current.ui
    u.Visualizer = false
    u.btnAlbumArtImage = u.iVideoMode === kVideoSmall ? "WMPImage_AlbumArtSmall" : "WMPImage_AlbumArtLarge"
    u.btnAlbumArt = true
  }

  // ShowVideoSmall() / ShowVideo320(): the screen controls, the volume column and the display
  // move together (MODES); the 320 monitor frame covers the machine's screen.
  const ShowVideoSmall = () => {
    const u = script.current.ui
    u.sv320 = false
    u.iVideoMode = kVideoSmall
    if (u.btnAlbumArt) DisplayAlbumArt()
  }

  const ShowVideo320 = () => {
    const u = script.current.ui
    u.sv320 = true
    u.iVideoMode = kVideo320
    if (u.btnAlbumArt) DisplayAlbumArt()
  }

  // AdjustAudio(): bands 2..9 follow the straight line from bass (band 1) to treble (band 10).
  const AdjustAudio = (bass: number, treble: number) =>
    writeGains([bass, ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => ((9 - k) * bass + k * treble) / 9), treble])
  const bass = eq.gains[0]
  const treble = eq.gains[9]

  // --- elements ------------------------------------------------------------------------------

  const mode = MODES[ui.iVideoMode]
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0
  const name = player.current?.song.title ?? ""
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")
  const text = { sizePt: 9, color: "#FFFFFF", align: "center" } as const
  // The track name (on both screens) shows and hides the album window.
  const albumToggle = { tooltip: album ? "Hide Album Info" : "Show Album Info", cursor: "pointer", onClick: onToggleAlbum, focusable: true } as const
  const label = (y: number, value: string) => (
    <WmpText x={2} y={y} w={58} value={value} sizePt={9} color="#000000" align="right" />
  )

  return (
    <div style={{ position: "relative", width: 626, height: 548, overflow: "hidden" }}>
      {/* svDrawer (zIndex -1): the scroll hangs under the machine and drops 200 px in 120 ms. The
          window is 548 px tall, so the open scroll's rod is cut in half by its bottom edge. */}
      <Layer x={drawer.x} y={drawer.y} z={1} moveMs={drawer.ms} img={I["img_drawer.bmp"]} shaped>
        <ImageButton
          x={171}
          y={38}
          img={I["btn_close_drawer_default.bmp"]}
          hover={I["btn_close_drawer_rv.bmp"]}
          down={I["btn_close_drawer_down.bmp"]}
          visible={ui.btnDrawerClose}
          tooltip={ui.btnDrawerCloseTip}
          onClick={() => run(DrawerClose)}
        />
        {ui.playlist && (
          <div style={{ position: "absolute", left: 32, top: 57 }}>
            <PlaylistControl
              w={156}
              h={120}
              columns={["title", "length"]}
              look={{
                background: "#000000",
                color: "#FFFFFF",
                playingColor: "#000000",
                playingBackground: "#D68C22",
                selectedBackground: "rgba(214,140,34,0.3)",
                border: "#6b4a1c",
                font: "Tahoma",
                sizePt: 7,
              }}
            />
          </div>
        )}
        {/* svEqualizer: the dotted guide lines are a 19x13 bitmap with one black pixel, tiled
            between 8 px caps. */}
        <Layer x={27} y={57} z={1} w={166} h={133} visible={ui.svEqualizer}>
          {label(10, "bass")}
          <WmpSlider
            {...SLIDER}
            x={65}
            y={10}
            {...thumbs}
            min={-14}
            max={14}
            value={bass}
            onChange={(v) => AdjustAudio(v, treble)}
            step={1}
            tooltip="Bass"
          />
          {label(32, "treble")}
          <WmpSlider
            {...SLIDER}
            x={65}
            y={32}
            {...thumbs}
            min={-14}
            max={14}
            value={treble}
            onChange={(v) => AdjustAudio(bass, v)}
            step={1}
            tooltip="Treble"
          />
          {label(54, "balance")}
          <WmpSlider
            {...SLIDER}
            x={65}
            y={54}
            {...thumbs}
            min={-100}
            max={100}
            value={eq.balance}
            onChange={eq.setBalance}
            step={10}
            tooltip="Balance"
          />
          {label(76, "volume")}
          <WmpSlider
            {...SLIDER}
            x={65}
            y={76}
            z={3}
            {...thumbs}
            value={player.volume}
            onChange={(v) => {
              player.setVolume(v)
              player.setMute(false)
            }}
            step={5}
            tooltip="Volume"
          />
        </Layer>
        <ImageButton
          x={34}
          y={168}
          img={I["btn_reset_default.bmp"]}
          hover={I["btn_reset_rv.bmp"]}
          down={I["btn_reset_down.bmp"]}
          visible={ui.btnEqualizerReset}
          tooltip="Reset audio controls"
          onClick={() => {
            eq.reset()
            eq.setBalance(0)
          }}
        />
        {/* Just a label: only the knob resets. */}
        <WmpText x={55} y={168} value="reset" sizePt={9} color="#000000" visible={ui.txtEqualizerReset} />
      </Layer>

      {/* svMain: the flying machine */}
      <Layer y={iBaseOffsetTop} z={2} img={I["img_davinci_base_screen.bmp"]} shaped>
        <WmpText x={302} y={173} w={108} h={16} value={name} {...text} {...albumToggle} />
        <WmpText x={416} y={173} w={33} h={16} value={durationString} {...text} />

        {/* The option knobs. The sheet paints a fifth, top knob with a "return to full mode" icon
            (#000099 in the map) that no element claims, so WMP never drew it. */}
        <ButtonGroup
          x={186}
          y={220}
          img={I["btn_option_set_default.bmp"]}
          hover={I["btn_option_set_rv.bmp"]}
          down={I["btn_option_set_down.bmp"]}
          map={M["btn_option_set_colormap.bmp"]}
          elements={[
            { color: "0033cc", tooltip: "Display album art", onClick: () => run(DisplayAlbumArt) },
            {
              color: "3366ff",
              tooltip: "Next visualization",
              onClick: () =>
                run(() => {
                  DisplayVisualizer()
                  vis.next()
                }),
            },
            { color: "6699ff", tooltip: ui.btnEqualizerToggleTip, onClick: () => run(ToggleEqualizer) },
            { color: "66ccff", tooltip: ui.btnPlaylistToggleTip, onClick: () => run(TogglePlaylist) },
          ]}
        />

        {/* seek: no track or foreground image, just the copper thumb in the painted groove */}
        <WmpSlider
          {...SLIDER}
          x={297}
          y={275}
          w={155}
          h={7}
          thumb={I["btn_progress_slider_default.bmp"]}
          thumbHover={I["btn_progress_slider_rv.bmp"]}
          thumbDown={I["btn_progress_slider_down.bmp"]}
          borderSize={7}
          max={player.duration}
          value={player.position}
          onCommit={player.seek}
          step={10}
          enabled={seekable}
          tooltip="Seek"
        />

        <ButtonGroup
          x={304}
          y={287}
          img={I["btn_play_controls_default.bmp"]}
          hover={I["btn_play_controls_rv.bmp"]}
          down={I["btn_play_controls_down.bmp"]}
          disabledImg={I["btn_play_controls_disabled.bmp"]}
          map={M["btn_play_controls_colormap.bmp"]}
          elements={[
            { color: "ffcc00", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "ff9900", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "ff6600", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "ff3300", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "cc0000", tooltip: "Pause", onClick: player.pause, enabled: playing },
          ]}
        />

        {/* btnDrawerToggle: the iron pull tab under the transport */}
        <ImageButton
          x={367}
          y={328}
          img={I["btn_drawer_default.bmp"]}
          hover={I["btn_drawer_rv.bmp"]}
          down={I["btn_drawer_down.bmp"]}
          tooltip={ui.btnDrawerToggleTip}
          onClick={() => run(DrawerToggle)}
        />
      </Layer>

      {/* svVolume: minimize, close and the volume slot */}
      <Layer x={mode.volume.x} y={mode.volume.y} z={3} img={I["img_volume_area.bmp"]} shaped>
        <ImageButton
          x={17}
          y={5}
          img={I["btn_minimize_default.bmp"]}
          hover={I["btn_minimize_rv.bmp"]}
          down={I["btn_minimize_down.bmp"]}
          tooltip="Minimize"
          onClick={windowManager.minimize}
        />
        <ImageButton
          x={34}
          y={5}
          img={I["btn_close_default.bmp"]}
          hover={I["btn_close_rv.bmp"]}
          down={I["btn_close_down.bmp"]}
          tooltip="Close"
          onClick={windowManager.close}
        />
        <WmpSlider
          {...SLIDER}
          x={17}
          y={37}
          z={3}
          w={13}
          h={79}
          direction="vertical"
          thumb={I["btn_volume_slider_default.bmp"]}
          thumbHover={I["btn_volume_slider_rv.bmp"]}
          thumbDown={I["btn_volume_slider_down.bmp"]}
          borderSize={9}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          step={5}
          tooltip="Volume"
        />
      </Layer>

      {/* sv320: the big monitor frame, with its own name and duration */}
      <Layer x={223} y={5} z={4} img={I["img_video_320.bmp"]} shaped visible={ui.sv320}>
        <WmpText x={11} y={30} z={3} w={263} value={name} {...text} {...albumToggle} />
        <WmpText x={280} y={31} z={3} w={42} value={durationString} {...text} />
      </Layer>

      {/* svScreenCtrls */}
      <ButtonGroup
        x={mode.screenCtrls.x}
        y={mode.screenCtrls.y}
        z={5}
        img={I["btn_screen_controls_default.bmp"]}
        hover={I["btn_screen_controls_rv.bmp"]}
        down={I["btn_screen_controls_down.bmp"]}
        map={M["btn_screen_controls_colormap.bmp"]}
        elements={[
          { color: "00ff00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          { color: "00cc00", tooltip: "Small Screen", onClick: () => run(ShowVideoSmall) },
          { color: "009900", tooltip: "Size 320x240", onClick: () => run(ShowVideo320) },
          // Video.fullScreen=true: there is no video, so the visualization goes full screen.
          { color: "006600", tooltip: "Full Screen", onClick: fullScreen.enter },
        ]}
      />

      {/* svDisplay: the windowed visualizer, whose onClick="Visualizer.previous();" WMP never
          raised (windowed effects get no clicks), or the album art. */}
      <div
        style={{
          position: "absolute",
          left: mode.display.x,
          top: mode.display.y,
          zIndex: 6,
          width: mode.display.w,
          height: mode.display.h,
          background: "#000",
        }}
      >
        {ui.Visualizer && (
          <div
            title={`${vis.current.effect}: ${vis.current.preset}`}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}
          >
            <Visualizer w={mode.display.w} h={mode.display.h} preset={vis.index} playing={playing} />
          </div>
        )}
        {ui.btnAlbumArt && (
          <AlbumArt w={mode.display.w} h={mode.display.h} size={ui.btnAlbumArtImage === "WMPImage_AlbumArtSmall" ? 75 : 200} />
        )}
      </div>

      <FullScreenVis host={fullScreen.setHost} active={fullScreen.active} />
    </div>
  )
}
