"use client"

// Pioneer AVIC-N3 main window (pioneer.wms <view id="mainView">, 535x407): the head unit, the
// motorised touchscreen (AnimateScreen) and, inside it, the menus from screens.tsx.

import { useCallback, useEffect, useEffectEvent, useRef, useState, type RefObject } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { localPoint } from "@/components/wmp/geometry"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { FadeLayer } from "@/components/wmp/motion"
import { Picture } from "@/components/wmp/picture"
import { loadPref, savePref, usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useSkinSounds } from "@/components/wmp/sounds"
import { useHotkeys, useViewTimer } from "@/components/wmp/timers"
import { useVisPreset } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { Btn } from "./extras"
import {
  Backdrop,
  BackgroundMenu,
  BalanceMenu,
  EqScreen,
  LINKS,
  MainMenu,
  MediaInfo,
  MediaTypeDisp,
  PictureSelection,
  PlaylistMenu,
  ProductScreens,
  SetupMenu,
  SrsMenu,
  VideoSettings,
  VisButtons,
  type ScreenProps,
} from "./screens"
import { initialUi, PioneerScript, positionString, type Env, type Track } from "./script"
import { openExternal } from "@/components/wmp/links"

const ID = assets.id
const I = assets.images
const M = assets.maps
const P = assets.positions

type Library = ReturnType<typeof usePlayer>["library"]

/** mediaCollection.getAll() and playlistCollection.getAll() over the music library. */
const flattened = new WeakMap<Library, { tracks: Track[]; albums: { artist: Library[number]; album: Library[number]["albums"][number] }[] }>()
function flatten(library: Library) {
  let f = flattened.get(library)
  if (!f) {
    const tracks: Track[] = []
    const albums: { artist: Library[number]; album: Library[number]["albums"][number] }[] = []
    for (const artist of library)
      for (const album of artist.albums) {
        albums.push({ artist, album })
        album.songs.forEach((song, index) => tracks.push({ artist, album, song, index }))
      }
    f = { tracks, albums }
    flattened.set(library, f)
  }
  return f
}

const launch = (url: string) => openExternal(url)

/**
 * The script instance and what it last showed. `call` runs script code and then repaints, like
 * WMP after every handler; player events call it from effects, as WMP raised them after a change.
 */
function useScript(envRef: RefObject<Env>) {
  const scriptRef = useRef<PioneerScript | null>(null)
  const [shown, setShown] = useState(() => ({ ui: initialUi(), timer: 2000 }))
  const call = useCallback(
    (fn: (s: PioneerScript) => void) => {
      const s = (scriptRef.current ??= new PioneerScript(() => envRef.current))
      fn(s)
      setShown({ ui: { ...s.u }, timer: s.timerInterval })
    },
    [envRef],
  )
  const close = useCallback(() => scriptRef.current?.OnClose(), [])
  return { ui: shown.ui, timer: shown.timer, call, close, scriptRef }
}

type MainViewProps = {
  powered: boolean
  windowManager: SkinProps["windowManager"]
  /** The album window (not in the original): open, and the "Current:" text's toggle. */
  album: ScreenProps["album"]
}

export function MainView({ powered, windowManager, album }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()
  const playSound = useSkinSounds(assets.sounds, true)
  const [storedOpen] = usePref(ID, "isScreenOpen", "--")

  const env: Env = {
    player,
    eq,
    visNext: vis.next,
    visPrevious: vis.previous,
    playSound,
    loadPref: (k) => loadPref(ID, k, "--"),
    savePref: (k, v) => savePref(ID, k, v),
    launchURL: launch,
    allMedia: () => flatten(player.library).tracks,
    allAlbums: () => flatten(player.library).albums,
  }
  const envRef = useRef(env)
  useEffect(() => {
    envRef.current = env
  })

  const { ui, timer, call, close, scriptRef } = useScript(envRef)
  const [loaded, setLoaded] = useState(false)

  // OnLoad(). The motor-up plays open.wav, so it waits for the first click (`powered`); a screen
  // left open last time comes up open at once, silently, like the original. Deferred a tick so
  // React's dev double-mount can't run it twice.
  useEffect(() => {
    if (loaded || !(powered || storedOpen === "true")) return
    const id = window.setTimeout(() => {
      call((s) => s.OnLoad())
      setLoaded(true)
    }, 0)
    return () => window.clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [powered, storedOpen, loaded])

  // OnClose(): saves PictureAsBackground, isScreenOpen and bgImage (only if OnLoad ran).
  const loadedRef = useRef(false)
  useEffect(() => {
    loadedRef.current = loaded
  }, [loaded])
  useEffect(() => {
    const wasLoaded = loadedRef
    return () => {
      if (wasLoaded.current) close()
    }
  }, [close])

  // <view timerInterval onTimer="AnimateScreen()">: also the playlist scroll auto-repeat.
  useViewTimer(loaded ? timer : 0, () => call((s) => s.AnimateScreen()))

  // Player events reach the script the way WMP raised them: as events, after the change.
  const playerEvent = useEffectEvent((fn: (s: PioneerScript) => void) => {
    if (loaded) call(fn)
  })

  // <player currentPlaylist_onChange status_onChange="updateMetadata()">
  const songId = player.current?.song.id
  useEffect(() => {
    playerEvent((s) => s.updateMetadata())
  }, [player.status, player.playlist, songId, loaded])

  // <controls currentPosition_onchange="updateSliders(); updateTime(); updateSeekToolTip()">,
  // which WMP raised about once a second while playing.
  const second = Math.floor(player.position)
  useEffect(() => {
    playerEvent((s) => s.positionChanged())
  }, [second, player.mediaOpen, loaded])

  // viewHotKeys() (js:2001-2042), onKeyPress char codes. X/C/V go straight to the player, so the
  // skin's own `playing` flag (PlayPause) doesn't hear about them.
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
      // case 108 falls through into case 76: the Ctrl+H / Ctrl+T cases between them are commented out.
      case "l":
      case "L":
        call((s) => s.openFile())
        break
    }
  })

  const v = ui.v
  const screen: ScreenProps = {
    ui,
    call,
    player,
    eq,
    visIndex: vis.index,
    visNext: vis.next,
    visPrevious: vis.previous,
    album,
  }

  return (
    <div
      style={{ position: "relative", width: 535, height: 407 }}
      // <view onmousemove="hideVisButtons()">: only the vis screen listens.
      onPointerMove={(e) => {
        const s = scriptRef.current
        if (!s || s.currentMenu !== 4) return
        const before = s.u.fades.visButtons
        const p = localPoint(e, e.currentTarget)
        s.hideVisButtons(p.x, p.y)
        if (s.u.fades.visButtons !== before) call(() => {})
      }}
    >
      <Layer z={0} img={I["main_background.png"]} shaped />

      {/* Closed unit: the LCD (wms:52-72) under the glass (wms:74-80). */}
      <Layer x={10} y={253} z={1} w={515} h={154} visible={v.lcd}>
        <SkinText
          x={225}
          y={49}
          w={117}
          h={20}
          value={ui.text.disp}
          font="Arial Narrow"
          sizePt={12}
          bold
          color="#3B63F0"
          tooltip={ui.tip.disp || undefined}
        />
        <SkinText
          x={174}
          y={49}
          w={70}
          h={20}
          value={positionString(player)}
          font="Arial Narrow"
          sizePt={12}
          bold
          color="#3B63F0"
          passThrough
        />
      </Layer>
      <div
        style={{
          position: "absolute",
          left: 62,
          top: 57,
          width: 410,
          height: 197,
          zIndex: 1,
          background: "#000",
          display: v.Touchscreen_back ? undefined : "none",
          pointerEvents: "auto",
        }}
      />
      <Layer x={31} y={277} z={2} img={I["lcd_glass.png"]} passThrough />

      {/* ENT REAR WIDE − + TRFC: a picture, not buttons. Lit for 2.5 s at power-up, then dim. */}
      <Layer x={165} y={379} z={3} w={206} h={20}>
        <Picture img={I["unused_buttons.gif"]} playing={powered} style={{ position: "absolute", pointerEvents: "auto" }} />
      </Layer>

      {/* HeadButtons (wms:89-186) */}
      <Layer x={10} y={253} z={4} w={515} h={154}>
        <Btn
          x={86}
          y={125}
          img="src.gif"
          hover="src_hover.gif"
          down="src_down.gif"
          map="src_map.gif"
          tip="Show Main Menu"
          onClick={() => call((s) => s.sourceFunction())}
        />
        <Btn
          x={387}
          y={125}
          img="eq.gif"
          hover="eq_hover.gif"
          down="eq_down.gif"
          map="eq_map.gif"
          tip="Next Equalizer Preset"
          onClick={() => call((s) => s.proxPreset())}
        />
        <Btn
          x={361}
          y={118}
          img="eject.gif"
          hover="eject_hover.gif"
          down="eject_down.gif"
          map="eject_map.gif"
          tip="Open Media File"
          onClick={() => call((s) => s.openFile())}
        />
        <Btn
          x={450}
          y={50}
          img="open.gif"
          hover="open_hover.gif"
          down="open_down.gif"
          map="open_map.gif"
          tip="Open"
          visible={v.open_b}
          onClick={() => call((s) => s.Open())}
        />
        {/* The ↺ key: enabled="false", no tooltip, no handler. */}
        <Btn
          x={413}
          y={50}
          img="fold.gif"
          hover="fold_hover.gif"
          down="fold_down.gif"
          map="open_map.gif"
          enabled={false}
          visible={v.fold_b}
        />
        <Btn
          x={67}
          y={50}
          img="pgm.gif"
          hover="pgm_hover.gif"
          down="pgm_down.gif"
          map="open_map.gif"
          tip="Pause"
          visible={v.pgm_b}
          onClick={() => call((s) => s.PlayPause())}
        />
        <Btn
          x={30}
          y={50}
          img="disp.gif"
          hover="disp_hover.gif"
          down="disp_down.gif"
          map="open_map.gif"
          tip="Display"
          visible={v.disp_b}
          onClick={() => call((s) => s.nextDispMode())}
        />
        <ButtonGroup
          x={435}
          y={98}
          img={I["toggle_dial.png"]}
          hover={I["toggle_dial_hover.png"]}
          down={I["toggle_dial_down.png"]}
          map={M["toggle_dial_map.png"]}
          elements={[
            { color: "ff0000", tooltip: "Previous Media File", onClick: player.previous },
            { color: "00ff00", tooltip: "Next Media File", onClick: player.next },
            { color: "3140e1", tooltip: "Previous Playlist", onClick: () => call((s) => s.prevPlaylist()) },
            { color: "ffff00", tooltip: "Next Playlist", onClick: () => call((s) => s.nextPlaylist()) },
          ]}
        />
      </Layer>

      {/* The faceplate's own ‒ ⧉ ×, faded in by the closing animation (wms:188-207). */}
      <FadeLayer fade={ui.fades.sys2} x={455} y={260} z={5} w={44} h={11} visible={v.SystemButtons2}>
        <ButtonGroup
          img={I["system_buttons2.png"]}
          hover={I["system_buttons2_hover.png"]}
          down={I["system_buttons2_down.png"]}
          map={M["system_buttons2_map.png"]}
          elements={[
            { color: "426bee", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00ff00", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "ff0000", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
      </FadeLayer>

      {/* Volume knob (wms:209-224) */}
      <CustomSlider
        x={51}
        y={359}
        z={6}
        img={I["vol.png"]}
        hoverImg={I["vol_hover.png"]}
        pos={P["vol_map.png"]}
        max={100}
        value={player.volume}
        onChange={(value) => player.setVolume(value)}
        tooltip={`Volume - [${Math.round(player.volume)}%]`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
        }}
      />

      <ImageButton
        x={234}
        y={361}
        z={7}
        img={I["logo_unit.png"]}
        down={I["logo_unit.png"]}
        tooltip="Visit Pioneer Website"
        onClick={() => launch(LINKS.pioneer)}
      />

      {/* Touchscreen bezel (wms:238-254): passThrough, so its own NAVI MENU button is dead... */}
      <Layer x={32} y={3} z={9} img={I["touchscreen.png"]} visible={v.Touchscreen} passThrough>
        <Picture img={I["navi_b.png"]} style={{ position: "absolute", left: 336, top: 274 }} />
      </Layer>
      {/* ...so the designer pasted a working copy one pixel to the left (wms:256-270). */}
      <Layer x={367} y={277} z={10} w={48} h={48} visible={v.TouchscreenButtons}>
        <Btn
          img="navi_b.png"
          hover="navi_b_hover.png"
          down="navi_b_down.png"
          map="navi_b_map.gif"
          tip="Show Product Info"
          onClick={() => call((s) => s.showMenu(12))}
        />
      </Layer>
      {/* visible="true" from the start: it floats above the closed unit until the screen rises. */}
      <ImageButton
        x={234}
        y={15}
        z={10}
        img={I["logo_unit.png"]}
        down={I["logo_unit.png"]}
        visible={v.logo}
        tooltip="Visit Pioneer Website"
        onClick={() => launch(LINKS.pioneer)}
      />

      {/* animation (wms:293-299): open2..open11.png, 535x346 frames in a 535x343 subview */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 535,
          height: 343,
          zIndex: 10,
          overflow: "hidden",
          display: v.animation ? undefined : "none",
          pointerEvents: "none",
        }}
      >
        <Picture img={I[ui.animation]} />
      </div>

      <Backdrop {...screen} />
      <VisButtons {...screen} />
      <MainMenu {...screen} />
      <MediaInfo {...screen} />
      <PlaylistMenu {...screen} />
      <PictureSelection {...screen} />
      <SetupMenu {...screen} />
      <EqScreen {...screen} />
      <BackgroundMenu {...screen} />
      <VideoSettings {...screen} />
      <BalanceMenu {...screen} />
      <SrsMenu {...screen} />
      <ProductScreens {...screen} />

      {/* The screen's ‒ ⧉ × (wms:2517-2530) */}
      <Layer x={447} y={14} z={50} w={48} h={13} visible={v.SystemButtons}>
        <ButtonGroup
          img={I["system_buttons.gif"]}
          hover={I["system_buttons_hover.gif"]}
          down={I["system_buttons_down.gif"]}
          map={M["system_buttons_map.gif"]}
          elements={[
            { color: "0000ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00ff00", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "ff0000", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
      </Layer>

      {/* The only way to fold the screen: a 31x4 sliver on its top edge (wms:2532-2545). */}
      <Layer x={32} y={0} z={51} img={I["top_buttons_back.gif"]} visible={v.TopButtons} shaped>
        <Btn
          x={427}
          img="top_button.gif"
          hover="top_button_hover.gif"
          down="top_button_down.gif"
          map="top_button_map.gif"
          tip="Close Screen"
          onClick={() => call((s) => s.Close())}
        />
      </Layer>

      <MediaTypeDisp ui={ui} />
    </div>
  )
}
