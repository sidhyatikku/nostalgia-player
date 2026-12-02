"use client"

// Lord of the Rings: The Battle for Middle-earth playlist, visualization and equalizer windows
// (lotr.wms plView, visView, eqView), plus the album window (not in the original). The playlist,
// vis and album windows are 8-piece stone frames that stretch with the window; the EQ is one
// fixed plate.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useAlphaBlend } from "@/components/wmp/motion"
import { PlaylistControl } from "@/components/wmp/playlist"
import { useBoolPref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { LibraryPanel, useSaveViewSize, VisScreen } from "@/components/wmp/tsf"
import { useVisPreset } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"

const I = assets.images
const M = assets.maps
const ID = assets.id

/* ------------------------------------------------------------------------------------------ */
/* Frames                                                                                     */
/* ------------------------------------------------------------------------------------------ */

type Piece = { name: ImageName; x: number; y: number; w?: number; h?: number; z: number; tiled?: boolean }

/**
 * The vis / info (and upgrade) frame, wms:284-291: corners at zIndex 5, tiles at 4, each tile
 * keeping its design-size distance from the far edge (verticalAlignment/horizontalAlignment
 * "stretch").
 */
export function fPieces(W: number, H: number, topRight: "f_top_right.png" | "i_top_right.png"): Piece[] {
  return [
    { name: "f_top_left.png", x: 0, y: 0, z: 5 },
    { name: "f_left_tile.png", x: 0, y: 146, w: 198, h: H - 280, z: 4, tiled: true },
    { name: "f_bot_left.png", x: 0, y: H - 134, z: 5 },
    { name: "f_bot_tile.png", x: 198, y: H - 134, w: W - 395, h: 134, z: 4, tiled: true },
    { name: "f_bot_right.png", x: W - 197, y: H - 134, z: 5 },
    { name: "f_right_tile.png", x: W - 197, y: 146, w: 197, h: H - 280, z: 4, tiled: true },
    { name: topRight, x: W - 197, y: 0, z: 5 },
    { name: "f_top_tile.png", x: 198, y: 0, w: W - 395, h: 151, z: 4, tiled: true },
  ]
}

/** The playlist frame, wms:136-143. */
function plPieces(W: number, H: number): Piece[] {
  return [
    { name: "pl_top_left.png", x: 0, y: 0, z: 5 },
    { name: "pl_left_tile.png", x: 0, y: 237, w: 298, h: H - 341, z: 4, tiled: true },
    { name: "pl_bot_left.png", x: 0, y: H - 104, z: 5 },
    { name: "pl_bot_tile.png", x: 298, y: H - 104, w: W - 595, h: 104, z: 4, tiled: true },
    { name: "pl_bot_right.png", x: W - 297, y: H - 166, z: 5 },
    { name: "pl_right_tile.png", x: W - 297, y: 170, w: 297, h: H - 336, z: 4, tiled: true },
    { name: "pl_top_right.png", x: W - 297, y: 0, z: 5 },
    { name: "pl_top_tile.png", x: 298, y: 0, w: W - 595, h: 241, z: 4, tiled: true },
  ]
}

export function Frame({ pieces }: { pieces: Piece[] }) {
  return (
    <>
      {pieces
        .filter((p) => (p.w ?? 1) > 0 && (p.h ?? 1) > 0)
        .map((p) => (
          <Layer key={p.name} x={p.x} y={p.y} z={p.z} w={p.w} h={p.h} img={I[p.name]} tiled={p.tiled} shaped={!p.tiled} />
        ))}
    </>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Playlist                                                                                   */
/* ------------------------------------------------------------------------------------------ */

/**
 * plView (642x350 minimum, resizable, size remembered). The playlist area hosts the music
 * library; the left column keeps the original album-art box, search box and listbox.
 */
export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const [plKey, setPlKey] = useState(0)
  // updateAlbumArt() / toggleAlbumArt() (js:788-827): pref albumArt, off until first turned on.
  const [albumArt, setAlbumArt] = useBoolPref(ID, "albumArt", false)
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  const { w: W, h: H } = win
  const count = player.playlist?.album.songs.length ?? 0
  const cover = player.current?.album.coverUrl ?? player.playlist?.album.coverUrl

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <Frame pieces={plPieces(W, H)} />

      <ButtonGroup
        x={W - 134}
        y={27}
        z={20}
        img={I["pl_set_no.png"]}
        hover={I["pl_set_hov.gif"]}
        down={I["pl_set_do.png"]}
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
          {
            color: "0066ff",
            down: albumArt,
            tooltip: albumArt ? "Hide album art" : "Show album art",
            onClick: () => setAlbumArt(!albumArt),
          },
          // #0099ff, "Rip Audio CD" (loadCopyPlaylist): CD ripping has no web equivalent, so
          // the pill keeps its art but has no element.
          { color: "00ccff", tooltip: "Close", onClick: onClose },
        ]}
      />

      {/* plAlbumArt: WMPImage_AlbumArtLarge, stretched over the painted BFME logo box */}
      {albumArt && cover && (
        <div
          role="img"
          aria-label="Album art"
          style={{
            position: "absolute",
            left: 20,
            top: 34,
            width: 130,
            height: 130,
            zIndex: 20,
            backgroundImage: `url(${cover})`,
            backgroundSize: "100% 100%",
            pointerEvents: "auto",
          }}
        />
      )}

      {/* plNameText: updatePlInfo() -> "N Items in <listbox item>" (Now Playing after a play) */}
      <SkinText x={174} y={30} z={20} w={260} value={`${count} Items in Now Playing`} font="Verdana" sizePt={8} color="#ffffff" passThrough />

      {/* plFrame: playlist1 (a windowed control, so it draws above the frame art) */}
      <div style={{ position: "absolute", left: 172, top: 50, zIndex: 22, width: W - 202, height: H - 86, background: "#000" }}>
        <PlaylistControl
          key={plKey}
          w={W - 202}
          h={H - 86}
          columns={W - 202 > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            // onLoadPl() over the striped pl_background.png
            background: "#f5f5f5",
            color: "#383632",
            playingColor: "#ffffff",
            playingBackground: "#c85c1f",
            selectedBackground: "#948F87",
            headerBackground: "#e6e3de",
            headerColor: "#383632",
            border: "#b1aea9",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <SkinText x={25} y={209} z={25} w={122} value="Media Library" font="Tahoma" sizePt={8} bold color="#ffffff" align="center" passThrough />
      <LibraryPanel
        search={{ x: 19, y: 185, w: 103, h: 13 }}
        button={{ x: 133, y: 182, img: I["pl_search_no.png"], hover: I["pl_search_hov.gif"], down: I["pl_search_do.png"] }}
        list={{ x: 17, y: 228, w: 137, h: H - 265 }}
        look={{
          background: "#f5f5f5",
          color: "#383632",
          selectedBackground: "#948F87",
          selectedColor: "#101010",
          font: "Arial",
          sizePt: 8,
          searchBackground: "#C1531D",
          searchColor: "#ffffff",
          searchFont: "Verdana",
        }}
        onPlayed={() => setPlKey((k) => k + 1)}
      />

      <ResizeGrip win={win} x={W - 28} y={H - 27} img={I["pl_resize.png"]} />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Visualization                                                                              */
/* ------------------------------------------------------------------------------------------ */

/** visView (402x285 minimum, resizable, size remembered). */
export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const vis = useVisPreset()
  // visName: the effect-name band, alphaBlend="0".
  const visName = useAlphaBlend(0)
  const showVisEffectsText = () => visName.alphaBlendTo(255, 200)
  const hideVisEffectsText = () => visName.alphaBlendTo(0, 500)
  useSaveViewSize(ID, "visWidth", "visHeight", win)
  const { w: W, h: H } = win

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <Frame pieces={fPieces(W, H, "f_top_right.png")} />

      {/* vis_set: hovering or focusing either arrow shows the effect name, leaving or blurring it
          hides it (each arrow's onMouseMove / onMouseOut / onFocus / onBlur; Close has none) */}
      <ButtonGroup
        x={W - 96}
        y={27}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.gif"]}
        down={I["vis_set_do.png"]}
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
          { color: "0066ff", tooltip: "Close", onClick: onClose },
        ]}
      />

      {/* visFrame */}
      <div style={{ position: "absolute", left: 20, top: 49, zIndex: 22, width: W - 49, height: H - 84, background: "#000" }}>
        <VisScreen
          w={W - 49}
          h={H - 84}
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

      <ResizeGrip win={win} x={W - 29} y={H - 31} img={I["f_resize.png"]} />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Album                                                                                      */
/* ------------------------------------------------------------------------------------------ */

/**
 * The album window (the playing album's art and info) on the visualization window's stone
 * frame, its vis_set ◀ ▶ flipping between the info page (first) and the zoomed cover, and ×
 * closing it. The info page takes the playlist's colours.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <Frame pieces={fPieces(W, H, "f_top_right.png")} />

      <ButtonGroup
        x={W - 96}
        y={27}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.gif"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={[
          { color: "0000ff", tooltip: tip, onClick: flip },
          { color: "0033ff", tooltip: tip, onClick: flip },
          { color: "0066ff", tooltip: "Close", onClick: onClose },
        ]}
      />

      <div style={{ position: "absolute", left: 20, top: 49, zIndex: 22, width: W - 49, height: H - 84, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={W - 49}
          h={H - 84}
          page={page}
          onPage={setPage}
          look={{
            background: "#f5f5f5",
            color: "#383632",
            accent: "#c85c1f",
            muted: "#7d7870",
            border: "#b1aea9",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <ResizeGrip win={win} x={W - 29} y={H - 31} img={I["f_resize.png"]} />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Equalizer                                                                                  */
/* ------------------------------------------------------------------------------------------ */

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
/** The sliders' irregular spacing (wms:243-252). */
const EQ_X = [44, 70, 96, 122, 149, 175, 202, 228, 254, 280]
/** The names painted on speaker_N.png. */
const SPEAKER_NAMES = ["Headphones", "Normal Speakers", "Large Speakers"]

/** A disabled button used as a label, faded by setSrsOn() / setSrsOff(). */
function Label({ x, y, img, blend, title }: { x: number; y: number; img: ImageName; blend: { opacity: number; fadeMs: number }; title: string }) {
  return <Layer x={x} y={y} img={I[img]} opacity={blend.opacity} fadeMs={blend.fadeMs} title={title} />
}

/** eqView: the stone plate, 348x263. */
export function EqView({ onClose }: { onClose: () => void }) {
  const eq = useEqualizer()
  // onLoadEq() -> setSrsOn() / setSrsOff('0'): all four labels sit at 100 while SRS is off.
  const initial = eq.enhancedAudio ? 255 : 100
  const speakerText = useAlphaBlend(initial)
  const labelSrs = useAlphaBlend(initial)
  const labelWow = useAlphaBlend(initial)
  const labelTruBass = useAlphaBlend(initial)
  const labels = [speakerText, labelSrs, labelWow, labelTruBass]
  const [balanceTip, setBalanceTip] = useState("Balance")

  const setSrsOn = () => {
    eq.setEnhancedAudio(true)
    labels.forEach((l) => l.alphaBlendTo(255, 300))
  }
  const setSrsOff = (speed: number) => {
    eq.setEnhancedAudio(false)
    labels.forEach((l) => l.alphaBlendTo(100, speed))
  }
  const srs = eq.enhancedAudio

  return (
    <div style={{ position: "relative", width: 348, height: 263 }}>
      <Layer z={1} img={I["eq_back.png"]} shaped />

      <Layer z={10} w={348} h={263}>
        <ButtonGroup
          x={253}
          y={27}
          img={I["eq_set_no.png"]}
          hover={I["eq_set_hov.gif"]}
          down={I["eq_set_do.png"]}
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
            { color: "0066ff", tooltip: "Close", onClick: onClose },
          ]}
        />

        {/* Each band has its own track bitmap (eq_slider_1..10.png). */}
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={EQ_X[i]}
            y={54}
            w={14}
            h={91}
            direction="vertical"
            track={I[`eq_slider_${i + 1}.png` as ImageName]}
            thumb={I["eq_thumb.png"]}
            borderSize={4}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <Slider
          x={49}
          y={152}
          w={92}
          h={12}
          track={I["eq_slider_11.png"]}
          thumb={I["eq_thumb2.png"]}
          borderSize={4}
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
          x={170}
          y={151}
          img={I["eq_prev_no.png"]}
          hover={I["eq_prev_hov.gif"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous Equalizer Preset"
          onClick={eq.previousPreset}
        />
        <ImageButton
          x={295}
          y={151}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.gif"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={eq.nextPreset}
        />
        <SkinText x={198} y={153} w={92} value={eq.presetTitle} font="Tahoma" sizePt={8} color="#ffffff" align="center" passThrough />

        <ImageButton
          x={24}
          y={182}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.gif"]}
          down={I["eq_srs_do.png"]}
          isDown={srs}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={() => (srs ? setSrsOff(300) : setSrsOn())} // setSrsEffect()
        />
        <ImageButton
          x={170}
          y={182}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.gif"]}
          down={I["eq_speaker_do.png"]}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={eq.nextSpeaker} // toggleSpeaker(): 0 -> 1 -> 2 -> 0, then setSpeaker()
        />

        <Slider
          x={49}
          y={206}
          z={3}
          w={92}
          h={12}
          track={I["srs_slider_1.png"]}
          thumb={I["eq_thumb2.png"]}
          borderSize={4}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={srs}
          tooltip="WOW Effect"
        />
        <Slider
          x={199}
          y={206}
          z={3}
          w={92}
          h={12}
          track={I["srs_slider_2.png"]}
          thumb={I["eq_thumb2.png"]}
          borderSize={4}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={srs}
          tooltip="TruBass"
        />

        {/* Disabled buttons used as labels; setSpeaker() picks speaker_<size>.png. */}
        <Label x={209} y={185} img={`speaker_${eq.speakerSize}.png` as ImageName} blend={speakerText} title={SPEAKER_NAMES[eq.speakerSize] ?? ""} />
        <Label x={64} y={185} img="srs_text.png" blend={labelSrs} title="SRS WOW Effect" />
        <Label x={63} y={218} img="wow_text.png" blend={labelWow} title="WOW Effect" />
        <Label x={224} y={218} img="trubass_text.png" blend={labelTruBass} title="TruBass" />
      </Layer>
    </div>
  )
}

