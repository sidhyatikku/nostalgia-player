"use client"

// Frostbite main window (frostbite.wms <view id="mainView">, 270x297): a frosted pod with a
// transport cluster, a seek arc and volume knob, and a black glass panel carrying the clock, the
// spinning snowflake and a dot-matrix EQ. m_frost.png's crystals are painted over everything.

import { useEffect, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { DigitCell, seekDigits } from "@/components/wmp/digits"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openLink } from "@/components/wmp/links"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useHotkeys } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { I } from "./art"
import { assets } from "./assets.gen"

const M = assets.maps
const P = assets.positions
const TEXT = "#647FA6"
const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
// eqN at (left, top): each row of LED dots sits 7 px lower and ~5 px further left (wms:68-77).
const EQ_POS = [
  [198, 153],
  [194, 160],
  [189, 167],
  [184, 174],
  [179, 181],
  [174, 188],
  [169, 195],
  [164, 202],
  [159, 209],
  [153, 216],
] as const
const LEARN_MORE = "http://go.microsoft.com/fwlink/?LinkId=20217"

/** updateSeekToolTip() (js:306-336): "m:ss / duration", hours only when there are some. */
function seekTip(value: number, durationString: string) {
  const hours = Math.floor(value / 3600)
  const minutes = Math.floor((value - hours * 3600) / 60)
  const seconds = Math.floor(value - minutes * 60 - hours * 3600)
  const pad = (n: number) => (n < 10 ? `0${n}` : String(n))
  return `${hours === 0 ? "" : `${pad(hours)}:`}${pad(minutes)}:${pad(seconds)} / ${durationString}`
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  views: { pl: boolean; vis: boolean; album: boolean; toggle: (v: "pl" | "vis" | "album") => void; openLibrary: () => void }
}

export function MainView({ windowManager, views }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // checkPlayerState() (js:116-141): the flake spins while playing or paused, and goes still once
  // Stop is unavailable. Buffering leaves it as it was. Deferred so it isn't set in the effect body.
  const [spinning, setSpinning] = useState(false)
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (player.playState === "playing" || player.playState === "paused") setSpinning(true)
      if (!stopAvailable) setSpinning(false)
    }, 0)
    return () => window.clearTimeout(id)
  }, [player.playState, stopAvailable])

  // Clock. Hidden behaviour: loadMainPrefs() loads a 'seekStatus' preference nothing ever saves,
  // then toggles it once, so the clock starts as a countdown (dash shown) on every load.
  const [seekStatus, setSeekStatus] = useState(false)
  // The seek slider's value while it's being dragged: the clock follows the scrub.
  const [scrub, setScrub] = useState<number | null>(null)
  const seekValue = scrub ?? player.position
  // drawSeekDigits() (js:187-210): the four glyph indices; 10+ draws nothing.
  const digits = seekDigits(seekStatus ? seekValue : Math.max(0, player.duration - seekValue))
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")

  // Live tooltips (updateVolToolTip / updateSeekToolTip, reset to the label on mouse-up).
  const [volTip, setVolTip] = useState("Volume")
  const [seekTipText, setSeekTipText] = useState("Seek")

  // updateMetadata('status'): "status - author - name" while media is open.
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""

  // viewHotKeys() (js:244-273): Winamp keys, L = open file.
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
        views.openLibrary()
        break
    }
  })

  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  return (
    <div style={{ position: "relative", width: 270, height: 297 }}>
      <Layer z={1} img={I["main_back.png"]} shaped />

      {/* mainBackFrame */}
      <Layer z={10} w={270} h={297}>
        <SkinText
          x={203}
          y={136}
          w={60}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={7}
          bold
          color={TEXT}
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={showHide(views.album, "Album Info")}
          onClick={() => views.toggle("album")}
        />
        <SkinText x={165} y={228} w={58} value={eq.presetTitle} font="Arial" sizePt={7} bold color={TEXT} align="center" passThrough />

        <ButtonGroup
          x={23}
          y={17}
          z={12}
          img={I["m_trans_no.png"]}
          hover={I["m_trans_hov.png"]}
          down={I["m_trans_do.png"]}
          disabledImg={I["m_trans_dis.png"]}
          map={M["m_trans_map.png"]}
          elements={[
            { color: "0000ff", tooltip: showHide(views.pl, "Playlist"), onClick: () => views.toggle("pl") },
            { color: "0033ff", tooltip: showHide(views.vis, "Visualizations"), onClick: () => views.toggle("vis") },
            { color: "0066ff", tooltip: "Previous", onClick: player.previous, enabled: !!player.playlist },
            { color: "0099ff", tooltip: "Next", onClick: player.next, enabled: !!player.playlist },
            { color: "00ccff", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
            { color: "00ffff", tooltip: "Open Media File", onClick: views.openLibrary },
            { color: "00ffcc", tooltip: "Play", onClick: player.play, enabled: !playing },
          ]}
        />
        <ButtonGroup
          x={55}
          y={46}
          z={13}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          map={M["m_pause_map.png"]}
          visible={playing}
          elements={[{ color: "0000ff", tooltip: "Pause", onClick: player.pause }]}
        />

        <ImageButton
          x={36}
          y={131}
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
          x={51}
          y={137}
          z={12}
          img={I["volume.png"]}
          hoverImg={I["volume_hov.png"]}
          downImg={I["volume_do.png"]}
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
            // volKey() (js:364-388)
            const v = player.volume
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(v < 95 ? v + 5 : 100)
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(v > 5 ? v - 5 : 0)
            else return
            e.preventDefault()
            player.setMute(false)
          }}
        />

        <CustomSlider
          x={58}
          y={38}
          z={11}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          enabled={player.mediaOpen && player.duration > 0}
          onChange={(v) => {
            setScrub(v)
            setSeekTipText(seekTip(v, durationString))
          }}
          onCommit={(v) => {
            player.seek(v)
            setScrub(null)
            setSeekTipText("Seek")
          }}
          tooltip={seekTipText}
          onKeyDown={(e) => {
            // seekKey() (js:390-414)
            if (!player.mediaOpen || !player.duration) return
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.seek(player.position > 10 ? player.position - 10 : 0)
            else if (e.key === "ArrowRight" || e.key === "ArrowUp")
              player.seek(player.position < player.duration ? Math.min(player.duration, player.position + 10) : player.duration)
            else return
            e.preventDefault()
          }}
        />

        <ButtonGroup
          x={176}
          y={50}
          z={12}
          img={I["m_set_no.png"]}
          hover={I["m_set_hov.png"]}
          down={I["m_set_do.png"]}
          map={M["m_set_map.png"]}
          // Hidden: the fifth round button (◎, #00ccff) is painted but has no element.
          elements={[
            { color: "0000ff", tooltip: "Close", onClick: windowManager.close },
            { color: "0033ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "0066ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0099ff", tooltip: "Learn more about Windows Media Player", onClick: () => openLink(LEARN_MORE, 2003) },
          ]}
        />

        {/* The dot-matrix EQ: each band is a row of LED dots, 11 frames stacked top to bottom. */}
        {eq.gains.map((g, i) => {
          const n = i + 1
          return (
            <CustomSlider
              key={n}
              x={EQ_POS[i][0]}
              y={EQ_POS[i][1]}
              img={I[`eq${n}_slider.png` as "eq1_slider.png"]}
              pos={P[`eq${n}_slider_map.png` as "eq1_slider_map.png"]}
              layout="vertical"
              min={-14}
              max={14}
              value={g}
              onChange={(v) => eq.setGain(i, v)}
              tooltip={EQ_BANDS[i]}
              onKeyDown={(e) => {
                // eqKey() (js:526-538): ±1 dB.
                if (e.key === "ArrowUp" || e.key === "ArrowRight") eq.setGain(i, Math.min(14, g + 1))
                else if (e.key === "ArrowDown" || e.key === "ArrowLeft") eq.setGain(i, Math.max(-14, g - 1))
                else return
                e.preventDefault()
              }}
            />
          )
        })}

        <ButtonGroup
          x={175}
          y={240}
          img={I["m_eq_no.png"]}
          hover={I["m_eq_hov.png"]}
          down={I["m_eq_do.png"]}
          map={M["m_eq_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
            { color: "0033ff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
            {
              color: "0066ff",
              tooltip: "Reset Equalizer",
              // Hidden: also zeroes the balance, which the skin has no control for.
              onClick: () => {
                eq.reset()
                eq.setBalance(0)
              },
            },
          ]}
        />
      </Layer>

      {/* snowflakeAnim (z22) */}
      <Layer x={230} y={75} z={22} img={spinning ? I["m_snowflake_anim.gif"] : I["m_snowflake.png"]} />

      {/* Clock (z25): glyph cells into time.png, plus the remaining-time dash. Click to toggle. */}
      <Layer x={216} y={106} z={25} w={46} h={26}>
        {!seekStatus && <DigitCell x={0} y={10} w={5} h={7} img={I["time_dash.png"]} onClick={() => setSeekStatus((s) => !s)} />}
        {[5, 14, 28, 37].map((x, i) => (
          <DigitCell key={x} x={x} w={9} h={26} img={I["time.png"]} digit={digits[i]} onClick={() => setSeekStatus((s) => !s)} />
        ))}
      </Layer>

      {/* The frost crystals, over everything (z30, passThrough). */}
      <Layer x={11} y={7} z={30} img={I["m_frost.png"]} passThrough />
    </div>
  )
}
