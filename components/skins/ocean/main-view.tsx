"use client"

// Ocean's one view (ocean.wms oceanview) with ocean.js ported function for function: a riveted
// steel porthole player (PlayerCentral) with three drawers behind it.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useMover } from "@/components/wmp/motion"
import { WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { EqDrawer, PlaylistDrawer, VisDrawer, type Stats } from "./drawers"
import { STEEL_SLIDER } from "./extras"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const GREEN = "#00FF00"

// ocean.js globals (the unused vidOpenedVis / visEffects* / plClosedPos / plOpenedPos /
// plOpenedVis leftovers are left out).
const vPlistClosedPos = 220
const vPlistOpenedPos = 1
const earSpeed = 500
const vidSpeed = 500

/** The Deezer previews' MP3 rate (player.network.bandwidth, bits per second). */
const STREAM_BANDWIDTH = 128000
const WINDOWS_MEDIA = "https://web.archive.org/web/2000/http://www.windowsmedia.com"

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the title toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const script = useRef({ eqIsOpen: false, vidIsOpen: false, plIsOpen: false })

  const [plPos, movePl] = useMover(vPlistClosedPos, 13)
  const [eqPos, moveEq] = useMover(289, 13)
  const [vidPos, moveVid] = useMover(295, 137)
  const [plVisible, setPlVisible] = useState(false) // pl.visible="false"
  const [eqTips, setEqTips] = useState(false) // eqN.tooltip=""
  const [effects, setEffects] = useState(false) // visEffects.visible="false"
  const [stats, setStats] = useState<Stats>("time")
  const [shuffleTip, setShuffleTip] = useState("Shuffle")
  const [bandwidth, setBandwidth] = useState("") // metadataBandWidth2 value=""
  const [artist, setArtist] = useState(" ") // txtArtist value=" "
  const [band9, setBand9] = useState<{ value: number; bound: number } | null>(null)

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // --- ocean.js, statement for statement -----------------------------------------------------

  // OnTimerTick() (every 333 ms): bandwidth / 1000, cut one digit after the decimal point. A
  // whole number has no point, indexOf gives -1 and substring(0, 1) keeps the first digit, so a
  // 128 kbps stream reads "1".
  const OnTimerTick = () => {
    const rate = playing || player.playState === "paused" ? STREAM_BANDWIDTH : 0
    const bw = (rate / 1000).toString()
    const intDecimal = bw.indexOf(".")
    setBandwidth(bw.substring(0, intDecimal + 2))
  }

  // Init(): setColumnResizeMode (n/a), txtArtist = getItemInfo('artist'), then
  // OnPlayStateChange() if media is open.
  const Init = () => {
    setArtist(player.current?.artist.name ?? "")
    if (player.mediaOpen) OnPlayStateChange()
  }

  const OnOpenStateChange = () => {
    if (player.mediaOpen) Init()
  }

  // OnPlayStateChange(): stopped -> endVideo(); playing a video -> bePokey(); startVideo().
  // Music plays as audio (ImageSourceWidth 0), so only the stop branch runs.
  function OnPlayStateChange() {
    setArtist(player.current?.artist.name ?? "")
    switch (player.playState) {
      case "stopped":
        endVideo()
        break
    }
  }

  function togglePlView() {
    const s = script.current
    if (s.plIsOpen) {
      setPlVisible(false)
      movePl(vPlistClosedPos, plPos.y, earSpeed, plOnEndMove)
    } else {
      movePl(vPlistOpenedPos, plPos.y, earSpeed, plOnEndMove)
    }
    s.plIsOpen = !s.plIsOpen
  }

  function plOnEndMove() {
    setPlVisible(script.current.plIsOpen)
  }

  // toggleEqView(): the band tooltips only exist while the drawer is open ("otherwise they popup
  // when the EQ is closed... bug?").
  function toggleEqView() {
    const s = script.current
    if (s.eqIsOpen) {
      moveEq(289, eqPos.y, earSpeed)
      setEqTips(false)
    } else {
      moveEq(506, eqPos.y, earSpeed)
      setEqTips(true)
    }
    s.eqIsOpen = !s.eqIsOpen
  }

  function toggleVidView() {
    const s = script.current
    if (s.vidIsOpen) {
      setEffects(false) // visEffects.visible = false; vid.visible = false
      moveVid(vidPos.x, 137, vidSpeed, vidOnEndMove)
    } else {
      moveVid(vidPos.x, 285, vidSpeed, vidOnEndMove)
    }
    s.vidIsOpen = !s.vidIsOpen
  }

  // onEndMove="vidOnEndMove();visOnEndMove;": the second name is undefined and throws after the
  // real handler has run.
  function vidOnEndMove() {
    // ImageSourceWidth > 0 would show the video instead.
    if (script.current.vidIsOpen) setEffects(true)
  }

  // endVideo(): Stop shuts the video drawer, then calls player.controls.stop() again, a no-op in
  // WMP when already stopped. (Here a second stop() re-seeks the audio and can bounce
  // the play state, so it only runs if the player isn't stopped yet.)
  function endVideo() {
    if (script.current.vidIsOpen) toggleVidView()
    if (player.playState !== "stopped") player.stop()
  }

  // ChangeMode(): flips the tooltip, then `player.settings.mode=shuffle;` throws (`shuffle` is
  // undefined), so the play order never changes.
  const ChangeMode = () => setShuffleTip((t) => (t === "Shuffle" ? "Normal" : "Shuffle"))

  // Rotate(direction): Time -> Bandwidth -> Buffering Progress going down, the reverse going up.
  const Rotate = (direction: "up" | "down") => {
    if (direction === "down") {
      if (stats === "time") setStats("bandwidth")
      else if (stats === "bandwidth") setStats("rate")
      else setStats("time")
    } else {
      if (stats === "time") setStats("rate")
      else if (stats === "bandwidth") setStats("time")
      else setStats("bandwidth")
    }
  }

  // --- view and player events ----------------------------------------------------------------

  useViewTimer(333, OnTimerTick)

  const handlers = useRef({ Init, OnOpenStateChange, OnPlayStateChange })
  useEffect(() => {
    handlers.current = { Init, OnOpenStateChange, OnPlayStateChange }
  })
  // onLoad="Init();"
  useEffect(() => {
    handlers.current.Init()
  }, [])
  // OpenState_onchange / PlayState_onchange (the first run is the onload above).
  const songId = player.current?.song.id
  const seen = useRef({ songId, playState: player.playState })
  useEffect(() => {
    const was = seen.current
    seen.current = { songId, playState: player.playState }
    if (was.songId !== songId) handlers.current.OnOpenStateChange()
    if (was.playState !== player.playState) handlers.current.OnPlayStateChange()
  }, [songId, player.playState])

  // --- elements ------------------------------------------------------------------------------

  const bufferingProgress = playing || player.playState === "paused" ? 100 : 0

  return (
    <div style={{ position: "relative", width: 790, height: 439 }}>
      <PlaylistDrawer
        pos={plPos}
        list={plVisible}
        shuffleTip={shuffleTip}
        onShuffle={ChangeMode}
        onRotate={Rotate}
        stats={stats}
        bandwidth={bandwidth}
        bufferingProgress={bufferingProgress}
      />
      <EqDrawer pos={eqPos} tooltips={eqTips} band9={band9} setBand9={setBand9} />
      <VisDrawer pos={vidPos} effects={effects} />

      {/* PlayerCentral: the porthole. Children in document order (every z-index="…" is ignored). */}
      <Layer x={235} z={4} img={I["background_center.bmp"]} shaped>
        <ButtonGroup
          x={90}
          y={25}
          img={I["exit_up.bmp"]}
          down={I["exit_down.bmp"]}
          map={M["exit_map.bmp"]}
          elements={[{ color: "00ff00", tooltip: "Exit", onClick: windowManager.close }]}
        />
        <ButtonGroup
          x={75}
          y={25}
          img={I["minimize_up.bmp"]}
          down={I["minimize_down.bmp"]}
          map={M["minimize_map.bmp"]}
          elements={[{ color: "00ff00", tooltip: "Minimize", onClick: windowManager.minimize }]}
        />
        {/* The drawer tooltips say "Open" even while their drawer is open. */}
        <ButtonGroup
          x={70}
          y={158}
          img={I["drawerbuttons_up.bmp"]}
          down={I["drawerbuttons_down.bmp"]}
          map={M["drawerbuttons_map.bmp"]}
          elements={[
            { color: "00ff00", tooltip: "Open Play List Drawer", onClick: togglePlView },
            { color: "00cc00", tooltip: "Open Equalizer Drawer", onClick: toggleEqView },
            { color: "009900", tooltip: "Open Video Drawer", onClick: toggleVidView },
          ]}
        />
        {/* value_onchange="player.settings.volume=value;player.settings.mute=false;" */}
        <WmpSlider
          {...STEEL_SLIDER}
          x={59}
          y={205}
          background={I["vol_background.bmp"]}
          thumb={I["vol_thumb_up.bmp"]}
          thumbDown={I["vol_thumb_down.bmp"]}
          borderSize={15}
          min={0}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          step={5}
          tooltip="Volume"
        />
        {/* Plain buttonelements: always enabled. */}
        <ButtonGroup
          x={67}
          y={231}
          img={I["playcontrols_up.bmp"]}
          hover={I["playcontrols_hover.bmp"]}
          down={I["playcontrols_down.bmp"]}
          map={M["playcontrols_map.bmp"]}
          elements={[
            { color: "00ff00", tooltip: "Play", onClick: player.play },
            { color: "00cc00", tooltip: "Stop", onClick: player.stop },
            { color: "009900", tooltip: "Pause", onClick: player.pause },
            { color: "006600", tooltip: "Previous", onClick: player.previous },
            { color: "003300", tooltip: "Next", onClick: player.next },
          ]}
        />
        <ImageButton
          x={7}
          y={200}
          z={2}
          img={I["b_wmp.bmp"]}
          tooltip="Go to Media player Website"
          onClick={() => openExternal(WINDOWS_MEDIA)}
        />
        <ButtonGroup
          x={225}
          y={25}
          img={I["togglebutton_up.bmp"]}
          down={I["togglebutton_down.bmp"]}
          map={M["togglebutton_map.bmp"]}
          elements={[{ color: "00ff00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser }]}
        />

        {/* "title and artist name around player controls": either side of the ▼ button. */}
        <WmpText
          x={16}
          y={267}
          w={131}
          h={13}
          value={player.current?.song.title ?? ""}
          sizePt={8}
          color={GREEN}
          align="right"
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          cursor="pointer"
          onClick={onToggleAlbum}
        />
        <WmpText x={173} y={267} w={131} value={artist} sizePt={8} color={GREEN} />
        <WmpText x={234} y={195} w={45} value={stopAvailable ? formatTime(player.position) : ""} sizePt={8} color={GREEN} />
      </Layer>
    </div>
  )
}
