"use client"

// The Spider-Man view (spider-man.wms, 524x231) with spider-man.js ported function for function:
// a leather-and-copper panel with Spidey's head over the corner, whose equalizer and playlist
// trays slide out to the right (the window grows to 763 wide) and whose video-settings tray
// slides out underneath (416 tall), each in a slow second.

import { useEffect, useRef, useState, type KeyboardEvent } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useMover } from "@/components/wmp/motion"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import { ptToPx } from "@/components/wmp/geometry"
import { SkinText } from "@/components/wmp/skin-text"
import { useAcceptedValues, WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const ID = assets.id

/** sony.com/spider-man in 2002, from the Internet Archive. */
const SONY_SPIDERMAN = "https://web.archive.org/web/2002/http://www.sony.com/spider-man"

const GOLD = "#DFC88D"
const EQ_X = [28, 48, 68, 88, 108, 129, 150, 171, 193, 215]
const EQ_TIPS = ["31Hz", "63Hz", "125Hz", "250Hz", "500Hz", "1KHz", "2KHz", "4KHz", "8KHz", "16KHz"]

/** CSS stacking for WMP's absolute subview z (ties go to document order). */
const zOf = (wmpZ: number, order: number) => 100 + wmpZ * 10 + order

/** A clickable TEXT ("RESET", "NEXT"): bold, underlined, white on hover, Enter works too. */
function LinkText({ x, y, value, tooltip, sizePt, onClick }: { x: number; y: number; value: string; tooltip: string; sizePt: number; onClick: () => void }) {
  const [hover, setHover] = useState(false)
  return (
    <div
      role="button"
      tabIndex={0}
      title={tooltip}
      className="wmp-focus"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      onKeyDown={(e: KeyboardEvent) => {
        // onkeypress="if (event.keyCode == 13) ..."
        if (e.key === "Enter") onClick()
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        color: hover ? "#ffffff" : GOLD,
        fontFamily: "Tahoma, Verdana, sans-serif",
        fontSize: ptToPx(sizePt),
        fontWeight: 700,
        textDecoration: "underline",
        lineHeight: 1.15,
        whiteSpace: "pre",
        cursor: "pointer",
        pointerEvents: "auto",
      }}
    >
      {value}
    </div>
  )
}

type MainViewProps = {
  win: WindowApi
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the title toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ win, windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()
  // Band 1 spans ±25, the others ±14; out-of-range values are rejected per slider.
  const band1 = useAcceptedValues(eq.gains.slice(0, 1), -25, 25)
  const bands = useAcceptedValues(eq.gains.slice(1), -14, 14)
  const eqValues = [...band1, ...bands]

  // VideoSettings vs: kept, though there is no video to apply them to.
  const [brightness, setBrightness] = usePref(ID, "vsBrightness", "0")
  const [contrast, setContrast] = usePref(ID, "vsContrast", "0")
  const [hue, setHue] = usePref(ID, "vsHue", "0")
  const [saturation, setSaturation] = usePref(ID, "vsSaturation", "0")
  const videoSettings = [
    { y: 44, tip: "Brightness", value: brightness, set: setBrightness },
    { y: 75, tip: "Contrast", value: contrast, set: setContrast },
    { y: 105, tip: "Hue", value: hue, set: setHue },
    { y: 137, tip: "Saturation", value: saturation, set: setSaturation },
  ]

  // spider-man.js globals.
  const script = useRef({ currentPane: 0, vidIsRunning: false, eqhold: false, plhold: false, vhold: false })

  const [eqtr, moveEqtr, eqtrNow] = useMover(150, 0)
  const [pltr, movePltr, pltrNow] = useMover(150, 0)
  const [vitr, moveVitr, vitrNow] = useMover(74, 104)
  const [view, setView] = useState({ width: 524, height: 231 })
  const [shown, setShown] = useState({ eqtr: false, plst: false, vitr: false, viss: true, nextvis: true })
  const show = (patch: Partial<typeof shown>) => setShown((s) => ({ ...s, ...patch }))
  const [z, setZ] = useState({ eqtr: -2, pltr: -2 })
  const zRef = useRef(z)
  const setZIndex = (patch: Partial<typeof z>) => {
    zRef.current = { ...zRef.current, ...patch }
    setZ(zRef.current)
  }
  const [statWidth, setStatWidth] = useState(55)

  // view.width / view.height: the window grows and shrinks with the trays (top-left fixed).
  const { setSize } = win
  useEffect(() => setSize(view.width, view.height), [setSize, view.width, view.height])

  // --- spider-man.js, statement for statement ------------------------------------------------

  function Init() {
    // viss.currentEffectType = mediacenter.effectType: useVisPreset() is that global.
    OnOpenStateChange()
    OnPlayStateChange()
  }

  function OnOpenStateChange() {
    if (player.mediaOpen) {
      // vidIsRunning = (ImageSourceWidth > 0): never, for audio.
      script.current.vidIsRunning = false
      SetVisibility(0)
    }
  }

  function OnPlayStateChange() {
    setStatWidth(55)
    switch (player.playState) {
      case "stopped":
        show({ viss: false })
        break
      case "paused":
        show({ viss: false })
        break
      case "playing":
        show({ viss: !script.current.vidIsRunning })
        setStatWidth(50)
        break
    }
  }

  function eqtrOnEndMove() {
    if (eqtrNow().x === 150 && pltrNow().x === 150) setView((v) => ({ ...v, width: 524 }))
    else Show()
  }

  function pltrOnEndMove() {
    if (pltrNow().x === 150 && eqtrNow().x === 150) setView((v) => ({ ...v, width: 524 }))
    else Show()
  }

  function eqMOVE() {
    const s = script.current
    s.eqhold = !s.eqhold
    if (s.eqhold) {
      setView((v) => ({ ...v, width: 763 }))
      show({ eqtr: true })
      moveEqtr(510, 0, 1000, eqtrOnEndMove)
      setZIndex({ pltr: -3, eqtr: s.plhold ? -2 : -3 })
      show({ plst: false })
    } else if (pltrNow().x === 510 && zRef.current.pltr === -2) {
      // The playlist tray is out and in front: bring the EQ tray forward instead of closing.
      setZIndex({ pltr: -3, eqtr: -2 })
      show({ plst: false })
      s.eqhold = true
    } else {
      moveEqtr(150, 0, 1000, eqtrOnEndMove)
      // eqtr.onendmove(eqtr.visible = false): the argument hides the tray right away, so it
      // slides home unseen.
      show({ eqtr: false })
      s.eqhold = false
    }
  }

  function Show() {
    if (pltrNow().x === 510 && eqtrNow().x === 150) show({ plst: true, eqtr: false })
    if (pltrNow().x === 510 && zRef.current.pltr === -2) show({ plst: true })
  }

  function VidMove() {
    const s = script.current
    s.vhold = !s.vhold
    if (s.vhold) {
      setView((v) => ({ ...v, height: 416 }))
      show({ vitr: true })
      moveVitr(74, 215, 1000, ShowVideo)
    } else {
      moveVitr(74, 104, 1000, ShowVideo)
      // vidd.visible = false
    }
  }

  function PlMOVE() {
    const s = script.current
    s.plhold = !s.plhold
    if (s.plhold) {
      setView((v) => ({ ...v, width: 763 }))
      movePltr(510, 0, 1000, pltrOnEndMove)
      setZIndex({ pltr: s.eqhold ? -2 : -3, eqtr: -3 })
    } else if (eqtrNow().x === 510 && zRef.current.eqtr === -2) {
      // The EQ tray is out and in front: bring the playlist tray forward instead of closing.
      setZIndex({ eqtr: -3, pltr: -2 })
      show({ plst: true })
      s.plhold = true
    } else {
      movePltr(150, 0, 1000, pltrOnEndMove)
      show({ plst: false })
    }
  }

  function ShowVideo() {
    if (vitrNow().y === 104) {
      setView((v) => ({ ...v, height: 231 }))
      show({ vitr: false, nextvis: true })
    } else {
      // vidd.visible = true (nothing to show for music)
      show({ nextvis: false })
    }
  }

  function SetVisibility(newPane: 0 | 1) {
    const s = script.current
    if (newPane === 0) {
      show({ viss: true })
      // vidd.visible = false; a new track slides the video tray home.
      moveVitr(74, 104, 1000, ShowVideo)
      s.vhold = false
    }
    s.currentPane = newPane
  }

  // --- wiring --------------------------------------------------------------------------------

  const loaded = useRef(false)
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    Init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const trackId = player.mediaOpen ? `${player.current?.album.name}/${player.current?.song.id}` : ""
  const lastTrack = useRef(trackId)
  useEffect(() => {
    if (trackId === lastTrack.current) return
    lastTrack.current = trackId
    OnOpenStateChange()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trackId])

  const lastPlayState = useRef(player.playState)
  useEffect(() => {
    if (player.playState === lastPlayState.current) return
    lastPlayState.current = player.playState
    OnPlayStateChange()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.playState])

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const button = (x: number, y: number, name: string, tooltip: string, onClick?: () => void, enabled = true) => (
    <ImageButton
      x={x}
      y={y}
      img={I[`${name}.gif` as keyof typeof I]}
      hover={I[`${name}h.gif` as keyof typeof I]}
      tooltip={tooltip}
      onClick={onClick}
      enabled={enabled}
    />
  )

  return (
    <div style={{ position: "relative", width: view.width, height: view.height, overflow: "hidden" }}>
      {/* vitr (z -3): video settings, sliding out underneath */}
      <Layer x={vitr.x} y={vitr.y} z={zOf(-3, 3)} img={I["vidtray.gif"]} moveMs={vitr.ms} visible={shown.vitr} shaped>
        {videoSettings.map((s) => (
          <WmpSlider
            key={s.tip}
            x={299}
            y={s.y}
            w={133}
            h={16}
            slide={false}
            tiled={false}
            borderSize={16}
            foreground={I["vidslide.gif"]}
            thumb={I["vidbutton.gif"]}
            min={-80}
            max={80}
            value={Number(s.value)}
            onChange={(v) => s.set(String(Math.round(v)))}
            tooltip={s.tip}
          />
        ))}
        <div style={{ position: "absolute", left: 270, top: 162, width: 120, height: 14 }}>
          <LinkText
            x={44}
            y={0}
            value="RESET"
            tooltip="Reset"
            sizePt={7}
            onClick={() => videoSettings.forEach((s) => s.set("0"))}
          />
        </div>
      </Layer>

      {/* eqtr (z -2 / -3) */}
      <Layer x={eqtr.x} y={eqtr.y} z={zOf(z.eqtr, 1)} img={I["eqtray.gif"]} moveMs={eqtr.ms} visible={shown.eqtr} shaped>
        <LinkText x={22} y={20} value="RESET" tooltip="Reset" sizePt={7} onClick={eq.reset} />
        <LinkText x={62} y={20} value="NEXT" tooltip="Next Preset" sizePt={7} onClick={eq.nextPreset} />
        <SkinText x={112} y={20} w={110} value={eq.presetTitle} sizePt={8} bold color={GOLD} align="center" passThrough />
        {EQ_X.map((x, i) => (
          <WmpSlider
            key={i}
            x={x}
            y={36}
            w={10}
            h={181}
            direction="vertical"
            slide={false}
            tiled={false}
            borderSize={21}
            foreground={I["eqbck.gif"]}
            thumb={I["eqbutt.gif"]}
            min={i === 0 ? -25 : -14}
            max={i === 0 ? 25 : 14}
            value={eqValues[i]}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_TIPS[i]}
            step={2}
          />
        ))}
      </Layer>

      {/* pltr (z -2 / -3): the playlist tray's frame */}
      <Layer x={pltr.x} y={pltr.y} z={zOf(z.pltr, 2)} img={I["pltray.gif"]} moveMs={pltr.ms} shaped />

      {/* the base's screen subview (z -1, under base.gif's transparent window) */}
      <div style={{ position: "absolute", left: 129, top: 40, width: 255, height: 80, zIndex: zOf(-1, 0), background: "#000" }}>
        {shown.viss && (
          <div
            title={`${vis.current.effect}: ${vis.current.preset}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={vis.next}
            style={{ position: "absolute", inset: 0, cursor: "pointer", pointerEvents: "auto" }}
          >
            <Visualizer w={255} h={80} preset={vis.index} playing={playing} />
          </div>
        )}
      </div>

      {/* base (z 1) */}
      <Layer z={zOf(1, 0)} img={I["base.gif"]} shaped>
        {button(102, 183, "ssite", "sony.com/spider-man", () => openExternal(SONY_SPIDERMAN))}
        {button(146, 183, "prev", "Previous", player.previous, !!player.playlist)}
        {/* fastReverse / fastForward aren't available for streams. */}
        {button(186, 183, "rev", "Video Rewind", undefined, false)}
        {button(224, 165, "play", "Play", player.play, !playing)}
        <ImageButton
          x={224}
          y={165}
          z={2}
          img={I["pause.gif"]}
          hover={I["pauseh.gif"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        {button(287, 183, "ff", "Video Fast Forward", undefined, false)}
        {button(329, 183, "next", "Next", player.next, !!player.playlist)}
        {button(369, 183, "stop", "Stop", player.stop, stopAvailable)}

        <WmpSlider
          x={450}
          y={38}
          w={16}
          h={181}
          direction="vertical"
          slide={false}
          tiled={false}
          borderSize={16}
          foreground={I["volbak.gif"]}
          thumb={I["volbut.gif"]}
          max={100}
          value={player.volume}
          onChange={(v) => player.setVolume(v)}
          tooltip="Volume"
        />

        <ImageButton x={487} y={51} img={I["eqb.gif"]} hover={I["eqbh.gif"]} tooltip="Equalizer" onClick={eqMOVE} />
        <ImageButton x={487} y={82} img={I["video.gif"]} hover={I["videoh.gif"]} tooltip="Video" onClick={VidMove} />
        <ImageButton x={487} y={114} img={I["plb.gif"]} hover={I["plbh.gif"]} tooltip="Playlist" onClick={PlMOVE} />
        {button(487, 148, "full", "Return to Full mode", windowManager.openSkinChooser)}
        {/* "Next Visualization" calls viss.previous(); disabled while the video tray is out. */}
        {button(487, 181, "vis", "Next Visualization", vis.previous, shown.nextvis)}
        {button(472, 2, "minimize", "Minimize", windowManager.minimize)}
        {button(490, 2, "close", "Close", windowManager.close)}

        <SkinText
          x={133}
          y={133}
          w={157}
          h={20}
          value={player.current?.song.title ?? ""}
          sizePt={8}
          color={GOLD}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={onToggleAlbum}
        />
        <SkinText x={290} y={133} w={statWidth} value={player.status} sizePt={8} color={GOLD} align="right" passThrough />
        <SkinText
          x={343}
          y={133}
          z={2}
          w={37}
          value={stopAvailable ? formatTime(player.position) : ""}
          sizePt={8}
          color={GOLD}
          align="right"
          passThrough
        />
      </Layer>

      {/* plst: a windowed control, always on top */}
      {shown.plst && (
        <div style={{ position: "absolute", left: 537, top: 22, zIndex: 200 }}>
          <MiniPlaylist
            w={202}
            h={197}
            look={{
              background: "#2b1407",
              backgroundImage: I["plback.gif"].src,
              color: GOLD,
              playingColor: "#FFFFFF",
              selectedBackground: "rgba(223,200,141,0.18)",
              border: "#7a4a22",
              font: "Tahoma",
              sizePt: 8,
            }}
          />
        </div>
      )}
    </div>
  )
}
