"use client"

// The Elvis view (elvis.wms <view id="ElvisSkin">, 543x396) with elvis.js ported function for
// function: a gold guitar pick with the ELV1S logo and Elvis mid-jump; a chrome drawer slides out
// from behind it (equalizer, "video" screen or playlist), and a volume drawer at the bottom.

import { useEffect, useRef, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Clipped } from "@/components/wmp/clip"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useMover } from "@/components/wmp/motion"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const ID = assets.id

const BODY_X = 208

/**
 * network.bandWidth, simulated as a 128 kbps stream (bits per second); 0 with nothing open.
 * OnTimerTick() cuts "128" to "1" (see below).
 */
const STREAM_BPS = 128000

type Panes = { pl: boolean; eq: boolean; vid: boolean }

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the vinyl record toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()

  // elvis.js globals.
  const script = useRef({
    vidIsRunning: false,
    playlistIsVisible: false,
    eqIsVisible: false,
    vidIsVisible: false,
    eqStatus: false,
    plStatus: false,
    vidStatus: false,
    efStatus: false,
  })

  const [tray, moveTray, trayNow] = useMover(238, 60)
  const [volumeTray, moveVolumeTray, volumeTrayNow] = useMover(238, 310)
  // Elvis_pl / Elvis_eq / Elvis_vid visibility. Elvis_vid has no visible="false" and Init()
  // dies before EndVideo() can hide it, so it starts visible.
  const [panes, setPanes] = useState<Panes>({ pl: false, eq: false, vid: true })
  const [elvisFx, setElvisFx] = useState(false)
  const [bandwidth, setBandwidth] = useState("")
  const [progress, setProgress] = useState<{ value: number; time: string }>({ value: 0, time: "" })

  // --- elvis.js, statement for statement -----------------------------------------------------

  function Init() {
    loadPrefs()
    // UpdateMetaData(): undefined (the function is UpdateMetadata), so Init() throws here and
    // the rest (column modes, volume_slider, StartVideo/EndVideo, OnPlayStateChange) never ran.
  }

  function savePrefs() {
    const s = script.current
    savePref(ID, "eqStatus", String(s.eqStatus))
    savePref(ID, "plStatus", String(s.plStatus))
    savePref(ID, "vidStatus", String(s.vidStatus))
    savePref(ID, "efStatus", String(s.efStatus))
    // mediacenter.effectType/effectPreset: the kit's visualization preset is global already.
  }

  function loadPrefs() {
    const s = script.current
    const read = (key: string) => {
      const v = loadPref(ID, key, "--")
      return v !== "--" ? v.toLowerCase() === "true" : false
    }
    s.eqStatus = read("eqStatus")
    s.plStatus = read("plStatus")
    s.vidStatus = read("vidStatus")
    s.efStatus = read("efStatus")
    if (s.eqStatus) show("eq")
    if (s.plStatus) show("playlist")
    if (s.vidStatus) show("vid")
    if (s.efStatus) setElvisFx(true)
  }

  // OnPlayStateChange() / OnOpenStateChange() call Play() (player.controls.play()) whenever the
  // play state becomes Undefined or Playing and whenever media opens: opening media always plays.
  // Every track change here already plays, so they have nothing left to do (and the source flags
  // they refresh through UpdateMetadata() are refreshed by the timer too).

  /** updateProgress(): CONTROLS currentPosition_onchange. */
  function updateProgress() {
    const tmp = player.position
    let mins = Math.floor(tmp / 60)
    let secs = Math.round(tmp - mins * 60)
    let pad = ""
    if (secs === 60) {
      mins += 1
      secs = 0
    }
    if (secs < 10) pad = "0"
    setProgress({ value: player.position, time: mins + ":" + pad + secs })
  }

  function OnTimerTick() {
    const bw = String((player.mediaOpen ? STREAM_BPS : 0) / 1000)
    const intDecimal = bw.indexOf(".")
    // A whole number has no ".", so this keeps only its first digit.
    setBandwidth(bw.substring(0, intDecimal + 2))
  }

  function openElvisTray() {
    moveTray(3, 60, 300, onEndPLMove)
  }

  function closeElvisTray() {
    const s = script.current
    if (trayNow().x < 238) {
      s.vidIsVisible = false
      s.eqIsVisible = false
      s.playlistIsVisible = false
      moveTray(238, 60, 300, onEndPLMove)
      s.plStatus = false
      s.eqStatus = false
      s.vidStatus = false
      savePrefs()
    }
  }

  function hideTrayItems() {
    setPanes({ pl: false, eq: false, vid: false })
  }

  function onEndPLMove() {
    const s = script.current
    setPanes({ pl: s.playlistIsVisible, eq: s.eqIsVisible, vid: s.vidIsVisible })
  }

  function show(panItem: "playlist" | "vid" | "eq") {
    const s = script.current
    switch (panItem) {
      case "playlist":
        // if playlist is visible and the tray is out
        if (s.playlistIsVisible) {
          hideTrayItems()
          closeElvisTray()
        } else if (trayNow().x >= 238) {
          // if tray is closed open and display playlist (it appears when the move ends)
          s.eqIsVisible = false
          s.vidIsVisible = false
          s.playlistIsVisible = true
          openElvisTray()
          s.plStatus = true
          s.eqStatus = false
          s.vidStatus = false
        } else {
          // if tray is open switch to playlist
          s.eqIsVisible = false
          s.vidIsVisible = false
          s.playlistIsVisible = true
          onEndPLMove()
          s.plStatus = true
          s.eqStatus = false
          s.vidStatus = false
        }
        break
      case "vid":
        if (s.vidIsVisible) {
          closeElvisTray()
        } else {
          if (trayNow().x >= 238) openElvisTray()
          s.vidIsVisible = true
          s.playlistIsVisible = false
          s.eqIsVisible = false
          onEndPLMove()
          s.eqStatus = false
          s.plStatus = false
          s.vidStatus = true
        }
        break
      case "eq":
        if (s.eqIsVisible) {
          closeElvisTray()
        } else {
          if (trayNow().x >= 238) openElvisTray()
          s.vidIsVisible = false
          s.playlistIsVisible = false
          s.eqIsVisible = true
          onEndPLMove()
          s.eqStatus = true
          s.plStatus = false
          s.vidStatus = false
        }
        break
    }
    // Port: the statuses are saved as they change (WMP saved them when the skin closed).
    savePrefs()
  }

  function slideVolumeTray() {
    if (volumeTrayNow().x < 238) moveVolumeTray(238, 310, 300)
    else moveVolumeTray(121, 310, 300)
  }

  function fx() {
    const s = script.current
    if (elvisFx) {
      setElvisFx(false)
      s.efStatus = false
    } else {
      setElvisFx(true)
      s.efStatus = true
    }
    savePrefs()
  }

  // --- wiring --------------------------------------------------------------------------------

  // onLoad="Init()", once per view load.
  const loaded = useRef(false)
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    Init()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useViewTimer(333, OnTimerTick)

  // <CONTROLS currentPosition_onchange="updateProgress()">: nothing shows until the position
  // first changes.
  const [startPosition] = useState(player.position)
  const positionChanged = useRef(false)
  useEffect(() => {
    if (!positionChanged.current && player.position === startPosition) return
    positionChanged.current = true
    updateProgress()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.position])

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0
  // checkLocality(): Deezer preview streams are neither a cd: URL nor a Windows path, so NET is lit.
  const flag = (on: boolean) => (on ? "#000000" : "#FFFFFF")
  const bufferingProgress = player.playState === "buffering" ? 0 : player.mediaOpen ? 100 : 0
  const small = (x: number, y: number, w: number | undefined, value: string, color = "#FFFFFF", align?: "left" | "right" | "center", tooltip?: string) => (
    <SkinText x={x} y={y} w={w} value={value} font="Verdana" sizePt={7} color={color} align={align} tooltip={tooltip} />
  )

  return (
    <div style={{ position: "relative", width: 543, height: 396 }}>
      {/* ElvisVolumeTray (z 1) */}
      <Layer x={volumeTray.x} y={volumeTray.y} z={1} w={147} h={34} moveMs={volumeTray.ms}>
        <Clipped interactive img={I["elvis_volumetab.jpg"]} clip={I["elvis_volume_mask.gif"]} />
        <ButtonGroup
          hover={I["elvis_volumetab_mo.jpg"]}
          down={I["elvis_volumetab_mo.jpg"]}
          map={M["elvis_volume_map.gif"]}
          elements={[{ color: "ff0404", tooltip: "Open/Close Volume Drawer", onClick: slideVolumeTray }]}
        />
        <WmpSlider
          x={28}
          y={12}
          w={100}
          h={15}
          borderSize={5}
          thumb={I["elvis_volume_slider.gif"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          tooltip="Volume Control"
        />
      </Layer>

      {/* ElvisTray (z 1) */}
      <Layer x={tray.x} y={tray.y} z={1} w={274} h={252} moveMs={tray.ms}>
        <Clipped interactive img={I["elvis_tray.jpg"]} clip={I["elvis_tray_mask.gif"]} />

        <Layer x={60} y={50} z={2} w={150} h={200} visible={panes.eq}>
          {/* An enabled image BUTTON with no action: it takes the clicks between the sliders. */}
          <div style={{ position: "absolute", left: 4, top: 0, pointerEvents: "auto" }} onPointerDown={(e) => e.stopPropagation()}>
            <Layer img={I["elvis_eqslots.gif"]} passThrough />
            <div style={{ position: "absolute", left: 0, top: 0, width: 143, height: 75 }} />
          </div>
          {eq.gains.slice(0, 8).map((g, i) => (
            <WmpSlider
              key={i}
              x={i * 20}
              y={0}
              w={10}
              h={75}
              direction="vertical"
              borderSize={5}
              thumb={I["elvis_eqknob.gif"]}
              min={-14}
              max={14}
              value={g}
              onChange={(v) => eq.setGain(i, v)}
              tooltip="Graphic Equalizer Control"
              style={{ overflow: "hidden" }}
            />
          ))}
          <ImageButton
            x={40}
            y={90}
            img={I["reset_bttn.gif"]}
            hover={I["reset_bttn_mo.gif"]}
            tooltip="Reset EQ"
            // ElvisEQS.Reset(); balance.Reset(): there is no `balance`, so only the EQ resets.
            onClick={eq.reset}
          />
        </Layer>

        <Layer x={40} y={33} z={2} img={I["video_screen.jpg"]} visible={panes.vid} />

        {panes.pl && (
          <div style={{ position: "absolute", left: 40, top: 38, zIndex: 2 }}>
            <MiniPlaylist
              w={170}
              h={120}
              duration={false}
              look={{
                background: "#C2971B",
                color: "#000000",
                playingColor: "#00FF00",
                playingBackground: "#663366",
                selectedColor: "#FFFFFF",
                selectedBackground: "#663366aa",
                border: "#000000",
                font: "Tahoma",
                sizePt: 8,
              }}
            />
          </div>
        )}

        {/* btnTrayClose: a fully transparent bitmap over the ✕ printed on the drawer. */}
        <ImageButton
          x={15}
          y={84}
          z={3}
          img={I["transparent.bmp"]}
          hover={I["tray_closebttn.gif"]}
          tooltip="Close"
          onClick={() => {
            hideTrayItems()
            closeElvisTray()
          }}
        />
      </Layer>

      {/* ElvisBody (z 2) */}
      <Layer x={BODY_X} z={2} w={335} h={396}>
        <Clipped interactive img={I["elvis_body.jpg"]} clip={I["elvis_body_mask.gif"]} />
        {/* Port addition: the vinyl record (viz_mask.gif: the record minus Elvis's legs and the
            label) toggles the album window, under the transport's hot spots. While the record
            visualization shows, it keeps its own click. */}
        {!elvisFx && (
          <div
            role="button"
            tabIndex={0}
            className="wmp-focus"
            title={album ? "Hide Album Info" : "Show Album Info"}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={onToggleAlbum}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                onToggleAlbum()
              }
            }}
            style={{
              position: "absolute",
              left: 256 - BODY_X,
              top: 267,
              width: 228,
              height: 127,
              clipPath: `path('${I["viz_mask.gif"].region}')`,
              cursor: "pointer",
              pointerEvents: "auto",
            }}
          />
        )}
        <ButtonGroup
          hover={I["elvis_body_down.jpg"]}
          down={I["elvis_body_down.jpg"]}
          map={M["elvis_body_map.gif"]}
          elements={[
            { color: "ccffcc", tooltip: "Display Graphic  Equalizer", onClick: () => show("eq") },
            { color: "99ff99", tooltip: "Show Playlist", onClick: () => show("playlist") },
            // Open File: the library is the drawer's playlist.
            { color: "66ff66", tooltip: "Open File", onClick: () => script.current.playlistIsVisible || show("playlist") },
            { color: "336633", tooltip: "Show Video", onClick: () => show("vid") },
            { color: "33ff33", tooltip: "Minimize To Task Bar", onClick: windowManager.minimize },
            {
              color: "00ff00",
              tooltip: "Return To Media Center",
              onClick: () => {
                savePrefs()
                windowManager.openSkinChooser()
              },
            },
            {
              color: "99cc99",
              tooltip: "Exit Windows Media Player",
              onClick: () => {
                savePrefs()
                windowManager.close()
              },
            },
            { color: "00cc00", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "33cc33", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "669966", tooltip: "Pause", onClick: player.pause, enabled: playing },
            { color: "339933", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "009900", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            // #66CC66, the record label, has a map region and lit art but no buttonelement.
          ]}
        />

        <WmpSlider
          x={52}
          y={92}
          w={130}
          h={12}
          borderSize={7}
          thumb={I["progress_slider.gif"]}
          max={player.duration}
          value={progress.value}
          onCommit={(v) => player.seek(v)}
          enabled={seekable}
          step={10}
          tooltip="Media Position"
        />

        {small(57, 105, 30, "NET", flag(true), "left", "Media is streaming from the Internet")}
        {small(90, 105, 50, "LOCAL", flag(false), "left", "Media is playing off local drive")}
        {small(140, 105, 25, "CD", flag(false), "left", "An Audio CD is playing.")}
        {small(66, 75, 25, String(bufferingProgress), undefined, "right", "Buffering Progress")}
        {small(91, 75, 25, "%", undefined, "left", "Buffering Progress")}
        {small(102, 75, 10, "@", undefined, "left", "Network Bandwidth")}
        {small(112, 75, 30, bandwidth, undefined, "right", "Network Bandwidth")}
        {small(142, 75, 25, "kbps", undefined, "left", "Network Bandwidth")}
        <SkinText x={170} y={75} w={30} value={progress.time} font="Tahoma" sizePt={8} color="#FFFFFF" align="center" passThrough />
      </Layer>

      {/* Elvis_fx (z 2, above the body): the visualization in the record. Hidden, and its only
          switch is inside it (see the spec); the efStatus preference is the only way in. */}
      {elvisFx && (
        <Layer x={256} y={267} z={3} w={228} h={127}>
          <div
            title={`${vis.current.effect}: ${vis.current.preset}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={vis.next}
            style={{
              position: "absolute",
              inset: 0,
              clipPath: `path('${I["viz_mask.gif"].region}')`,
              pointerEvents: "auto",
              cursor: "pointer",
            }}
          >
            <Visualizer w={228} h={127} preset={vis.index} playing={playing} />
          </div>
          <ImageButton x={100} y={53} img={I["viz_btn.gif"]} hover={I["viz_btn_mo.gif"]} tooltip="Show Visualization" onClick={fx} />
        </Layer>
      )}
    </div>
  )
}
