"use client"

// Alienware Superman metadata bar (superman.wms <view id="metaView">, 475x70): the skin's display
// (title, status icon, clock, mute, volume, seek) and its playlist / EQ / vis / alienware.com
// buttons, in a window of its own.

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { useBoolPref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { assets } from "./assets.gen"
import type { SoundName, Views } from "./main-view"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

const YELLOW = "#FFDF1B"

type ImageName = keyof typeof I

export function MetaView({
  playSound,
  views,
  onClose,
}: {
  playSound: (name: SoundName) => void
  views: Views
  onClose: () => void
}) {
  const player = usePlayer()
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const [volDrag, setVolDrag] = useState(false)
  const [remaining, setRemaining] = useBoolPref(ID, "seekStatus", false)
  // setTimeStatus() is commented out, so the digits have no tooltip until the first click.
  const [tipsSet, setTipsSet] = useState(false)

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  // onChangeMetaPlayerState()
  const status: ImageName = playing
    ? "status_play.png"
    : player.playState === "paused"
      ? "status_pause.png"
      : !stopAvailable
        ? "status_stop.png"
        : "status_play.png"

  // updateMetadata(), as in Star Wars.
  const author = player.current?.artist.name ?? ""
  const title = player.current?.song.title ?? ""
  const list = player.playlist?.album.name ?? ""
  let metadata = ""
  if (player.mediaOpen && player.current) metadata = `${player.status}${author ? ` - ${author}` : ""} - ${title} / ${list}`
  else if (player.current) metadata = `${author ? `${author} - ` : ""}${title} / ${list}`
  const durationString = player.current?.song.duration ?? (player.duration ? formatTime(player.duration) : "")

  // drawSeekDigits(): reworked for hours (frame 11), but time5 is never written, so the clock
  // reads 0H:MM:SS with a leading 0 that never changes.
  const digits = { t1: 0, t2: 0, t3: 0, t4: 0, t5: 0, t6: 0 }
  if (player.playlist) {
    let s = seekDrag ?? (stopAvailable ? player.position : 0)
    if (remaining) s = player.duration - s
    s = Math.trunc(s)
    digits.t4 = s % 10
    s -= s % 10
    digits.t3 = (s % 60) / 10
    s -= s % 60
    s /= 60
    digits.t2 = s % 10
    s -= s % 10
    digits.t1 = (s % 60) / 10
    s -= s % 60
    s /= 60
    digits.t6 = s % 10
  }
  const tip = tipsSet ? (remaining ? "Click to show elapsed time" : "Click to show remaining time") : undefined
  // SetTimeShowState(). The minus sign (timeDash) lives in a hidden subview, so nothing shows it.
  const toggleClock = () => {
    setRemaining(!remaining)
    setTipsSet(true)
  }
  const cell = (x: number, img: ImageName, glyph: number) => (
    <div
      key={x}
      title={tip}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={toggleClock}
      style={{
        position: "absolute",
        left: x,
        top: 0,
        width: 11,
        height: 13,
        backgroundImage: glyph >= 0 && glyph <= 9 ? `url(${I[img].src})` : undefined,
        backgroundPosition: `${-glyph * 11}px 0`,
        backgroundRepeat: "no-repeat",
        pointerEvents: "auto",
      }}
    />
  )

  return (
    <div style={{ position: "relative", width: 475, height: 70 }}>
      <Layer img={I["meta_back.png"]} shaped>
        {/* Port addition: clicking the metadata toggles the album window. */}
        <SkinText
          x={204}
          y={33}
          w={100}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={9}
          color={YELLOW}
          align="center"
          scrolling={player.mediaOpen}
          scrollDelay={40}
          scrollAmount={1}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album")}
        />
        <Layer x={97} y={34} img={I[status]} passThrough />
        <ImageButton
          x={97}
          y={49}
          img={I["m_mute_no.png"]}
          hover={I["m_mute_hov.png"]}
          down={I["m_mute_do.png"]}
          hoverDown={I["m_mute_do_hov.png"]}
          isDown={player.mute}
          tooltip="Mute"
          downTooltip="Sound"
          onClick={() => player.setMute(!player.mute)}
        />
        <CustomSlider
          layout="vertical"
          x={112}
          y={51}
          img={I["volume.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={(v) => {
            setVolDrag(true)
            player.setVolume(v)
            player.setMute(false)
          }}
          onCommit={() => setVolDrag(false)}
          tooltip={(v) => (volDrag ? String(Math.round(v)) : "Volume")}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            else return
            player.setMute(false)
          }}
        />
        <CustomSlider
          layout="vertical"
          x={205}
          y={51}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={stopAvailable ? player.position : 0}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip={(v) => (seekDrag !== null && player.mediaOpen ? `${formatTime(v)} / ${durationString}` : "Seek")}
          onKeyDown={(e) => {
            if (!player.mediaOpen || !player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? player.position + 10 : player.duration)
          }}
        />

        <ButtonGroup
          x={317}
          y={27}
          img={I["meta_set_no.png"]}
          hover={I["meta_set_hov.png"]}
          down={I["meta_set_do.png"]}
          map={M["meta_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: showHide(views.pl, "Playlist"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("pl")
              },
            },
            {
              color: "0033ff",
              tooltip: showHide(views.eq, "Equalizer"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("eq")
              },
            },
            {
              color: "0066ff",
              tooltip: showHide(views.vis, "Visualizations"),
              onClick: () => {
                playSound("window.wav")
                views.toggle("vis")
              },
            },
            {
              // the alien head
              color: "0099ff",
              tooltip: "Visit Alienware.com",
              onClick: () => {
                playSound("button.wav")
                openArchived(2006, "http://www.alienware.com/") // the skin's link, via the Internet Archive
              },
            },
          ]}
        />
        <ImageButton
          x={429}
          y={28}
          img={I["meta_close_no.png"]}
          hover={I["meta_close_hov.png"]}
          down={I["meta_close_do.png"]}
          tooltip="Close"
          onClick={onClose}
        />
      </Layer>

      {/* the clock (z22). The colon sits in a passThrough subview, so it takes no clicks. */}
      <Layer x={112} y={35} z={22} w={68} h={13}>
        {cell(0, "time_5.png", digits.t5)}
        {cell(9, "time_6.png", digits.t6)}
        <Layer x={19} w={29} h={13} img={I["time_colon.png"]} passThrough style={{ overflow: "hidden" }} />
        {cell(24, "time_1.png", digits.t1)}
        {cell(33, "time_2.png", digits.t2)}
        {cell(48, "time_3.png", digits.t3)}
        {cell(57, "time_4.png", digits.t4)}
      </Layer>
    </div>
  )
}
