"use client"

// Utomjording main window (utomjording.wms <view>, 450x350): the chrome skull with a see-through
// eye socket, the transport along its brow, the volume dial, the side keys and the screen
// (screens.tsx), driven by Utomjording.js (script.ts).

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { setVisPreset, VIS_PRESETS } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { Screen } from "./screens"
import {
  draft,
  initialScript,
  launchURL,
  OnOpenStateChange,
  OnPlayStateChange,
  plPane,
  run,
  SetVisibility,
  ToggleEq,
  ToggleInfo,
  TogglePlaylist,
  ToggleVis,
  type Script,
} from "./script"

const I = assets.images
const M = assets.maps
const P = assets.positions

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the title toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const playing = player.playState === "playing"
  const paused = player.playState === "paused"
  // controls.isAvailable(...)
  const stopAvailable = playing || paused || player.playState === "buffering"
  const playAvailable = !!player.playlist && !playing
  const canSkip = !!player.playlist
  const author = player.current?.artist.name ?? ""

  const [s, setS] = useState(() => initialScript(stopAvailable, player.mediaOpen, playing, paused))
  /** A handler: runs on a copy of the state, keeps what it wrote even when it throws. */
  const act = (handler: (d: Script) => void) =>
    setS((prev) => {
      const d = draft(prev)
      run(() => handler(d))
      return d
    })

  // <player PlayState_onchange OpenState_onchange> (wms:17-21). The wmpenabled: binding on
  // visEffects re-applies first on any state change, then the handler.
  const [seen, setSeen] = useState({ playState: player.playState, mediaOpen: player.mediaOpen })
  if (seen.playState !== player.playState || seen.mediaOpen !== player.mediaOpen) {
    const playChanged = seen.playState !== player.playState
    const openChanged = seen.mediaOpen !== player.mediaOpen
    const mediaOpen = player.mediaOpen
    setSeen({ playState: player.playState, mediaOpen })
    setS((prev) => {
      const d = draft(prev)
      d.visEffects = stopAvailable
      if (openChanged) run(() => OnOpenStateChange(d, mediaOpen, author))
      if (playChanged) run(() => OnPlayStateChange(d, playing, paused))
      return d
    })
  }

  // visEffects: currentEffectType="ambience" (not in the kit: its first preset), its own preset,
  // never read from mediacenter. OnClose() (js:41-45) hands it to the player for full mode.
  const [visPreset, setVisPresetHere] = useState(0)
  const lastPreset = useRef(visPreset)
  useEffect(() => {
    lastPreset.current = visPreset
  }, [visPreset])
  useEffect(() => {
    const preset = lastPreset
    return () => setVisPreset(preset.current)
  }, [])

  const title = player.mediaOpen ? (player.current?.song.title ?? "") : ""

  return (
    <div style={{ position: "relative", width: 450, height: 350 }}>
      {/* The screen (zIndex -1, wms:23): its five pages. */}
      <Screen
        s={s}
        playing={playing}
        visPreset={visPreset}
        onVisClick={() => setVisPresetHere((p) => (p + 1) % VIS_PRESETS.length)}
      />

      {/* Top part (wms:397-485) */}
      <Layer z={1} img={I["basetop.bmp"]} shaped>
        <ImageButton
          x={190}
          y={54}
          img={I["lion.bmp"]}
          hover={I["liondn.bmp"]}
          tooltip="Go to HL Design!"
          onClick={() => launchURL("http://www.hl-design.com")}
        />
        <ButtonGroup
          x={356}
          y={57}
          img={I["minfullclose.bmp"]}
          hover={I["minfullclosero.bmp"]}
          down={I["minfullclosedn.bmp"]}
          disabledImg={I["minfullclose.bmp"]}
          map={M["minfullclosemap.bmp"]}
          elements={[
            { color: "00ffff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00ff00", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
            { color: "ff0000", tooltip: "Close", onClick: windowManager.close },
          ]}
        />
        {/* FontType="Verdana" isn't a WMP attribute: Tahoma. */}
        <SkinText
          x={269}
          y={87}
          w={37}
          value={stopAvailable ? formatTime(player.position) : ""}
          sizePt={7}
          bold
          color="#000000"
          passThrough
        />
        <ButtonGroup
          x={57}
          y={46}
          z={1}
          img={I["playcontrol.bmp"]}
          hover={I["playcontrolro.bmp"]}
          down={I["playcontroldn.bmp"]}
          hoverDown={I["playcontroldn.bmp"]}
          disabledImg={I["playcontroldis.bmp"]}
          map={M["playcontrolmap.bmp"]}
          elements={[
            // player.URL = theme.openDialog('FILE_OPEN','FILES_ALL'): here the playlist page is
            // the music library, so the key opens it (through the same broken SetVisibility).
            { color: "ff0000", tooltip: "Open File", onClick: () => act((d) => SetVisibility(d, plPane)) },
            { color: "00ff00", tooltip: "Previous", onClick: player.previous, enabled: canSkip },
            { color: "0000ff", tooltip: "Play", onClick: player.play, enabled: playAvailable, tabStop: playAvailable },
            { color: "ffff00", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "00ffff", tooltip: "Next", onClick: player.next, enabled: canSkip },
          ]}
        />
        <ImageButton
          x={74}
          y={65}
          z={2}
          img={I["pause.bmp"]}
          hover={I["pausero.bmp"]}
          down={I["pausedn.bmp"]}
          disabledImg={I["pausedis.bmp"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
      </Layer>

      {/* Left part (wms:488-494) */}
      <Layer y={104} z={1} img={I["baseleft.bmp"]} shaped />

      {/* Bottom part (wms:498-515): the title, scrolling when wider than its 152 px. It also
          toggles the album window (an addition). */}
      <Layer x={127} y={252} z={1} img={I["basebottom.bmp"]} shaped>
        <SkinText
          x={36}
          y={6}
          w={152}
          h={11}
          value={title}
          sizePt={7}
          color="#383F41"
          scrolling
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={onToggleAlbum}
        />
      </Layer>

      {/* Right part (wms:519-573): the volume dial and the side keys. */}
      <Layer x={327} y={104} z={1} img={I["baseright.bmp"]} shaped>
        <CustomSlider
          x={11}
          y={151}
          img={I["volumeknob.bmp"]}
          pos={P["volumemap.bmp"]}
          max={100}
          value={player.volume}
          // value_onchange="player.settings.volume = value": no unmute.
          onChange={(v) => player.setVolume(v)}
          tooltip="volume control"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(Math.min(100, player.volume + 5))
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(Math.max(0, player.volume - 5))
          }}
        />
        <ButtonGroup
          x={5}
          y={70}
          img={I["sidebuttons.bmp"]}
          hover={I["sidebuttonsro.bmp"]}
          down={I["sidebuttonsdn.bmp"]}
          disabledImg={I["sidebuttonsdn.bmp"]}
          map={M["sidebuttonsmap.bmp"]}
          elements={[
            { color: "00ffff", tooltip: "View Vizualisation", onClick: () => act(ToggleVis) },
            { color: "00ff00", tooltip: "View Info Box", onClick: () => act(ToggleInfo) },
            { color: "ff0000", tooltip: "View Playlist", onClick: () => act(TogglePlaylist) },
            { color: "0000ff", tooltip: "View Graphic Equalizer", onClick: () => act(ToggleEq) },
          ]}
        />
      </Layer>
    </div>
  )
}
