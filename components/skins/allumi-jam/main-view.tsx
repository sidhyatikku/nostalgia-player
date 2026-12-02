"use client"

// The Allumi-Jam view (allumi-jam.wms, background.bmp 1200x600) with allumiscript.js: a brushed-
// aluminium bar with a rod at each end; the equalizer drawer slides out of its right end and the
// playlist, video and visualization panels hang underneath.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { wmpGif } from "@/components/wmp/gif-timing"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useMover } from "@/components/wmp/motion"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

/** The view's opaque part starts here: the port's window is the closed bar, rod to rod. */
export const BAR = { x: 32, y: 19, w: 786, h: 139 }

/** The Melvin Henry Center in 2011, from the Internet Archive. */
const MELVIN_HENRY = "https://web.archive.org/web/2011/http://www.melvinhenry.org/"

// The animations at WMP's frame timing (authored delays in centiseconds).
const ALLUMI_TEXT = wmpGif(I["allumitext.gif"], Array<number>(27).fill(13))
const LIGHTS = wmpGif(I["mylights.gif"], Array<number>(40).fill(6))

const EQ_TIPS = ["31", "62", "125", "250", "500", "1K", "2K", "4K", "8K", "16K"]

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the title line toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()

  // allumiscript.js globals.
  const script = useRef({ g_isOpen: false })
  const [drawer, moveDrawerTo] = useMover(467, 19)
  const [panels, setPanels] = useState({ sPl: false, shiddenvideo: false, XV: false })
  // Sticky buttons whose `down` isn't bound to the player: they only follow their own clicks.
  const [muteDown, setMuteDown] = useState(false)
  // down="player.settings.getMode('loop');" lacks `jscript:`, so it starts released.
  const [loopDown, setLoopDown] = useState(false)
  const [drawerDown, setDrawerDown] = useState(false)
  const [metadata, setMetadata] = useState("")
  const metadataRef = useRef("")

  // --- allumiscript.js -----------------------------------------------------------------------

  function moveDrawer() {
    const s = script.current
    if (s.g_isOpen) {
      moveDrawerTo(467, 19, 500)
      // hiddenvideo.visible = true
      s.g_isOpen = false
    } else {
      moveDrawerTo(730, 19, 500)
      s.g_isOpen = true
    }
  }

  // OnLoad(): the second definition wins and throws at UpdateMetadata() (the function is
  // updateMetadata), so it does nothing; the title line stays empty until the status changes.

  function updateMetadata(type?: "status" | "playlist") {
    const author = player.current?.artist.name ?? ""
    let value = metadataRef.current
    if (type === "status") {
      if (!player.mediaOpen) return
      let metaAuthor = author
      if (metaAuthor !== "") metaAuthor += " - "
      value = player.status
      if (value !== "") value += " - "
      value += metaAuthor
    } else if (type === "playlist") {
      if (!player.playlist?.album.songs.length) return
      let metaAuthor = author
      if (metaAuthor !== "") metaAuthor += " - "
      if (!player.mediaOpen) value = metaAuthor
    } else {
      metadataRef.current = player.status
      setMetadata(player.status)
      return
    }
    value += player.current?.song.title ?? ""
    metadataRef.current = value
    setMetadata(value)
  }

  // currentPlaylist_onChange="updateMetadata('playlist')": with media open it appends the name
  // again, until the next status change rewrites the line.
  const playlistKey = player.playlist ? `${player.playlist.artist.name}/${player.playlist.album.name}` : ""
  const lastPlaylist = useRef(playlistKey)
  useEffect(() => {
    if (playlistKey === lastPlaylist.current) return
    lastPlaylist.current = playlistKey
    updateMetadata("playlist")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playlistKey])

  // status_onChange="updateMetadata('status')"
  const lastStatus = useRef(player.status)
  useEffect(() => {
    if (player.status === lastStatus.current) return
    lastStatus.current = player.status
    updateMetadata("status")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player.status])

  // --- elements ------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekable = player.mediaOpen && player.duration > 0
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")
  const togglePanel = (p: keyof typeof panels) => setPanels((s) => ({ ...s, [p]: !s[p] }))

  return (
    <div style={{ position: "absolute", left: -BAR.x, top: -BAR.y, width: 1200, height: 600, pointerEvents: "none" }}>
      {/* drawer (z -1): the equalizer, behind the bar's right end */}
      <Layer x={drawer.x} y={drawer.y} z={1} img={I["equal_back.bmp"]} moveMs={drawer.ms} shaped>
        <ButtonGroup
          hover={I["equal_hover.bmp"]}
          down={I["equal_down.bmp"]}
          map={M["equal_map.bmp"]}
          elements={[
            {
              color: "8e8e65",
              down: drawerDown,
              tooltip: drawerDown ? "Close equalizer" : "Open equalizer",
              onClick: () => {
                setDrawerDown((d) => !d)
                moveDrawer()
              },
            },
          ]}
        />
        {eq.gains.map((g, i) => (
          <WmpSlider
            key={i}
            x={32 + i * 23}
            y={42}
            w={16}
            h={54}
            direction="vertical"
            borderSize={8}
            tiled={false}
            background={I["eqbar.bmp"]}
            thumb={I["eqbutup.bmp"]}
            thumbHover={I["eqbuthover.bmp"]}
            thumbDown={I["eqbutdown.bmp"]}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_TIPS[i]}
            step={2}
          />
        ))}
      </Layer>

      {/* XV (z 1): the visualization panel */}
      <Layer x={83} y={158} z={2} img={I["vis_back.bmp"]} visible={panels.XV} shaped>
        <div
          title={`${vis.current.effect}: ${vis.current.preset}`}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={vis.next}
          style={{ position: "absolute", left: 35, top: 14, cursor: "pointer", pointerEvents: "auto" }}
        >
          <Visualizer w={273} h={251} preset={vis.index} playing={playing} />
        </div>
      </Layer>

      {/* shiddenvideo (z 1): a black screen, as there is no video */}
      <Layer x={425} y={158} z={3} img={I["video_back.bmp"]} visible={panels.shiddenvideo} shaped>
        <div style={{ position: "absolute", left: 35, top: 14, width: 273, height: 251, background: "#000000", pointerEvents: "auto" }} />
      </Layer>

      {/* sPl (z 2): the playlist panel */}
      <Layer x={83} y={158} z={4} img={I["playlist_back.bmp"]} visible={panels.sPl} shaped>
        <div style={{ position: "absolute", left: 40, top: 15 }}>
          <MiniPlaylist
            w={262}
            h={109}
            look={{
              background: "#000000",
              color: "#89A4FF",
              playingColor: "#89E116",
              playingBackground: "#000000",
              selectedBackground: "rgba(137,164,255,0.2)",
              border: "#2684c6",
              font: "Tahoma",
              sizePt: 8,
            }}
          />
        </div>
      </Layer>

      {/* mainview (z 4) */}
      <Layer z={10} img={I["background.bmp"]} shaped>
        <Layer x={528} y={140} img={LIGHTS} />
        <Layer x={124} y={133} img={ALLUMI_TEXT} />
        <ImageButton
          x={101}
          y={105}
          img={I["m_info_no.png"]}
          hover={I["m_info_hov.png"]}
          down={I["m_info_do.png"]}
          tooltip="Visit The Melvin Henry Center"
          onClick={() => openExternal(MELVIN_HENRY)}
        />

        <ButtonGroup
          z={5}
          hover={I["hover.bmp"]}
          down={I["btns_down.bmp"]}
          map={M["map.bmp"]}
          elements={[
            { color: "0000ff", tooltip: "Play", onClick: player.play },
            { color: "8000ff", tooltip: "Stop play", onClick: player.stop },
            {
              color: "ffff00",
              down: muteDown,
              tooltip: muteDown ? "Restore sound" : "Mute",
              onClick: () => {
                setMuteDown((d) => !d)
                player.setMute(!player.mute)
              },
            },
            {
              color: "00ffff",
              down: loopDown,
              tooltip: loopDown ? "Turn repeat off" : "Turn repeat on",
              onClick: () => {
                setLoopDown(!loopDown)
                player.setRepeat(!loopDown)
              },
            },
            { color: "bd7cff", tooltip: "Power off", onClick: windowManager.close },
            { color: "8dff9a", tooltip: "Switch to full mode", onClick: windowManager.openSkinChooser },
            { color: "3c573f", tooltip: "Minimize", onClick: windowManager.minimize },
            {
              color: "4d2b2b",
              down: panels.sPl,
              tooltip: panels.sPl ? "Hide playlist" : "Show playlist",
              onClick: () => togglePanel("sPl"),
            },
            {
              color: "5a3030",
              down: panels.shiddenvideo,
              tooltip: panels.shiddenvideo ? "Hide video" : "Show video",
              onClick: () => togglePanel("shiddenvideo"),
            },
            { color: "8e5b8d", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "6d3e6c", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            {
              color: "ac69ab",
              down: panels.XV,
              tooltip: panels.XV ? "Hide visualization" : "Show visualization",
              onClick: () => togglePanel("XV"),
            },
            // OpenMedia(): the library is the playlist panel.
            { color: "03d6d9", tooltip: "Go get media file", onClick: () => setPanels((s) => ({ ...s, sPl: true })) },
          ]}
        />
        <ButtonGroup
          x={513}
          y={70}
          z={5}
          img={I["pause_up.bmp"]}
          hover={I["pause_hover.bmp"]}
          down={I["pause_down.bmp"]}
          map={M["pause_map.bmp"]}
          visible={playing}
          elements={[{ color: "ff0000", tooltip: "Pause", onClick: player.pause }]}
        />

        {/* volumeSlider: unmutes as it moves (the mute button stays as it was). */}
        <WmpSlider
          x={469}
          y={69}
          z={5}
          w={22}
          h={44}
          direction="vertical"
          borderSize={8}
          tiled={false}
          background={I["volbar1.bmp"]}
          thumb={I["volknob1.bmp"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          tooltip="Volume"
        />
        {/* Seek: the thumb is the 1x8 background tile, so only the fill shows. */}
        <WmpSlider
          x={503}
          y={128}
          w={124}
          h={8}
          background={I["seek.bmp"]}
          foreground={I["seek_fill.bmp"]}
          thumb={I["seek.bmp"]}
          max={player.duration}
          value={player.position}
          onCommit={(v) => player.seek(v)}
          enabled={seekable}
          step={10}
          tooltip="Seek"
        />

        <SkinText
          x={205}
          y={131}
          w={245}
          h={13}
          value={metadata}
          font="Tahoma"
          sizePt={8}
          color="#7DAAD0"
          scrolling
          scrollDelay={30}
          scrollAmount={1}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={onToggleAlbum}
        />
        <SkinText x={402} y={100} w={47} value={stopAvailable ? formatTime(player.position) : ""} sizePt={11} color="#000000" passThrough />
        <SkinText x={128} y={80} w={320} h={20} value={player.status} sizePt={10} color="#000000" passThrough />
        <SkinText x={143} y={100} w={47} value={player.mediaOpen ? durationString : ""} sizePt={11} color="#000000" passThrough />
      </Layer>
    </div>
  )
}
