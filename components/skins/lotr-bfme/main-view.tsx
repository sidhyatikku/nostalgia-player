"use client"

// Lord of the Rings: The Battle for Middle-earth main window (lotr.wms <view id="mainView">,
// 301x411): the stone-and-gold shield with the BFME logo in a gilded ring. Every window button
// only writes a preference mailbox; the invisible controlView (index.tsx) acts on it.

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys } from "@/components/wmp/timers"
import { remoteCall } from "@/components/wmp/tsf"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

export type SideView = "pl" | "eq" | "vis" | "info" | "album"

export const MAIN_W = 301
export const MAIN_H = 411

const pad = (n: number) => (n < 10 ? `0${n}` : String(n))

/** updateSeekToolTip() (js:480-512): "mm:ss", with "hh:" only past an hour. */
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

  // onHotKeyPress() (js:658-687), wired on every view: Winamp keys. L calls openMediaFile()
  // without its 'file' argument, so it never opens anything; it stays a no-op.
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

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const count = player.playlist?.album.songs.length ?? 0
  const playlistName = player.playlist?.album.name ?? ""
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")

  // updateMetadata('status' | 'playlist') (js:327-395). Unlike World of Warcraft's copy, a
  // player without open media shows "" (or the playlist form when a list is loaded), not
  // "Waiting...". The status form scrolls only when it doesn't fit; the playlist form never.
  let metadata = ""
  if (!player.mediaOpen) {
    if (count !== 0) metadata = (author !== "" ? `${author} - ` : "") + `${name} / ${playlistName}`
  } else if (count !== 0) {
    metadata = player.status + (author !== "" ? ` - ${author}` : "") + ` - ${name} / ${playlistName}`
  }

  // Seek: onPositionChange -> updateSeekToolTip() writes the dragged position into the tooltip
  // *and into the time display* (js:510), so dragging the ball previews the time; onMouseUp
  // seeks and puts "Seek" back.
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  // time: wmpprop:player.controls.currentPositionString; "00:00" when Stop isn't available
  // (onChangeMainPlayerState, js:196-198).
  let time = stopAvailable ? formatTime(player.position) : "00:00"
  if (seekDrag !== null && player.mediaOpen) time = seekString(seekDrag)

  // updateVolToolTip('volume'): the value while dragging, "Volume" again on mouse up.
  const [volTip, setVolTip] = useState("Volume")
  // updateToolTip(prefId, button, tip): Show/Hide by the window's open state.
  const tip = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const openLibrary = () => views.pl || remoteCall(ID, "remoteCallPl")

  return (
    <div style={{ position: "relative", width: MAIN_W, height: MAIN_H }}>
      <Layer z={1} img={I["main_back.png"]} shaped />

      {/* mainBackGroup1 */}
      <Layer z={10} w={MAIN_W} h={MAIN_H}>
        {/* Clicking the metadata toggles the album window (an addition, through its own mailbox). */}
        <SkinText
          x={100}
          y={205}
          w={100}
          h={30}
          value={metadata}
          font="Tahoma"
          sizePt={10}
          color="#ffffff"
          align="center"
          scrolling={player.mediaOpen}
          scrollDelay={40}
          scrollAmount={1}
          tooltip={tip(views.album, "Album Info")}
          onClick={() => remoteCall(ID, "remoteCallAlbum")}
        />
        <SkinText x={120} y={220} w={60} value={time} font="Tahoma" sizePt={10} bold color="#ffffff" align="center" passThrough />

        <ButtonGroup
          x={31}
          y={72}
          img={I["m_left_no.png"]}
          hover={I["m_left_hov.gif"]}
          down={I["m_left_do.png"]}
          map={M["m_left_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: tip(views.info, "Lord of the Rings Information"),
              onClick: () => remoteCall(ID, "remoteCallInfo"),
            },
            { color: "0033ff", tooltip: tip(views.eq, "Equalizer"), onClick: () => remoteCall(ID, "remoteCallEq") },
          ]}
        />

        <ButtonGroup
          x={95}
          y={89}
          img={I["m_mid_no.png"]}
          hover={I["m_mid_hov.gif"]}
          down={I["m_mid_do.png"]}
          map={M["m_mid_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Minimize", onClick: () => remoteCall(ID, "minimizeView") },
            { color: "0033ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0066ff", tooltip: "Close", onClick: () => remoteCall(ID, "exitView") },
          ]}
        />

        <CustomSlider
          x={66}
          y={161}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={seekDrag !== null && player.mediaOpen ? `${seekString(seekDrag)} / ${durationString}` : "Seek"}
          onKeyDown={(e) => {
            // onSeekKeyPress(event): Left/Down back 10 s, Right/Up forward 10 s, media open only.
            if (!player.mediaOpen) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
          }}
        />

        <CustomSlider
          x={161}
          y={161}
          img={I["volume.png"]}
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
            // onVolKeyPress(event): Right/Up louder, Left/Down quieter, ±5; any key unmutes.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            player.setMute(false)
          }}
        />

        <ImageButton
          x={206}
          y={125}
          img={I["m_mute_no.png"]}
          hover={I["m_mute_hov.gif"]}
          down={I["m_mute_do.png"]}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />

        <ButtonGroup
          x={240}
          y={72}
          img={I["m_right_no.png"]}
          hover={I["m_right_hov.gif"]}
          down={I["m_right_do.png"]}
          map={M["m_right_map.png"]}
          elements={[
            { color: "0000ff", tooltip: tip(views.vis, "Visualizations"), onClick: () => remoteCall(ID, "remoteCallVis") },
            { color: "0033ff", tooltip: tip(views.pl, "Playlist"), onClick: () => remoteCall(ID, "remoteCallPl") },
          ]}
        />

        {/* "Open" shares its plate with the predefined <prevelement>, and "Next" with <stopelement>. */}
        <ButtonGroup
          x={35}
          y={267}
          img={I["m_open_no.png"]}
          hover={I["m_open_hov.gif"]}
          down={I["m_open_do.png"]}
          map={M["m_open_map.png"]}
          elements={[
            // openMediaFile('file'): the file dialog becomes the music library.
            { color: "0000ff", tooltip: "Open Media File", onClick: openLibrary },
            { color: "0033ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
          ]}
        />

        {/* <playbutton>, with the <pausebutton> on top while pause is available */}
        <ImageButton
          x={110}
          y={300}
          img={I["m_play_no.png"]}
          hover={I["m_play_hov.gif"]}
          down={I["m_play_do.png"]}
          tooltip="Play"
          onClick={player.play}
        />
        <ImageButton
          x={110}
          y={300}
          z={1}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.gif"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />

        <ButtonGroup
          x={193}
          y={267}
          img={I["m_stop_no.png"]}
          hover={I["m_stop_hov.gif"]}
          down={I["m_stop_do.png"]}
          map={M["m_stop_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "0033ff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
          ]}
        />
      </Layer>

      {/* The "Games for Windows" intro (wms:109): the BFME logo holds 1.5 s, then 136 frames at
          40 ms of light streaks and the Games for Windows badge, ~7 s in all, once per load.
          It has no sound, so it doesn't wait for `powered`. Its last frame is fully
          transparent, revealing the metadata and time underneath; it never takes the mouse. */}
      <Layer x={67} y={89} z={20} img={I["m_intro.gif"]} passThrough />
    </div>
  )
}
