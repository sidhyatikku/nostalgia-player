"use client"

// The baseball template's main window (<view id="mainView">, 447x226): a wooden, bat-barrel
// frame around a two-lobed display, a five-button transport, a visualization mode, and the
// wooden-slat shutter that also plays the home-run intro.

import { useState } from "react"
import { formatTime, usePlayer, WMP_PLAY_STATE } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import { loadPref, savePref } from "@/components/wmp/prefs"
import type { SkinProps } from "../types"
import type { BallparkConfig, BallparkViews } from "./ballpark"
import { openExternal } from "@/components/wmp/links"

type AnimName = "intro_anim.gif" | "reverse_anim.gif" | "reverse_anim_back.gif"

/** The script's globals and every property it flips, with their initial values. */
type Ui = {
  /** var visOn = false; shutterStatus = false; */
  visOn: boolean
  shutterStatus: boolean
  /** visEffects.visible */
  visEffects: boolean
  /** mainButtons.visible / mainButtonsVis.visible */
  mainButtons: boolean
  mainButtonsVis: boolean
  /** visButtons' moveTo target (top). */
  visButtonsY: number
  /** visNext.enabled / visPrev.enabled */
  visNav: boolean
  /** visButton.enabled / upToolTip */
  visButton: boolean
  visButtonTip: string
  /** shutterButton.upToolTip */
  shutterTip: string
  /** plEqTransport.visible */
  plEqTransport: boolean
  /** mlbLogo.visible / yankeeY.visible */
  logos: boolean
  /** introAnim.backgroundImage (setting it restarts the GIF). */
  anim: AnimName
  animKey: number
  /** eqButton.upToolTip */
  eqTip: string
}

type MainViewProps = {
  cfg: BallparkConfig
  windowManager: SkinProps["windowManager"]
  views: BallparkViews
}

export function MainView({ cfg, windowManager, views }: MainViewProps) {
  const I = cfg.images
  const player = usePlayer()
  const vis = useVisPreset()
  const T = cfg.transport

  const [ui, setUi] = useState<Ui>(() => ({
    visOn: false,
    shutterStatus: false,
    visEffects: false,
    mainButtons: true,
    mainButtonsVis: false,
    visButtonsY: cfg.visButtons.downY,
    visNav: true,
    visButton: true,
    visButtonTip: "Show Vis Effects",
    shutterTip: "Close Shutter",
    plEqTransport: true,
    logos: true,
    anim: cfg.shutterAnim.initial,
    animKey: 0,
    eqTip: "EQ Settings",
  }))

  const playing = player.playState === "playing"
  // player.controls.isAvailable("Stop") / ("Pause") / ("Play")
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const pauseAvailable = playing || player.playState === "buffering"
  const hasPlaylist = !!player.playlist && player.playlist.album.songs.length > 0

  // ---- yankees.js / mlb.js, statement for statement ------------------------------------------
  // Each function edits a draft of the UI; the caller commits it once.

  const visEnabled = (u: Ui) => {
    u.visEffects = true
    u.mainButtons = false
    u.mainButtonsVis = true
    u.visButtonsY = cfg.visButtons.upY // visButtons.moveTo(x, upY, 500)
    u.visNav = true
    u.visButtonTip = "Hide Vis Effects"
  }

  const visDisabled = (u: Ui) => {
    u.visEffects = false
    u.mainButtons = true
    u.mainButtonsVis = false
    u.visButtonsY = cfg.visButtons.downY // visButtons.moveTo(x, 165, 500)
    u.visNav = false
    u.visButtonTip = "Show Vis Effects"
  }

  const toggleVis = (u: Ui) => {
    if (!u.visOn) {
      visEnabled(u)
      u.visOn = !u.visOn
    } else {
      visDisabled(u)
      u.visOn = !u.visOn
    }
  }

  /** visChooserPre() */
  const visChooserPre = (u: Ui) => {
    u.visButton = true
    if (u.visOn) visEnabled(u)
  }

  /**
   * onPlayStateChange(). It never looks at shutterStatus, so with the shutter closed a stop
   * (visDisabled) or a state change in vis mode (visEnabled) brings the transport back *under*
   * the opaque wooden panel, where the invisible buttons can be clicked through the wood.
   */
  const onPlayStateChange = (u: Ui) => {
    // vidIsPlaying ? openVidWindow() : visChooserPre(); audio never has an image source.
    visChooserPre(u)
    switch (WMP_PLAY_STATE[player.playState]) {
      case 2: // paused: the vis switchers slide away, but the (frozen) effect stays up.
        u.visButton = false
        u.visButtonsY = cfg.visButtons.downY
        u.visNav = false
        break
      // case 9 (transitioning: visButton disabled, visDisabled()) has no counterpart here.
    }
    if (!stopAvailable) {
      u.visButton = false
      visDisabled(u)
    }
    // updateMetadata() is derived during render; checkPlaylist() is folded into playMe's visibility.
  }

  /** toggleShutter() */
  const toggleShutter = () => {
    const u = { ...ui }
    if (!u.shutterStatus) {
      u.anim = "reverse_anim.gif"
      u.animKey++
      u.shutterStatus = !u.shutterStatus
      u.visButton = false
      visDisabled(u)
      u.shutterTip = "Open Shutter"
      u.plEqTransport = false
      u.mainButtonsVis = false
      u.mainButtons = false
      u.logos = false
    } else {
      u.anim = "reverse_anim_back.gif"
      u.animKey++
      u.shutterStatus = !u.shutterStatus
      u.shutterTip = "Close Shutter"
      u.plEqTransport = true
      u.logos = true
      if (stopAvailable && u.visOn) {
        visEnabled(u)
        u.mainButtonsVis = true
      } else {
        u.mainButtons = true
      }
      if (WMP_PLAY_STATE[player.playState] === 3) u.visButton = true
    }
    setUi(u)
  }

  /** toggleEQ(): the tooltip follows the eqViewer preference. */
  const toggleEQ = () => {
    const wasOpen = views.eq
    views.toggle("eq")
    setUi((u) => ({ ...u, eqTip: wasOpen ? cfg.eqTips.closed : cfg.eqTips.opened }))
  }

  // mainLoader() on the first render, then onPlayStateChange() on every PlayState / OpenState
  // change (applied while rendering, React's "adjust state when a prop changes" pattern).
  const stateKey = `${player.playState}|${player.mediaOpen}`
  const [seenState, setSeenState] = useState<string | null>(null)
  if (seenState !== stateKey) {
    const u = { ...ui }
    if (seenState === null && cfg.persistVis) {
      // loadPrefs(): the saved value is inverted on load, then toggleVis() flips it back.
      const saved = loadPref(cfg.id, "visOn", "--")
      u.visOn = saved !== "--" ? (saved.toLowerCase() === "true" ? false : true) : true
      toggleVis(u)
    }
    onPlayStateChange(u)
    setSeenState(stateKey)
    setUi(u)
  }

  // updateMetadata(): "status - author - name", refreshed only while media is open (openState 13).
  // (It also computes the bitrate into `bitrater` and never shows it.)
  const [metadata, setMetadata] = useState("")
  if (player.mediaOpen) {
    let value = player.status
    let author = player.current?.artist.name ?? ""
    if (author !== "") author += " - "
    if (value !== "") value += " - "
    value += author
    value += player.current?.song.title ?? ""
    if (value !== metadata) setMetadata(value)
  }

  // Slider tooltips: updateSeekToolTip() on every position change, updateVolToolTip() once
  // the volume has changed at least once.
  const [volTouched, setVolTouched] = useState(false)
  const setVolume = (v: number) => {
    player.setVolume(Math.max(0, Math.min(100, Math.round(v))))
    setVolTouched(true)
  }

  // ---- transport (mainButtons / mainButtonsVis) ------------------------------------------------

  const transport = (visible: boolean, suffix: { no: string; hov: string; down: string }, playMe: boolean) => (
    <Layer x={T.x} y={T.y} z={5} w={T.w} h={T.h} visible={visible}>
      {(["play", "pause", "prev", "stop", "open", "next"] as const).map((b) => {
        const at = b === "pause" ? T.play : T[b]
        const common = {
          x: at.x,
          y: at.y,
          z: 2,
          img: I[`${b}${suffix.no}.png`],
          hover: I[`${b}${suffix.hov}.png`],
          down: I[`${b}${suffix.down}.png`],
        }
        switch (b) {
          case "play":
            // visible="wmpenabled:player.controls.play"; checkPlaylist() forces playMe on for an empty playlist.
            return (
              <ImageButton key={b} {...common} visible={!pauseAvailable || (playMe && !hasPlaylist)} tooltip="Play" onClick={player.play} />
            )
          case "pause":
            return <ImageButton key={b} {...common} visible={pauseAvailable} tooltip="Pause" onClick={player.pause} />
          case "prev":
            return <ImageButton key={b} {...common} enabled={hasPlaylist} tooltip="Previous" onClick={player.previous} />
          case "stop":
            return <ImageButton key={b} {...common} enabled={stopAvailable} tooltip="Stop" onClick={player.stop} />
          case "open":
            // player.URL = theme.openDialog('FILE_OPEN', 'FILES_ALLMEDIA'): the library here.
            return <ImageButton key={b} {...common} tooltip="Open File" onClick={views.openLibrary} />
          case "next":
            return <ImageButton key={b} {...common} enabled={hasPlaylist} tooltip="Next" onClick={player.next} />
        }
      })}
    </Layer>
  )

  return (
    <div style={{ position: "relative", width: 447, height: 226 }}>
      {/* mainBody: the frame, plus the logos, texts and visualization that live inside it. */}
      <Layer z={0} img={I["mainbody.png"]} shaped>
        <div style={{ position: "absolute", left: 39, top: 48, zIndex: 1, display: ui.visEffects ? undefined : "none" }}>
          <Visualizer w={355} h={133} preset={vis.index} playing={playing} />
        </div>

        {cfg.logos.map((logo) => (
          <ImageButton
            key={logo.img}
            x={logo.x}
            y={logo.y}
            z={logo.z}
            img={I[logo.img]}
            visible={ui.logos}
            tooltip={logo.tooltip}
            onClick={() => openExternal(logo.url)}
          />
        ))}

        <SkinText
          x={225}
          y={75}
          z={5}
          w={150}
          h={14}
          value={metadata}
          font="Arial"
          sizePt={8}
          color="#ffffff"
          align="center"
          scrolling
          scrollDelay={7}
          scrollAmount={2}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album")}
        />
        <SkinText
          x={281}
          y={62}
          z={5}
          w={50}
          value={stopAvailable ? formatTime(player.position) : ""}
          font="Verdana"
          sizePt={10}
          bold
          color="#ffffff"
          align="center"
          passThrough
        />
      </Layer>

      {transport(ui.mainButtons, { no: "_no", hov: "_hov_nv", down: "_do_nv" }, true)}
      {transport(ui.mainButtonsVis, { no: "_no_v", hov: "_hov", down: "_do" }, false)}

      {/* visButtons: slide up into the display in vis mode, back under the bezel otherwise. */}
      <Layer x={cfg.visButtons.x} y={ui.visButtonsY} z={10} w={100} h={30} moveMs={500}>
        <ImageButton
          img={I["vis_prev_no.png"]}
          hover={I["vis_prev_hov.png"]}
          down={I["vis_prev_do.png"]}
          enabled={ui.visNav}
          tooltip="Previous Vis Effect"
          onClick={vis.previous}
        />
        <ImageButton
          x={cfg.visButtons.nextX}
          img={I["vis_next_no.png"]}
          hover={I["vis_next_hov.png"]}
          down={I["vis_next_do.png"]}
          enabled={ui.visNav}
          tooltip="Next Vis Effect"
          onClick={vis.next}
        />
      </Layer>

      {/* plEqTransport: the glowing EQ / vis / playlist icons. */}
      <Layer x={296} y={48} z={28} w={66} h={23} visible={ui.plEqTransport}>
        <ImageButton img={I["eq_no.gif"]} hover={I["eq_hov.gif"]} down={I["eq_do.gif"]} tooltip={ui.eqTip} onClick={toggleEQ} />
        <ImageButton
          x={27}
          y={1}
          img={I["vis_no.gif"]}
          hover={I["vis_hov.gif"]}
          down={I["vis_do.gif"]}
          enabled={ui.visButton}
          tooltip={ui.visButtonTip}
          onClick={() => {
            const u = { ...ui }
            toggleVis(u)
            setUi(u)
            // savePrefs() ran on view close; the MLB skin remembers vis mode, so it is saved as it changes.
            if (cfg.persistVis) savePref(cfg.id, "visOn", String(u.visOn))
          }}
        />
        <ImageButton
          x={51}
          y={10}
          img={I["pl_no.gif"]}
          hover={I["pl_hov.gif"]}
          down={I["pl_do.gif"]}
          tooltip="Playlist"
          onClick={() => views.toggle("pl")}
        />
      </Layer>

      <CustomSlider
        x={50}
        y={178}
        z={55}
        img={I["seek.png"]}
        pos={cfg.positions["seek_map.gif"]}
        max={player.duration}
        value={player.position}
        onCommit={(v) => player.seek(v)}
        tooltip={`Seek - [${stopAvailable ? formatTime(player.position) : ""}]`}
        onKeyDown={(e) => {
          // seekUpDown(): right adds 10 s, but from 900 s on it jumps straight to 1000 s.
          if (e.key === "ArrowRight") player.seek(player.position < 900 ? player.position + 10 : 1000)
          if (e.key === "ArrowLeft") player.seek(player.position > 10 ? player.position - 10 : 0)
        }}
      />

      <ButtonGroup
        x={250}
        y={179}
        z={40}
        img={I["minmax_no.png"]}
        hover={I["minmax_hov.png"]}
        down={I["minmax_do.png"]}
        map={cfg.maps["minmax_map.png"]}
        elements={[
          { color: "ffff00", tooltip: ui.shutterTip, onClick: toggleShutter },
          { color: "ffff33", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "ffff66", tooltip: "Close", onClick: windowManager.close },
          { color: "ffff99", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
        ]}
      />

      <CustomSlider
        x={334}
        y={19}
        z={25}
        img={I["vol.png"]}
        pos={cfg.positions["vol_map.gif"]}
        max={100}
        value={player.volume}
        onChange={setVolume}
        tooltip={volTouched ? `Volume - [${player.volume}%]` : undefined}
        onKeyDown={(e) => {
          // volUpDown(): inverted, so left/up (37/38) raise the volume and right/down (39/40) lower it.
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") setVolume(player.volume < 95 ? player.volume + 5 : 100)
          if (e.key === "ArrowRight" || e.key === "ArrowDown") setVolume(player.volume > 5 ? player.volume - 5 : 0)
        }}
      />
      {/* The speaker is decoration only: the skin has no mute. */}
      <Layer x={319} y={14} z={24} img={I["mute_icon.png"]} passThrough />

      <Layer x={34} y={41} z={20} img={I["vis_cover.png"]} passThrough />
      <Layer x={cfg.visGlareX} y={44} z={30} img={I["vis_glare.png"]} passThrough />

      {/* The intro and the shutter: opaque frames over the display, passThrough, so whatever
          is under them stays clickable. The intro and reverse_anim_back end on a transparent
          frame; reverse_anim holds the closed wooden panel. */}
      {cfg.introTop && (
        <Layer x={32} y={cfg.introTop.y} z={cfg.introTop.z} w={370} h={148}>
          <Picture img={I["intro_anim.gif"]} style={{ position: "absolute" }} />
        </Layer>
      )}
      <Layer x={32} y={cfg.shutterAnim.y} z={cfg.shutterAnim.z} w={370} h={148}>
        <Picture key={ui.animKey} img={I[ui.anim]} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}
