"use client"

// World of Warcraft playlist, visualization and equalizer windows (warcraft.wms plView,
// visView, eqView), plus the album window (not in the original). Each follows the main
// window's colour theme on its own timer.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useAlphaBlend } from "@/components/wmp/motion"
import { PlaylistControl } from "@/components/wmp/playlist"
import { loadPref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { LibraryPanel, useSaveViewSize, VisScreen } from "@/components/wmp/tsf"
import { useVisPreset } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"
import { ID, ThemedFrame, themed, useThemeFollower } from "./theme"

const I = assets.images
const M = assets.maps

/* ------------------------------------------------------------------------------------------ */
/* Playlist                                                                                   */
/* ------------------------------------------------------------------------------------------ */

/**
 * plView (453x264 minimum, resizable, size remembered). The playlist area hosts the music
 * library; the right-hand column keeps the original search box and listbox. The CD-rip pill
 * (#0066ff) is left without a handler: ripping has no web equivalent.
 */
export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const theme = useThemeFollower(800) // timerInterval="800" onTimer="htcpPl();onPlTimer();"
  const c = theme.color
  const [plKey, setPlKey] = useState(0)
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  const { w: W, h: H } = win

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <ThemedFrame kind="pl" w={W} h={H} gold={theme} />

      <ButtonGroup
        x={42}
        y={20}
        z={20}
        img={themed("pl_set_no", c)}
        hover={themed("pl_set_hov", c)}
        down={themed("pl_set_do", c)}
        map={M["pl_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            down: player.shuffle,
            tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
            onClick: () => player.setShuffle(!player.shuffle),
          },
          {
            color: "0033ff",
            down: player.repeat,
            tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
            onClick: () => player.setRepeat(!player.repeat),
          },
        ]}
      />
      <ImageButton
        x={W - 79}
        y={21}
        z={20}
        img={themed("pl_close_no", c)}
        hover={themed("pl_close_hov", c)}
        down={themed("pl_close_do", c)}
        tooltip="Close"
        onClick={onClose}
      />

      {/* plFrame: playlist1 (a windowed control, so it draws above the frame art) */}
      <div style={{ position: "absolute", left: 40, top: 44, zIndex: 22, width: W - 187, height: H - 74, background: "#000" }}>
        <PlaylistControl
          key={plKey}
          w={W - 187}
          h={H - 74}
          columns={W - 187 > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            // setPlColor1() over the striped pl_background.png
            background: "#fbfbfb",
            color: "#000000",
            playingColor: "#000000",
            playingBackground: "#e7b91d",
            selectedBackground: "rgba(51,95,144,0.28)",
            headerBackground: "#e9dcae",
            headerColor: "#000000",
            border: "#b29a5a",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <SkinText
        x={W - 133}
        y={65}
        z={25}
        w={90}
        value="Media Library"
        font="Tahoma"
        sizePt={8}
        bold
        color="#FFFFC9"
        align="center"
        passThrough
      />
      <LibraryPanel
        search={{ x: W - 136, y: 44, w: 70, h: 15 }}
        button={{
          x: W - 64,
          y: 43,
          img: themed("pl_search_no", c),
          hover: themed("pl_search_hov", c),
          down: themed("pl_search_do", c),
        }}
        list={{ x: W - 136, y: 81, w: 95, h: H - 111 }}
        look={{
          background: "#ffffff",
          color: "#000000",
          selectedBackground: "#335F90",
          selectedColor: "#ffffff",
          font: "Arial",
          sizePt: 8,
          searchBackground: "#FFFFE0",
          searchColor: "#000000",
          searchFont: "Verdana",
        }}
        onPlayed={() => setPlKey((k) => k + 1)}
      />

      <ResizeGrip win={win} x={W - 37} y={H - 32} img={I["pl_resize.png"]} />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Visualization                                                                              */
/* ------------------------------------------------------------------------------------------ */

/** visView (392x264 minimum, resizable, size remembered). */
export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const theme = useThemeFollower(500)
  const c = theme.color
  const vis = useVisPreset()
  // visName: the effect-name band, alphaBlend="0".
  const visName = useAlphaBlend(0)
  const showVisEffectsText = () => visName.alphaBlendTo(255, 200)
  const hideVisEffectsText = () => visName.alphaBlendTo(0, 500)
  useSaveViewSize(ID, "visWidth", "visHeight", win)
  const { w: W, h: H } = win

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <ThemedFrame kind="f" w={W} h={H} gold={theme} />

      {/* visSet: hovering or focusing either arrow shows the effect name, leaving or blurring it
          hides it (each buttonelement's onMouseMove / onMouseOut / onFocus / onBlur) */}
      <ButtonGroup
        x={43}
        y={21}
        z={20}
        img={themed("vis_set_no", c)}
        hover={themed("vis_set_hov", c)}
        down={themed("vis_set_do", c)}
        map={M["vis_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            tooltip: "Previous Visualization",
            onHover: showVisEffectsText,
            onLeave: hideVisEffectsText,
            onFocus: showVisEffectsText,
            onBlur: hideVisEffectsText,
            onClick: () => {
              vis.previous()
              showVisEffectsText()
            },
          },
          {
            color: "0033ff",
            tooltip: "Next Visualization",
            onHover: showVisEffectsText,
            onLeave: hideVisEffectsText,
            onFocus: showVisEffectsText,
            onBlur: hideVisEffectsText,
            onClick: () => {
              vis.next()
              showVisEffectsText()
            },
          },
        ]}
      />
      <ImageButton
        x={W - 79}
        y={20}
        z={20}
        img={themed("pl_close_no", c)}
        hover={themed("pl_close_hov", c)}
        down={themed("pl_close_do", c)}
        tooltip="Close"
        onClick={onClose}
      />

      <div style={{ position: "absolute", left: 40, top: 44, zIndex: 22, width: W - 81, height: H - 73, background: "#000" }}>
        <VisScreen
          w={W - 81}
          h={H - 73}
          name={visName}
          look={{
            back: I["vis_star_back.png"],
            back2: I["vis_star_back2.png"],
            starOn: I["vis_star_on.png"],
            starOff: I["vis_star_off.png"],
            starHov: I["vis_star_hov.png"],
            starAuto: I["vis_star_auto.png"],
            starBig: I["vis_star_big.png"],
          }}
        />
      </div>

      <ResizeGrip win={win} x={W - 40} y={H - 31} img={I["f_resize.png"]} />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Album                                                                                      */
/* ------------------------------------------------------------------------------------------ */

/**
 * The album window (the playing album's art and info) on the visualization window's gilded
 * frame, following the colour theme like it: its visSet ◀ ▶ flip between the info page (first)
 * and the zoomed cover, and its × closes it. The info page takes the main display's gold.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const theme = useThemeFollower(500)
  const c = theme.color
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <ThemedFrame kind="f" w={W} h={H} gold={theme} />

      <ButtonGroup
        x={43}
        y={21}
        z={20}
        img={themed("vis_set_no", c)}
        hover={themed("vis_set_hov", c)}
        down={themed("vis_set_do", c)}
        map={M["vis_set_map.png"]}
        elements={[
          { color: "0000ff", tooltip: tip, onClick: flip },
          { color: "0033ff", tooltip: tip, onClick: flip },
        ]}
      />
      <ImageButton
        x={W - 79}
        y={20}
        z={20}
        img={themed("pl_close_no", c)}
        hover={themed("pl_close_hov", c)}
        down={themed("pl_close_do", c)}
        tooltip="Close"
        onClick={onClose}
      />

      <div style={{ position: "absolute", left: 40, top: 44, zIndex: 22, width: W - 81, height: H - 73, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={W - 81}
          h={H - 73}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: "#FFFFC9",
            accent: "#E7B91D",
            muted: "#b29a5a",
            border: "#5e5130",
            font: "Tahoma",
            titleFont: "Arial",
            sizePt: 8,
          }}
        />
      </div>

      <ResizeGrip win={win} x={W - 40} y={H - 31} img={I["f_resize.png"]} />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Equalizer                                                                                  */
/* ------------------------------------------------------------------------------------------ */

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
/** The names painted on speaker_N_C.png (eq.currentSpeakerName in WMP 10). */
const SPEAKER_NAMES = ["Headphones", "Normal Speakers", "Large Speakers"]

/**
 * setSpeaker() (js:1431-1444): speaker_<size>_<n>.png, n = 2 for gold (htcpID "1"), 1 for
 * bronze. It only runs when the window loads or the speaker button is clicked, so the label
 * keeps its old colour after a theme change (a bug in the original, kept).
 */
function speakerImage(size: number): ImageName {
  const htcpNum = loadPref(ID, "htcpID", "--") === "1" ? 2 : 1
  return `speaker_${size}_${htcpNum}.png` as ImageName
}

/** eqView: the gold plate, 353x219 (the declared 372x348 view is mostly transparent). */
export function EqView({ onClose }: { onClose: () => void }) {
  const eq = useEqualizer()
  const theme = useThemeFollower(500) // timerInterval="500" onTimer="htcpEq()"
  const c = theme.color
  const [speakerImg, setSpeakerImg] = useState<ImageName>(() => speakerImage(eq.speakerSize))
  // onLoadEq() -> setSrsOn() / setSrsOff('0'): the labels dim to 70 (speaker) and 100 (labels).
  const speakerText = useAlphaBlend(eq.enhancedAudio ? 255 : 70)
  const labelTruBass = useAlphaBlend(eq.enhancedAudio ? 255 : 100)
  const labelWow = useAlphaBlend(eq.enhancedAudio ? 255 : 100)
  const [balanceTip, setBalanceTip] = useState("Balance")

  const setSrsOn = () => {
    eq.setEnhancedAudio(true)
    speakerText.alphaBlendTo(255, 300)
    labelTruBass.alphaBlendTo(255, 300)
    labelWow.alphaBlendTo(255, 300)
  }
  const setSrsOff = (speed: number) => {
    eq.setEnhancedAudio(false)
    speakerText.alphaBlendTo(70, speed)
    labelTruBass.alphaBlendTo(100, speed)
    labelWow.alphaBlendTo(100, speed)
  }
  // toggleSpeaker(): 0 -> 1 -> 2 -> 0, then setSpeaker().
  const toggleSpeaker = () => {
    const next = (eq.speakerSize + 1) % 3
    eq.nextSpeaker()
    setSpeakerImg(speakerImage(next))
  }

  const srs = eq.enhancedAudio
  const thumb = themed("eq_thumb", c)

  return (
    <div style={{ position: "relative", width: 353, height: 219 }}>
      <Layer z={1} img={I["eq_back_1.png"]} shaped />
      <Layer z={2} img={I["eq_back_2.png"]} opacity={theme.opacity} fadeMs={theme.fadeMs} passThrough />

      {/* eqBackGroup1 */}
      <Layer z={10} w={353} h={219}>
        {/* #0066ff, the third pill ("-|-"), has art but no buttonelement: a dead button. In the
            shared template it was the skin-sounds toggle, and this skin has no sounds. */}
        <ButtonGroup
          x={39}
          y={21}
          img={themed("eq_set_no", c)}
          hover={themed("eq_set_hov", c)}
          down={themed("eq_set_do", c)}
          map={M["eq_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Reset Equalizer",
              onClick: () => {
                eq.reset()
                eq.setBalance(0)
                setBalanceTip("Balance")
              },
            },
            {
              color: "0033ff",
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: () => eq.setCrossFade(!eq.crossFade),
            },
            { color: "0099ff", tooltip: "Close", onClick: onClose },
            { color: "00ccff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
            { color: "00ffff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
          ]}
        />

        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={42 + i * 16}
            y={65}
            w={17}
            h={113}
            direction="vertical"
            thumb={thumb}
            borderSize={9}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        {srs && (
          <>
            <Slider
              x={220}
              y={65}
              z={3}
              w={98}
              h={18}
              thumb={thumb}
              borderSize={9}
              min={0}
              max={100}
              value={eq.wowLevel}
              onChange={eq.setWowLevel}
              tooltip="WOW Effect"
            />
            <Slider
              x={220}
              y={104}
              z={3}
              w={98}
              h={18}
              thumb={thumb}
              borderSize={9}
              min={0}
              max={100}
              value={eq.truBassLevel}
              onChange={eq.setTruBassLevel}
              tooltip="TruBass"
            />
          </>
        )}
        <Slider
          x={220}
          y={145}
          w={98}
          h={18}
          thumb={thumb}
          borderSize={9}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            eq.setBalance(v)
            setBalanceTip(String(Math.round(v))) // updateBalToolTip()
          }}
          onCommit={() => setBalanceTip("Balance")}
          tooltip={balanceTip}
        />

        <ImageButton
          x={44}
          y={178}
          img={themed("eq_speaker_no", c)}
          hover={themed("eq_speaker_hov", c)}
          down={themed("eq_speaker_do", c)}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={toggleSpeaker}
        />
        <ImageButton
          x={214}
          y={178}
          img={themed("eq_srs_no", c)}
          hover={themed("eq_srs_hov", c)}
          down={themed("eq_srs_do", c)}
          isDown={srs}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => (srs ? setSrsOff(300) : setSrsOn())} // setSrsEffect()
        />

        {/* Disabled buttons used as labels */}
        <Layer
          x={70}
          y={182}
          img={I[speakerImg]}
          opacity={speakerText.opacity}
          fadeMs={speakerText.fadeMs}
          title={SPEAKER_NAMES[eq.speakerSize]}
        />
        <Layer x={235} y={53} img={themed("wow_text", c)} opacity={labelWow.opacity} fadeMs={labelWow.fadeMs} passThrough />
        <Layer
          x={244}
          y={90}
          img={themed("trubass_text", c)}
          opacity={labelTruBass.opacity}
          fadeMs={labelTruBass.fadeMs}
          passThrough
        />

        {/* eqPresetText twice (same id): black at (74,48) over a gold copy at (75,49) */}
        <SkinText
          x={74}
          y={48}
          w={100}
          value={eq.presetTitle}
          font="Tahoma"
          sizePt={8}
          bold
          color="#000000"
          shadow="#CEBB82"
          align="center"
          passThrough
        />
      </Layer>
    </div>
  )
}
