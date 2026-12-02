"use client"

// World of Warcraft main window (warcraft.wms <view id="mainView">, 303x342): the Alliance
// shield. Its colour knob cross-fades the whole skin between bronze (_1) and gold (_2).

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useAlphaBlend } from "@/components/wmp/motion"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys } from "@/components/wmp/timers"
import { remoteCall } from "@/components/wmp/tsf"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { ID, themed, type Color } from "./theme"

const I = assets.images
const M = assets.maps
const P = assets.positions

export type SideView = "pl" | "eq" | "vis" | "info" | "album"

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

/** updateSeekToolTip(): "mm:ss", with "hh:" only past an hour. */
function seekString(value: number) {
  const h = Math.floor(value / 3600)
  const m = Math.floor((value - h * 3600) / 60)
  const s = Math.floor(value - m * 60 - h * 3600)
  return (h === 0 ? "" : `${pad(h)}:`) + `${pad(m)}:${pad(s)}`
}

export function MainView({
  windowManager,
  views,
}: {
  windowManager: SkinProps["windowManager"]
  views: Record<SideView, boolean>
}) {
  const player = usePlayer()

  // ---- Colour themes (js:685-890) ----------------------------------------------------------
  // var mainStatus = 1; var htcpStatus = 0;
  const machine = useRef({ mainStatus: 1, htcpStatus: 0 })
  // The button images the .wms declares are the bronze set; new_htcpMainButtons(n) swaps them.
  const [color, setColor] = useState<Color>(1)

  /** htcpCheck(), mainBack2's onEndAlphaBlend: a debounce, so clicks during a fade do nothing. */
  const htcpCheck = () => {
    const m = machine.current
    m.htcpStatus++
    if (m.htcpStatus === 2) m.htcpStatus = 0
  }
  // mainBack2: the gold body, alphaBlend="0" over the bronze one.
  const mainBack2 = useAlphaBlend(0, htcpCheck)

  /** htcpMain(): only acts while the htcpTimerStatus preference is "true". */
  const htcpMain = () => {
    const mainTimer = loadPref(ID, "htcpTimer", "--")
    if (loadPref(ID, "htcpTimerStatus", "--") !== "true") return
    const m = machine.current
    if (m.mainStatus === 1 && m.htcpStatus === 0) {
      mainBack2.alphaBlendTo(255, mainTimer)
      m.mainStatus++
      savePref(ID, "htcpID", "1")
      setColor(2) // gold body
    } else if (m.mainStatus === 2 && m.htcpStatus === 1) {
      mainBack2.alphaBlendTo(0, mainTimer)
      m.mainStatus = 1
      savePref(ID, "htcpID", "2")
      setColor(1) // bronze body
    }
  }

  /** colorPlayer(): the "Change Skin Color" knob. */
  const colorPlayer = () => {
    savePref(ID, "htcpTimerStatus", "true")
    htcpMain()
    savePref(ID, "htcpTimerStatus", "false")
  }

  // onLoadMain(), colour part (js:133-150), statement for statement. Startup quirk: htcpStartup()
  // re-applies the saved colour and onLoadMain() then calls htcpMain() again, which starts a
  // 700 ms fade to the alpha the body already has. Until that invisible fade ends, htcpCheck()
  // hasn't flipped htcpStatus, so a click on the knob in the first 0.7 s does nothing.
  useEffect(() => {
    const m = machine.current
    // htcpSetTimerStatus(), htcpSetTimer(), htcpSetID(): first-run defaults (bronze, 700 ms).
    if (loadPref(ID, "htcpTimerStatus", "--") === "--") savePref(ID, "htcpTimerStatus", "false")
    if (loadPref(ID, "htcpTimer", "--") === "--") savePref(ID, "htcpTimer", "700")
    if (loadPref(ID, "htcpID", "--") === "--") savePref(ID, "htcpID", "2")
    // htcpStartup()
    const mainColor = loadPref(ID, "htcpID", "--")
    if (mainColor === "1") {
      mainBack2.setAlpha(255)
      m.mainStatus = 1
      m.htcpStatus = 0
    } else if (mainColor === "2") {
      mainBack2.setAlpha(0)
      m.mainStatus = 2
      m.htcpStatus = 1
    }
    htcpMain()
    savePref(ID, "htcpTimerStatus", "true")
    // ...and onLoadMain() calls htcpMain() once more.
    htcpMain()
    // Runs once, like the view's onLoad.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Keys --------------------------------------------------------------------------------
  // onHotKeyPress() (js:626-655): Winamp keys. L called openMediaFile() without its 'file'
  // argument, so it never opened anything; it stays a no-op.
  useHotkeys(true, (e) => {
    switch (e.key.toLowerCase()) {
      case "z":
        player.previous()
        break
      case "x":
        player.play()
        break
      case "c":
        player.pause()
        break
      case "v":
        player.stop()
        break
      case "b":
        player.next()
        break
      case "l":
        break // openMediaFile(): no-op
    }
  })

  // ---- Display -----------------------------------------------------------------------------
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const count = player.playlist?.album.songs.length ?? 0
  const playlistName = player.playlist?.album.name ?? ""
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""

  // updateMetadata('status' | 'playlist') (js:366-434): "Waiting..." until media opens (or the
  // playlist form when a list is loaded), then "<status> - <author> - <name> / <playlist>".
  let metadata = "Waiting..."
  if (!player.mediaOpen) {
    if (count !== 0) metadata = (author !== "" ? `${author} - ` : "") + `${name} / ${playlistName}`
  } else if (count !== 0) {
    metadata = player.status + (author !== "" ? ` - ${author}` : "") + ` - ${name} / ${playlistName}`
  }
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")

  // updateVolToolTip(): the value while dragging, "Volume" again on mouse up.
  const [volTip, setVolTip] = useState("Volume")
  // updateToolTip(prefId, button, tip): Show/Hide by the window's open state.
  const tip = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  return (
    <div style={{ position: "relative", width: 303, height: 342 }}>
      <Layer z={1} img={I["main_back_1.png"]} shaped />
      <Layer z={2} img={I["main_back_2.png"]} opacity={mainBack2.opacity} fadeMs={mainBack2.fadeMs} passThrough />

      {/* mainBackGroup1 */}
      <Layer z={10} w={303} h={342}>
        {/* Clicking the metadata toggles the album window (an addition, through its own mailbox). */}
        <SkinText
          x={113}
          y={152}
          w={77}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={10}
          color="#E7B91D"
          align="center"
          scrolling={player.mediaOpen}
          scrollDelay={40}
          scrollAmount={1}
          tooltip={tip(views.album, "Album Info")}
          onClick={() => remoteCall(ID, "remoteCallAlbum")}
        />
        <SkinText
          x={116}
          y={177}
          w={71}
          value={stopAvailable ? formatTime(player.position) : "00:00"}
          font="Arial"
          sizePt={11}
          color="#E7B91D"
          align="center"
          passThrough
        />

        <ButtonGroup
          x={106}
          y={37}
          img={themed("m_top_no", color)}
          hover={themed("m_top_hov", color)}
          down={themed("m_top_do", color)}
          map={M["m_top_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Minimize", onClick: () => remoteCall(ID, "minimizeView") },
            { color: "0033ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0066ff", tooltip: "Close", onClick: () => remoteCall(ID, "exitView") },
          ]}
        />

        <ButtonGroup
          x={55}
          y={132}
          img={themed("m_left_no", color)}
          hover={themed("m_left_hov", color)}
          down={themed("m_left_do", color)}
          map={M["m_left_map.png"]}
          elements={[
            { color: "0000ff", tooltip: tip(views.pl, "Playlist"), onClick: () => remoteCall(ID, "remoteCallPl") },
            { color: "0033ff", tooltip: tip(views.eq, "Equalizer"), onClick: () => remoteCall(ID, "remoteCallEq") },
          ]}
        />

        <ImageButton
          x={137}
          y={210}
          img={themed("m_color_no", color)}
          hover={themed("m_color_hov", color)}
          down={themed("m_color_do", color)}
          tooltip="Change Skin Color"
          onClick={colorPlayer}
        />

        <ButtonGroup
          x={221}
          y={132}
          img={themed("m_right_no", color)}
          hover={themed("m_right_hov", color)}
          down={themed("m_right_do", color)}
          map={M["m_right_map.png"]}
          elements={[
            { color: "0000ff", tooltip: tip(views.vis, "Visualizations"), onClick: () => remoteCall(ID, "remoteCallVis") },
            {
              color: "0033ff",
              tooltip: tip(views.info, "World of Warcraft Information"),
              onClick: () => remoteCall(ID, "remoteCallInfo"),
            },
          ]}
        />

        <CustomSlider
          x={19}
          y={217}
          img={themed("volume", color)}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            setVolTip(String(Math.round(v)))
            player.setMute(false)
          }}
          onCommit={() => setVolTip("Volume")}
          tooltip={volTip}
          onKeyDown={(e) => {
            // onVolKeyPress(event): Left/Up louder, Right/Down quieter; any key unmutes.
            if (e.key === "ArrowLeft" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            if (e.key === "ArrowRight" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            player.setMute(false)
          }}
        />

        <ButtonGroup
          x={81}
          y={233}
          z={3}
          img={themed("m_trans_no", color)}
          hover={themed("m_trans_hov", color)}
          down={themed("m_trans_do", color)}
          disabledImg={themed("m_trans_dis", color)}
          map={M["m_trans_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            // openMediaFile('file'): the file dialog becomes the music library.
            { color: "0033ff", tooltip: "Open Media File", onClick: () => views.pl || remoteCall(ID, "remoteCallPl") },
            { color: "0066ff", tooltip: "Play", onClick: player.play, enabled: !playing },
            { color: "0099ff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "00ccff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
          ]}
        />
        <ButtonGroup
          x={129}
          y={233}
          z={4}
          img={themed("m_pause_no", color)}
          hover={themed("m_pause_hov", color)}
          down={themed("m_pause_do", color)}
          map={M["m_pause_map.png"]}
          visible={playing}
          elements={[{ color: "0066ff", tooltip: "Pause", onClick: player.pause }]}
        />

        <CustomSlider
          x={200}
          y={217}
          img={themed("seek", color)}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          onCommit={(v) => player.seek(v)}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={(v) => (player.mediaOpen && player.duration ? `${seekString(v)} / ${durationString}` : "Seek")}
          onKeyDown={(e) => {
            // onSeekKeyPress(event): Left/Down back 10 s, Right/Up forward 10 s.
            if (!player.mediaOpen) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
          }}
        />

        {/* The "Games for Windows" intro: 134 frames, ~5 s, played once per load. Its last frame
            is fully transparent, revealing the screen underneath. */}
        <Layer x={102} y={136} z={20} img={I["m_intro.gif"]} passThrough />
      </Layer>
    </div>
  )
}
