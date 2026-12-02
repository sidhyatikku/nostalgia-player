"use client"

// Back to the Future Trilogy main window (bttf.wms <view id="mainView">, 490x260): the DeLorean
// console, the 9.4 s DeLorean intro and the equalizer drawer that slides out from under it.

import { useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer, useSplineTension } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, Slider } from "@/components/wmp/sliders"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { EqBand } from "./extras"

const I = assets.images
const M = assets.maps
const P = assets.positions

export type SideView = "pl" | "vis" | "info" | "album"

/** bttfmovie.com (the OUTATIME plate and every logo plate), via the Internet Archive. */
export const visitBttf = () => openArchived(2002, "http://www.bttfmovie.com/")

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  views: Record<SideView, boolean> & { toggle: (v: SideView) => void; openLibrary: () => void }
}

export function MainView({ windowManager, views }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const spline = useSplineTension()

  /* ---------------------------------------------------------------------------------------- */
  /* Equalizer drawer: toggleEQ(), eqStep()                                                    */
  /* ---------------------------------------------------------------------------------------- */

  // loadMainPrefs() inverts the saved eqBase and calls toggleEQ(), but saveMainPrefs() always
  // saves the literal false, so the drawer always starts closed.
  const eqBaseRef = useRef(false)
  const [eqBase, setEqBase] = useState(false) // eqButton.down
  const [drawerDown, setDrawerDown] = useState(false) // eqBackTop / eqBackBot positions
  const [eqBackVisible, setEqBackVisible] = useState(false)

  // toggleEQ()
  const toggleEQ = () => {
    if (!eqBaseRef.current) {
      setDrawerDown(true) // eqBackTop.moveTo(18,118,500); eqBackBot.moveTo(18,172,500)
      setEqBackVisible(true)
      eqBaseRef.current = !eqBaseRef.current
    } else {
      setDrawerDown(false) // eqBackTop.moveTo(18,60,500); eqBackBot.moveTo(18,72,500)
      eqBaseRef.current = !eqBaseRef.current
    }
    setEqBase(eqBaseRef.current)
  }
  // eqStep(): eqBackBot's onEndMove
  const eqStep = () => setEqBackVisible(eqBaseRef.current)

  // checkSplineTension(): WMP's default (on, 3) lights none of the three.
  const tensionDown = (which: 1 | 2 | 3) =>
    which === 1 ? !spline.enabled : which === 2 ? spline.enabled && spline.tension === 2 : spline.enabled && spline.tension === 10

  /* ---------------------------------------------------------------------------------------- */

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const seekEnabled = player.mediaOpen && player.duration > 0
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  // updateMetadata(): only while media is open; "status - author - title".
  const metadata = player.mediaOpen
    ? [player.status, player.current?.artist.name, player.current?.song.title].filter(Boolean).join(" - ")
    : ""

  return (
    <div style={{ position: "relative", width: 490, height: 260 }}>
      {/* introAnim: the DeLorean, once per load; its last frame is transparent */}
      <Layer x={61} y={12} z={20} img={I["anim.gif"]} passThrough />

      <Layer z={10} img={I["mainback.png"]} shaped>
        {/* Clicking the metadata toggles the album window (an addition). */}
        <SkinText
          x={160}
          y={16}
          w={131}
          value={metadata}
          font="Arial"
          sizePt={7}
          color="#ffffff"
          align="center"
          scrolling
          scrollDelay={50}
          scrollAmount={2}
          tooltip={showHide(views.album, "Album Info")}
          onClick={() => views.toggle("album")}
        />
        <SkinText
          x={300}
          y={16}
          value={stopAvailable ? formatTime(player.position) : ""}
          font="Arial Narrow"
          sizePt={7}
          bold
          color="#ffffff"
          passThrough
        />

        <ButtonGroup
          x={71}
          y={21}
          img={I["m_left_no.png"]}
          hover={I["m_left_hov.png"]}
          down={I["m_left_do.png"]}
          map={M["m_left_map.png"]}
          elements={[
            {
              color: "0099ff",
              tooltip: showHide(views.info, "Back To The Future Information"),
              onClick: () => views.toggle("info"),
            },
            { color: "00ccff", tooltip: showHide(views.vis, "Visualizations"), onClick: () => views.toggle("vis") },
            { color: "00ffff", tooltip: showHide(views.pl, "Playlist"), onClick: () => views.toggle("pl") },
            {
              color: "00ffcc",
              down: eqBase,
              tooltip: eqBase ? "Hide Graphic Equalizer" : "Show Graphic Equalizer",
              onClick: toggleEQ,
            },
          ]}
        />

        {/* seek.png and vol.png are stacked light bars whose frames run bottom (min) to top. While
            enabled, arrow keys on the focused bars never scroll the page. */}
        <CustomSlider
          x={82}
          y={56}
          img={I["seek.png"]}
          pos={P["seek_map.png"]}
          layout="vertical"
          order="max-first"
          max={player.duration}
          value={stopAvailable ? player.position : 0}
          enabled={seekEnabled}
          onCommit={(v) => player.seek(v)}
          tooltip="Seek"
          onKeyDown={(e) => {
            if (seekEnabled && e.key.startsWith("Arrow")) e.preventDefault()
          }}
        />

        {/* Two buttongroups share the key art; only the first paints the base image so the
            second doesn't cover the first one's hover and pressed keys. */}
        <ButtonGroup
          x={69}
          y={75}
          z={10}
          img={I["m_buttons_no.png"]}
          hover={I["m_buttons_hov.png"]}
          down={I["m_buttons_do.png"]}
          map={M["m_buttons_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Stop", enabled: stopAvailable, onClick: player.stop },
            { color: "0033ff", tooltip: "Previous", enabled: !!player.playlist, onClick: player.previous },
            { color: "0066ff", tooltip: "Play", enabled: !playing, onClick: player.play },
          ]}
        />
        <ImageButton
          x={206}
          y={81}
          z={11}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ButtonGroup
          x={69}
          y={75}
          z={10}
          hover={I["m_buttons_hov.png"]}
          down={I["m_buttons_do.png"]}
          map={M["m_buttons_map.png"]}
          elements={[
            { color: "0099ff", tooltip: "Next", enabled: !!player.playlist, onClick: player.next },
            { color: "00ccff", tooltip: "Open Media File", onClick: views.openLibrary },
          ]}
        />

        <ButtonGroup
          x={347}
          y={21}
          img={I["m_right_no.png"]}
          hover={I["m_right_hov.png"]}
          down={I["m_right_do.png"]}
          map={M["m_right_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "0033ff", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "0066ff", tooltip: "Close", onClick: windowManager.close },
            {
              color: "0099ff",
              down: player.mute,
              tooltip: player.mute ? "Sound" : "Mute",
              onClick: () => player.setMute(!player.mute),
            },
          ]}
        />

        <CustomSlider
          x={295}
          y={54}
          img={I["vol.png"]}
          pos={P["vol_map.png"]}
          layout="vertical"
          order="max-first"
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          tooltip={(v) => String(Math.round(v))}
          onKeyDown={(e) => {
            if (e.key.startsWith("Arrow")) e.preventDefault()
            // volKey(event): Left/Up RAISE, Right/Down lower (the reverse of other TSF skins).
            if (e.key === "ArrowLeft" || e.key === "ArrowUp") player.setVolume(player.volume < 95 ? player.volume + 5 : 100)
            else if (e.key === "ArrowRight" || e.key === "ArrowDown") player.setVolume(player.volume > 5 ? player.volume - 5 : 0)
            else return
            player.setMute(false)
          }}
        />
      </Layer>

      {/* The equalizer drawer, under the console */}
      <Layer x={18} y={drawerDown ? 118 : 60} z={3} img={I["eq_base_top.png"]} moveMs={500} />
      <Layer x={18} y={drawerDown ? 172 : 72} z={4} img={I["eq_base_bot.png"]} moveMs={500} onEndMove={eqStep}>
        <Layer x={24} y={-54} z={5} img={I["eq_back.png"]} visible={eqBackVisible}>
          <ImageButton
            x={158}
            y={3}
            img={I["eq_prev_no.png"]}
            hover={I["eq_prev_hov.png"]}
            down={I["eq_prev_do.png"]}
            tooltip="Previous Equalizer Preset"
            onClick={eq.previousPreset}
          />
          <ImageButton
            x={232}
            y={3}
            img={I["eq_next_no.png"]}
            hover={I["eq_next_hov.png"]}
            down={I["eq_next_do.png"]}
            tooltip="Next Equalizer Preset"
            onClick={eq.nextPreset}
          />
          <ImageButton
            x={33}
            y={28}
            img={I["eq_reset_no.png"]}
            hover={I["eq_reset_hov.png"]}
            down={I["eq_reset_do.png"]}
            tooltip="Reset Graphic Equalizer"
            onClick={() => {
              eq.reset()
              eq.setBalance(0)
            }}
          />
          <ButtonGroup
            x={3}
            y={63}
            img={I["eq_settings_no.png"]}
            hover={I["eq_settings_hov.png"]}
            down={I["eq_settings_do.png"]}
            map={M["eq_settings_map.png"]}
            elements={[
              {
                color: "00ccff",
                down: tensionDown(1),
                tooltip: "Set Equalizer Sliders To Move Independently",
                onClick: () => spline.set(false, 0),
              },
              {
                color: "0099ff",
                down: tensionDown(2),
                tooltip: "Set Equalizer Sliders To Move Together in a Loose Group",
                onClick: () => spline.set(true, 2),
              },
              {
                color: "0066ff",
                down: tensionDown(3),
                tooltip: "Set Equalizer Sliders To Move Together in a Tight Group",
                onClick: () => spline.set(true, 10),
              },
            ]}
          />

          {eq.gains.map((g, i) => (
            <EqBand
              key={i}
              x={93 + i * 23}
              y={32}
              w={11}
              h={54}
              fill={I["eq_slider.png"]}
              thumb={I["eq_thumb.png"]}
              // eq1 and eq2 have borderSize 4, the other eight 6.
              borderSize={i < 2 ? 4 : 6}
              value={g}
              gains={eq.gains}
              band={i}
              spline={spline}
              tooltip={EQ_BANDS[i]}
            />
          ))}

          <SkinText
            x={170}
            y={3}
            w={66}
            value={eq.presetTitle}
            font="Arial"
            sizePt={8}
            bold
            color="#fefb01"
            align="center"
            passThrough
          />

          <Slider
            x={334}
            y={79}
            w={53}
            h={11}
            thumb={I["eq_balance_thumb.png"]}
            min={-100}
            max={100}
            value={eq.balance}
            onChange={eq.setBalance}
            tooltip="Balance"
          />
          <ImageButton
            x={348}
            y={29}
            img={I["eq_close_no.png"]}
            hover={I["eq_close_hov.png"]}
            down={I["eq_close_do.png"]}
            tooltip="Hide Graphic Equalizer"
            onClick={toggleEQ}
          />
        </Layer>

        {/* The DeLorean's OUTATIME plate: a link, riding on the drawer */}
        <ImageButton
          x={171}
          y={47}
          img={I["m_outatime_no.png"]}
          hover={I["m_outatime_hov.png"]}
          down={I["m_outatime_do.png"]}
          tooltip="Back To The Future"
          onClick={visitBttf}
        />
      </Layer>
    </div>
  )
}
