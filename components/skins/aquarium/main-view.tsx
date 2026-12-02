"use client"

// Plus! Aquarium's one view (aqua.wms <view>, 860x600) with aqua.js ported function for
// function: an open treasure chest with a silver screen in its lid, sparkling jewels, two
// drawers that slide out from behind the screen (the playlist on the left, the audio controls on
// the right) and a 320x240 mode with a bigger frame.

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
import { AlbumArt, FullScreenVis, useFullScreen } from "../da-vinci/extras"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { jewel } from "./extras"

const I = assets.images
const M = assets.maps

/**
 * WMP 7/8 <slider> rendering (shared with Windows Classic, da Vinci and Claw): positions rounded
 * from the left / top edge, the thumb centred by the plain thumb image's size, images tiled the
 * WMP way (borderSize caps, the middle repeated), and no foreground while disabled.
 */
const SLIDER = { snap: "start", thumbSize: "base", tiled: "caps", foregroundWhenDisabled: false } as const

// aqua.js globals. (The 640 mode's positions, the movable-subview positions, bVisualizerOpen and
// Headspace's visClosedPos / visOpenedPos / visIsOpen / vidIsPlaying / widthClosed / widthOpened
// are declared there too, and never used.)
const iBaseOffsetLeft = 237
const iBaseOffsetTop = 88
const iLeftDrawerClosedPos = 8 + iBaseOffsetLeft
const iLeftDrawerOpenedPos = 58
const iRightDrawerClosedPos = 121 + iBaseOffsetLeft
const iRightDrawerOpenedPos = 311 + iBaseOffsetLeft
const iDrawerPosY = 105 + iBaseOffsetTop
const iLeftDrawer320ClosedPos = 187
const iLeftDrawer320OpenedPos = 0
const iRightDrawer320ClosedPos = 417
const iRightDrawer320OpenedPos = 607
const kVideoSmall = 1
const kVideo320 = 2
const speed = 120

/** svDisplay in each mode (iVideoSmall* / iVideo320*). */
const DISPLAY = {
  [kVideoSmall]: { x: 93 + iBaseOffsetLeft, y: 114 + iBaseOffsetTop, w: 194, h: 109 },
  [kVideo320]: { x: 269, y: 71, w: 320, h: 240 },
} as const

/** xEqTt / xPlTt: invisible TEXT elements used as a tooltip string table. */
const xEqTt = { toolTip: "Open audio controls", value: "Close audio controls" }
const xPlTt = { toolTip: "Open playlist", value: "Close playlist" }

type Ui = {
  playlist: boolean
  btnLeftDrawerClose: boolean
  svEqualizer: boolean
  btnRightDrawerClose: boolean
  btnPlaylistToggleTip: string
  btnLeftDrawerCloseTip: string
  btnLeftDrawerToggleTip: string
  btnEqualizerToggleTip: string
  btnRightDrawerCloseTip: string
  btnRightDrawerToggleTip: string
  iVideoMode: typeof kVideoSmall | typeof kVideo320
  sv320: boolean
  svBaseMinClose: boolean
  svScreenCtrlsSmall: boolean
  svProgressSmall: boolean
  Visualizer: boolean
  btnAlbumArt: boolean
  btnAlbumArtImage: "WMPImage_AlbumArtSmall" | "WMPImage_AlbumArtLarge"
}

// The .wms initial state; Init() -> VideoEnd() shows the visualizer.
const INITIAL: Ui = {
  playlist: false,
  btnLeftDrawerClose: false,
  svEqualizer: false,
  btnRightDrawerClose: false,
  btnPlaylistToggleTip: xPlTt.toolTip,
  btnLeftDrawerCloseTip: xPlTt.value,
  btnLeftDrawerToggleTip: xPlTt.toolTip,
  btnEqualizerToggleTip: xEqTt.toolTip,
  btnRightDrawerCloseTip: xEqTt.value,
  btnRightDrawerToggleTip: xEqTt.toolTip,
  iVideoMode: kVideoSmall,
  sv320: false,
  svBaseMinClose: true,
  svScreenCtrlsSmall: true,
  svProgressSmall: true,
  Visualizer: true,
  btnAlbumArt: false,
  btnAlbumArtImage: "WMPImage_AlbumArtSmall",
}

const JEWELS = {
  ruby: jewel("img_animation_ruby.gif"),
  diamond: jewel("img_animation_diamond.gif"),
  pendant: jewel("img_animation_pendant.gif"),
  rubyRight: jewel("img_animation_ruby_right.gif"),
  diamondRight: jewel("img_animation_diamond_right.gif"),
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
  // [pos, moveTo, , jump]: jump(x) is `svXDrawer.left = x` (no animation, and a running move's
  // onEndMove still fires).
  const [left, moveLeft, , jumpLeft] = useMover(iLeftDrawerClosedPos, iDrawerPosY)
  const [right, moveRight, , jumpRight] = useMover(iRightDrawerClosedPos, iDrawerPosY)
  const [ui, setUi] = useState<Ui>(INITIAL)
  const script = useRef({ bEqualizerOpen: false, bPlaylistOpen: false, ui: { ...INITIAL } })

  /** Runs a script entry point (from an event), then shows what it changed. */
  const run = (fn: () => void) => {
    fn()
    setUi({ ...script.current.ui })
  }

  // --- aqua.js, statement for statement ------------------------------------------------------

  // svLeftDrawer onEndMove: the playlist appears once the drawer is out. (The right drawer has
  // no onEndMove: its audio controls show and hide at once.)
  function LeftDrawerEndMove() {
    const s = script.current
    if (s.bPlaylistOpen) s.ui.playlist = true
    setUi({ ...s.ui })
  }

  const ToggleEqualizer = () => {
    const s = script.current
    const u = s.ui
    if (s.bEqualizerOpen) {
      s.bEqualizerOpen = false
      u.btnRightDrawerClose = false
      u.svEqualizer = false
      moveRight(GetRightDrawerClosedPos(), iDrawerPosY, speed)
      u.btnEqualizerToggleTip = xEqTt.toolTip
      u.btnRightDrawerCloseTip = ""
      u.btnRightDrawerToggleTip = xEqTt.toolTip
    } else {
      s.bEqualizerOpen = true
      u.svEqualizer = true
      moveRight(GetRightDrawerOpenedPos(), iDrawerPosY, speed)
      u.btnRightDrawerClose = true
      u.btnEqualizerToggleTip = xEqTt.value
      u.btnRightDrawerCloseTip = xEqTt.value
      u.btnRightDrawerToggleTip = xEqTt.value
    }
  }

  const TogglePlaylist = () => {
    const s = script.current
    const u = s.ui
    if (s.bPlaylistOpen) {
      s.bPlaylistOpen = false
      u.playlist = false
      u.btnLeftDrawerClose = false
      moveLeft(GetLeftDrawerClosedPos(), iDrawerPosY, speed, LeftDrawerEndMove)
      u.btnPlaylistToggleTip = xPlTt.toolTip
      u.btnLeftDrawerCloseTip = ""
      u.btnLeftDrawerToggleTip = xPlTt.toolTip
    } else {
      s.bPlaylistOpen = true
      moveLeft(GetLeftDrawerOpenedPos(), iDrawerPosY, speed, LeftDrawerEndMove)
      u.btnLeftDrawerClose = true
      u.btnPlaylistToggleTip = xPlTt.value
      u.btnLeftDrawerCloseTip = xPlTt.value
      u.btnLeftDrawerToggleTip = xPlTt.value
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

  // ShowVideoSmall() / ShowVideo320(): the display resizes, the frames swap, and the drawers
  // jump (svXDrawer.left = ..., no animation) to the new mode's open or closed position.
  const ShowVideoSmall = () => {
    const s = script.current
    const u = s.ui
    u.iVideoMode = kVideoSmall
    u.sv320 = false
    u.svBaseMinClose = true
    jumpLeft(s.bPlaylistOpen ? iLeftDrawerOpenedPos : iLeftDrawerClosedPos)
    jumpRight(s.bEqualizerOpen ? iRightDrawerOpenedPos : iRightDrawerClosedPos)
    u.svScreenCtrlsSmall = true
    u.svProgressSmall = true
    if (u.btnAlbumArt) DisplayAlbumArt()
  }

  const ShowVideo320 = () => {
    const s = script.current
    const u = s.ui
    u.iVideoMode = kVideo320
    u.sv320 = true
    u.svBaseMinClose = false
    jumpLeft(s.bPlaylistOpen ? iLeftDrawer320OpenedPos : iLeftDrawer320ClosedPos)
    jumpRight(s.bEqualizerOpen ? iRightDrawer320OpenedPos : iRightDrawer320ClosedPos)
    u.svScreenCtrlsSmall = false
    u.svProgressSmall = false
    if (u.btnAlbumArt) DisplayAlbumArt()
  }

  const small = () => script.current.ui.iVideoMode === kVideoSmall
  function GetRightDrawerOpenedPos() {
    return small() ? iRightDrawerOpenedPos : iRightDrawer320OpenedPos
  }
  function GetRightDrawerClosedPos() {
    return small() ? iRightDrawerClosedPos : iRightDrawer320ClosedPos
  }
  function GetLeftDrawerOpenedPos() {
    return small() ? iLeftDrawerOpenedPos : iLeftDrawer320OpenedPos
  }
  function GetLeftDrawerClosedPos() {
    return small() ? iLeftDrawerClosedPos : iLeftDrawer320ClosedPos
  }

  // AdjustAudio(): bands 2..9 follow the straight line from bass (band 1) to treble (band 10).
  const AdjustAudio = (bass: number, treble: number) =>
    writeGains([bass, ...[1, 2, 3, 4, 5, 6, 7, 8].map((k) => ((9 - k) * bass + k * treble) / 9), treble])
  const bass = eq.gains[0]
  const treble = eq.gains[9]
  const resetAudio = () => {
    eq.reset()
    eq.setBalance(0)
  }

  // --- elements ------------------------------------------------------------------------------

  const display = DISPLAY[ui.iVideoMode]
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0
  const name = player.current?.song.title ?? ""
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")
  const text = { sizePt: 9, color: "#000000", align: "center" } as const
  const gold = { sizePt: 9, color: "#E2A970", align: "center" } as const
  // The track name (on both frames) shows and hides the album window.
  const albumToggle = { tooltip: album ? "Hide Album Info" : "Show Album Info", cursor: "pointer", onClick: onToggleAlbum, focusable: true } as const
  const seek = {
    h: 7,
    thumb: I["btn_progress_slider_default.bmp"],
    thumbHover: I["btn_progress_slider_rv.bmp"],
    thumbDown: I["btn_progress_slider_down.bmp"],
    borderSize: 9,
    max: player.duration,
    value: player.position,
    onCommit: player.seek,
    step: 10,
    enabled: seekable,
    tooltip: "Seek",
  }
  const eqSlider = {
    w: 16,
    h: 85,
    direction: "vertical",
    background: I["img_slider_eq_1.bmp"],
    thumb: I["btn_eq_slider_default.bmp"],
    thumbHover: I["btn_eq_slider_rv.bmp"],
    thumbDown: I["btn_eq_slider_down.bmp"],
    borderSize: 13,
  } as const
  const screenCtrls = [
    { color: "ffcc00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
    { color: "ff9900", tooltip: "Small Screen", onClick: () => run(ShowVideoSmall) },
    { color: "ff6600", tooltip: "Size 320x240", onClick: () => run(ShowVideo320) },
    // Video.fullScreen=true: there is no video, so the visualization goes full screen.
    { color: "ff3300", tooltip: "Full Screen", onClick: fullScreen.enter },
  ]
  const minimize = (x: number, y: number) => (
    <ImageButton
      x={x}
      y={y}
      img={I["btn_min_default.bmp"]}
      hover={I["btn_min_rv.bmp"]}
      down={I["btn_min_down.bmp"]}
      tooltip="Minimize"
      onClick={windowManager.minimize}
    />
  )
  const close = (x: number, y: number) => (
    <ImageButton
      x={x}
      y={y}
      img={I["btn_quit_default.bmp"]}
      hover={I["btn_quit_rv.bmp"]}
      down={I["btn_quit_down.bmp"]}
      tooltip="Close"
      onClick={windowManager.close}
    />
  )

  return (
    <div style={{ position: "relative", width: 860, height: 600, overflow: "hidden" }}>
      {/* svBase: the chest. The jewels are disabled buttons with sparkling GIFs (clicks pass
          through); each holds still for seconds between glints, on its own cycle. */}
      <Layer x={iBaseOffsetLeft} y={iBaseOffsetTop} z={1} img={I["img_base.bmp"]} shaped>
        <Layer x={321} y={80} z={2} w={15} h={30} visible={ui.svBaseMinClose}>
          {close(0, 0)}
          {minimize(0, 13)}
        </Layer>
        <Layer x={53} y={281} img={JEWELS.ruby} passThrough />
        <Layer x={105} y={274} img={JEWELS.diamond} passThrough />
        <Layer x={103} y={390} img={JEWELS.pendant} passThrough />
        <Layer x={300} y={281} img={JEWELS.rubyRight} passThrough />
      </Layer>

      {/* svLeftDrawer: slides out from behind the screen; the playlist shows once it's out */}
      <Layer x={left.x} y={left.y} z={2} moveMs={left.ms} img={I["img_drawer_left.bmp"]} shaped>
        <ImageButton
          x={69}
          y={3}
          img={I["btn_drawer_close_default.bmp"]}
          hover={I["btn_drawer_close_rv.bmp"]}
          down={I["btn_drawer_close_down.bmp"]}
          visible={ui.btnLeftDrawerClose}
          tooltip={ui.btnLeftDrawerCloseTip}
          onClick={() => run(TogglePlaylist)}
        />
        <ImageButton
          x={35}
          y={34}
          img={I["btn_playlist_default.bmp"]}
          hover={I["btn_playlist_rv.bmp"]}
          down={I["btn_playlist_down.bmp"]}
          tooltip={ui.btnPlaylistToggleTip}
          onClick={() => run(TogglePlaylist)}
        />
        <ImageButton
          x={36}
          y={70}
          img={I["btn_album_art_default.bmp"]}
          hover={I["btn_album_art_rv.bmp"]}
          down={I["btn_album_art_down.bmp"]}
          tooltip="Display album art"
          onClick={() => run(DisplayAlbumArt)}
        />
        <ImageButton
          x={38}
          y={106}
          img={I["btn_visual_default.bmp"]}
          hover={I["btn_visual_rv.bmp"]}
          down={I["btn_visual_down.bmp"]}
          tooltip="Next visualization"
          onClick={() =>
            run(() => {
              DisplayVisualizer()
              vis.next()
            })
          }
        />
        {/* btnLeftDrawerToggle: a dimpled pad with no hover or pressed art */}
        <ImageButton
          x={36}
          y={145}
          img={I["btn_drawer_left.bmp"]}
          tooltip={ui.btnLeftDrawerToggleTip}
          onClick={() => run(TogglePlaylist)}
        />
        {ui.playlist && (
          <div style={{ position: "absolute", left: 80, top: 16 }}>
            <PlaylistControl
              w={155}
              h={121}
              columns={["title", "length"]}
              look={{
                background: "#000000",
                color: "#FFFFFF",
                playingColor: "#000000",
                playingBackground: "#E2A970",
                selectedBackground: "rgba(226,169,112,0.3)",
                border: "#6b4a2a",
                font: "Tahoma",
                sizePt: 7,
              }}
            />
          </div>
        )}
      </Layer>

      {/* svRightDrawer: the audio controls show and hide at once (no onEndMove) */}
      <Layer x={right.x} y={right.y} z={2} moveMs={right.ms} img={I["img_drawer_right.bmp"]} shaped>
        <ImageButton
          x={177}
          y={3}
          img={I["btn_drawer_close_default.bmp"]}
          hover={I["btn_drawer_close_rv.bmp"]}
          down={I["btn_drawer_close_down.bmp"]}
          visible={ui.btnRightDrawerClose}
          tooltip={ui.btnRightDrawerCloseTip}
          onClick={() => run(ToggleEqualizer)}
        />
        <Layer x={13} y={13} z={3} w={160} h={127} visible={ui.svEqualizer}>
          <WmpText x={0} y={95} w={53} value="bass" {...gold} />
          <WmpSlider
            {...SLIDER}
            x={19}
            y={9}
            {...eqSlider}
            min={-14}
            max={14}
            value={bass}
            onChange={(v) => AdjustAudio(v, treble)}
            step={1}
            tooltip="Bass"
          />
          <WmpText x={53} y={95} w={53} value="treble" {...gold} />
          <WmpSlider
            {...SLIDER}
            x={72}
            y={9}
            {...eqSlider}
            min={-14}
            max={14}
            value={treble}
            onChange={(v) => AdjustAudio(bass, v)}
            step={1}
            tooltip="Treble"
          />
          <WmpText x={106} y={95} w={53} value="balance" {...gold} />
          <WmpSlider
            {...SLIDER}
            x={125}
            y={9}
            {...eqSlider}
            min={-100}
            max={100}
            value={eq.balance}
            onChange={eq.setBalance}
            step={10}
            tooltip="Balance"
          />
          {/* The reset link answers Space and Enter too (its own onKeyDown, tabStop="true"). */}
          <WmpText
            x={55}
            y={110}
            w={50}
            value="reset"
            {...gold}
            underline
            cursor="pointer"
            tooltip="Reset audio controls"
            onClick={resetAudio}
            focusable
          />
        </Layer>
        <ImageButton
          x={190}
          y={31}
          img={I["btn_eq_default.bmp"]}
          hover={I["btn_eq_rv.bmp"]}
          down={I["btn_eq_down.bmp"]}
          tooltip={ui.btnEqualizerToggleTip}
          onClick={() => run(ToggleEqualizer)}
        />
        <WmpSlider
          {...SLIDER}
          x={196}
          y={62}
          w={12}
          h={66}
          direction="vertical"
          thumb={I["btn_volume_slider.bmp"]}
          thumbHover={I["btn_volume_slider_rv.bmp"]}
          thumbDown={I["btn_volume_slider_down.bmp"]}
          borderSize={7}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          step={5}
          tooltip="Volume"
        />
        <ImageButton
          x={195}
          y={145}
          img={I["btn_drawer_right.bmp"]}
          tooltip={ui.btnRightDrawerToggleTip}
          onClick={() => run(ToggleEqualizer)}
        />
      </Layer>

      {/* svMain: the small screen frame in the lid */}
      <Layer x={iBaseOffsetLeft + 71} y={iBaseOffsetTop + 65} z={3} img={I["img_screen.bmp"]} shaped>
        <WmpText x={22} y={32} w={147} value={name} {...text} {...albumToggle} />
        <WmpText x={173} y={32} w={43} value={durationString} {...text} />
        <Layer x={198} y={195} img={JEWELS.diamondRight} passThrough />
        {/* The sheet's black porthole between the buttons belongs to no element: not drawn. */}
        <ButtonGroup
          x={55}
          y={1}
          z={4}
          visible={ui.svScreenCtrlsSmall}
          img={I["btn_screen_controls_default.bmp"]}
          hover={I["btn_screen_controls_rv.bmp"]}
          down={I["btn_screen_controls_down.bmp"]}
          map={M["btn_screen_controls_colormap.bmp"]}
          elements={screenCtrls}
        />
        <WmpSlider {...SLIDER} x={23} y={159} z={6} w={192} visible={ui.svProgressSmall} {...seek} />
      </Layer>

      {/* sv320: the big frame for the 320x240 mode, with its own buttons, texts and seek */}
      <Layer x={iBaseOffsetLeft + 5} y={0} z={5} img={I["img_screen_resize.bmp"]} shaped visible={ui.sv320}>
        <ButtonGroup
          x={121}
          y={19}
          z={6}
          img={I["btn_screen_controls_resize_default.bmp"]}
          hover={I["btn_screen_controls_resize_rv.bmp"]}
          down={I["btn_screen_controls_resize_down.bmp"]}
          map={M["btn_screen_controls_resize_colormap.bmp"]}
          elements={screenCtrls}
        />
        {minimize(302, 30)}
        {close(317, 30)}
        <WmpText x={28} y={54} w={267} value={name} {...text} {...albumToggle} />
        <WmpText x={299} y={54} w={48} value={durationString} {...text} />
        <WmpSlider {...SLIDER} x={28} y={312} z={6} w={319} {...seek} />
      </Layer>

      {/* svDisplay: the windowed visualizer, whose onClick="Visualizer.previous();" WMP never
          raised (windowed effects get no clicks), or the album art. */}
      <div
        style={{
          position: "absolute",
          left: display.x,
          top: display.y,
          zIndex: 6,
          width: display.w,
          height: display.h,
          background: "#000",
        }}
      >
        {ui.Visualizer && (
          <div
            title={`${vis.current.effect}: ${vis.current.preset}`}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}
          >
            <Visualizer w={display.w} h={display.h} preset={vis.index} playing={playing} />
          </div>
        )}
        {ui.btnAlbumArt && (
          <AlbumArt w={display.w} h={display.h} size={ui.btnAlbumArtImage === "WMPImage_AlbumArtSmall" ? 75 : 200} />
        )}
      </div>

      {/* The transport (zIndex 7), lined up with the transport painted on both frames */}
      <ButtonGroup
        x={iBaseOffsetLeft + 71 + 44}
        y={iBaseOffsetTop + 65 + 173}
        z={7}
        img={I["btn_play_controls_default.bmp"]}
        hover={I["btn_play_controls_rv.bmp"]}
        down={I["btn_play_controls_down.bmp"]}
        disabledImg={I["btn_play_controls_disabled.bmp"]}
        map={M["btn_play_controls_colormap.bmp"]}
        elements={[
          { color: "003300", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
          { color: "006600", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
          { color: "009900", tooltip: "Play", onClick: player.play, enabled: !playing },
          { color: "00cc00", tooltip: "Pause", onClick: player.pause, enabled: playing },
          { color: "00ff00", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
        ]}
      />

      <FullScreenVis host={fullScreen.setHost} active={fullScreen.active} />
    </div>
  )
}
