"use client"

// The Last Samurai's metadata, playlist, visualization and equalizer windows (samurai_e.wms
// metaView, plView, visView, eqView), plus the album window (not in the original).

import { useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { EQ_PRESETS, useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { remoteCall, useSaveViewSize } from "@/components/wmp/tsf"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"
import { ID, resizeImage, StyledFrame, useFrameStyle, type FrameStyle } from "./frame"

const I = assets.images
const M = assets.maps

const GOLD = "#d9c25a"

/* ------------------------------------------------------------------------------------------ */
/* Metadata window                                                                            */
/* ------------------------------------------------------------------------------------------ */

/**
 * metaView (138x150): the komainu crest. The main window has no display of its own, so this is
 * where the track and time show, and where a click on the track toggles the album window (an
 * addition, through its own mailbox).
 */
export function MetaView({ album }: { album: boolean }) {
  const player = usePlayer()
  const author = player.current?.artist.name ?? ""
  const name = player.current?.song.title ?? ""
  const count = player.playlist?.album.songs.length ?? 0

  // updateMetadata('status') (js:207-245): only with media open, "<status> - <author> - <name>".
  const statusForm = () => {
    let v = player.status
    if (v !== "") v += " - "
    return v + (author !== "" ? `${author} - ` : "") + name
  }
  // metaStartUp() runs the 'status' form once.
  const [metadata, setMetadata] = useState(() => (player.mediaOpen ? statusForm() : ""))

  // The player events, as "adjust state when a prop changes" (status_onChange and
  // currentPlaylist_onChange). The playlist event comes first, so when both fire together the
  // status form wins.
  const [seen, setSeen] = useState({ playlist: player.playlist, status: player.status })
  if (seen.playlist !== player.playlist || seen.status !== player.status) {
    setSeen({ playlist: player.playlist, status: player.status })
    let v = metadata
    if (seen.playlist !== player.playlist && count !== 0) {
      // updateMetadata('playlist'): with media open the text isn't reset, so the new name is
      // appended to whatever was there (the original's bug, kept).
      if (!player.mediaOpen) v = author !== "" ? `${author} - ` : ""
      v += name
    }
    if (seen.status !== player.status && player.mediaOpen) v = statusForm()
    if (v !== metadata) setMetadata(v)
  }

  const stopAvailable = player.playState === "playing" || player.playState === "paused" || player.playState === "buffering"

  return (
    <div style={{ position: "relative", width: 138, height: 150 }}>
      <Layer img={I["meta_back.png"]} shaped>
        <SkinText
          x={23}
          y={84}
          w={95}
          h={30}
          value={metadata}
          font="Arial"
          sizePt={8}
          color={GOLD}
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => remoteCall(ID, "remoteCallAlbum")}
        />
        {/* wmpprop:player.controls.currentPositionString: blank when stopped */}
        <SkinText
          x={20}
          y={100}
          z={2}
          w={101}
          value={stopAvailable ? formatTime(player.position) : ""}
          font="Arial"
          sizePt={11}
          bold
          color={GOLD}
          align="center"
          passThrough
        />
      </Layer>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Framed windows                                                                             */
/* ------------------------------------------------------------------------------------------ */

/** The style-2 round close button (plSet3 / visSet3 / infoSet2). */
export function GoldClose({ w, onClose }: { w: number; onClose: () => void }) {
  return (
    <ImageButton
      x={w - 81}
      y={1}
      z={20}
      img={I["f2_close_no.png"]}
      hover={I["f2_close_hov.png"]}
      down={I["f2_close_do.png"]}
      tooltip="Close"
      onClick={onClose}
    />
  )
}

/** The black inner area (plOutline / visOutline, 39 px in from the frame). */
const inner = (W: number, H: number) =>
  ({ position: "absolute", left: 39, top: 39, zIndex: 22, width: W - 78, height: H - 155, background: "#000" }) as const

/** Pill sets are centred at the top in style 1 (horizontalAlignment="center"). */
const centred = (W: number, img: ImageName) => Math.round((W - I[img].w) / 2)

export function PlaylistView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const style: FrameStyle = useFrameStyle() // timerInterval="500" onTimer="checkPLColor()"
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  const { w: W, h: H } = win

  const shuffle = {
    color: "0000ff",
    down: player.shuffle,
    tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
    onClick: () => player.setShuffle(!player.shuffle),
  }
  const repeat = {
    color: "0033ff",
    down: player.repeat,
    tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
    onClick: () => player.setRepeat(!player.repeat),
  }

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <StyledFrame w={W} h={H} style={style} />

      {style === 1 ? (
        <ButtonGroup
          x={centred(W, "pl_set_no.png")}
          y={9}
          z={20}
          img={I["pl_set_no.png"]}
          hover={I["pl_set_hov.png"]}
          down={I["pl_set_do.png"]}
          map={M["pl_set_map.png"]}
          elements={[shuffle, repeat, { color: "0066ff", tooltip: "Close", onClick: onClose }]}
        />
      ) : (
        <>
          <ButtonGroup
            x={58}
            y={1}
            z={20}
            img={I["pl2_set_no.png"]}
            hover={I["pl2_set_hov.png"]}
            down={I["pl2_set_do.png"]}
            map={M["pl2_set_map.png"]}
            elements={[shuffle, repeat]}
          />
          <GoldClose w={W} onClose={onClose} />
        </>
      )}

      {/* plFrame: playlist1 with its drop-down list selector (here: the library's albums) */}
      <div style={inner(W, H)}>
        <PlaylistControl
          w={W - 78}
          h={H - 155}
          columns={W - 78 > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#000000",
            color: GOLD,
            playingColor: "#ffffff",
            playingBackground: "#891a14",
            selectedBackground: "rgba(217,194,90,0.22)",
            border: "#6b5a24",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <ResizeGrip win={win} x={W - 40} y={H - 116} img={resizeImage(style)} />
    </div>
  )
}

export function VisView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const style = useFrameStyle() // checkVisColor()
  useSaveViewSize(ID, "visWidth", "visHeight", win)
  const { w: W, h: H } = win
  const prev = { color: "0000ff", tooltip: "Previous Visualization", onClick: vis.previous }
  const next = { color: "0033ff", tooltip: "Next Visualization", onClick: vis.next }

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <StyledFrame w={W} h={H} style={style} />

      {style === 1 ? (
        <ButtonGroup
          x={centred(W, "vis_set_no.png")}
          y={9}
          z={20}
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["pl_set_map.png"]}
          elements={[prev, next, { color: "0066ff", tooltip: "Close", onClick: onClose }]}
        />
      ) : (
        <>
          <ButtonGroup
            x={58}
            y={1}
            z={20}
            img={I["vis2_set_no.png"]}
            hover={I["vis2_set_hov.png"]}
            down={I["vis2_set_do.png"]}
            map={M["pl2_set_map.png"]}
            elements={[prev, next]}
          />
          <GoldClose w={W} onClose={onClose} />
        </>
      )}

      {/* visMask: the effect. WMPEFFECTS' default onclick is next(), so a click changes effect. */}
      <div
        style={{ ...inner(W, H), pointerEvents: "auto", cursor: "pointer" }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={vis.next}
      >
        <Visualizer w={W - 78} h={H - 155} preset={vis.index} playing={player.playState === "playing"} />
      </div>

      <ResizeGrip win={win} x={W - 40} y={H - 116} img={resizeImage(style)} />
    </div>
  )
}

/**
 * The album window (the playing album's art and info) on the visualization window's frame, in
 * whichever style the helmet crest picked: its ◀ ▶ (the red pill set, or the gold set beside
 * the round close) flip between the info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const style = useFrameStyle()
  const [page, setPage] = useState<AlbumPage>("info")
  const { w: W, h: H } = win
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  const prev = { color: "0000ff", tooltip: tip, onClick: flip }
  const next = { color: "0033ff", tooltip: tip, onClick: flip }

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <StyledFrame w={W} h={H} style={style} />

      {style === 1 ? (
        <ButtonGroup
          x={centred(W, "vis_set_no.png")}
          y={9}
          z={20}
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["pl_set_map.png"]}
          elements={[prev, next, { color: "0066ff", tooltip: "Close", onClick: onClose }]}
        />
      ) : (
        <>
          <ButtonGroup
            x={58}
            y={1}
            z={20}
            img={I["vis2_set_no.png"]}
            hover={I["vis2_set_hov.png"]}
            down={I["vis2_set_do.png"]}
            map={M["pl2_set_map.png"]}
            elements={[prev, next]}
          />
          <GoldClose w={W} onClose={onClose} />
        </>
      )}

      <div style={{ ...inner(W, H), pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={W - 78}
          h={H - 155}
          page={page}
          onPage={setPage}
          look={{
            background: "#000000",
            color: GOLD,
            accent: "#ffffff",
            muted: "#a08c46",
            border: "#6b5a24",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <ResizeGrip win={win} x={W - 40} y={H - 116} img={resizeImage(style)} />
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* Equalizer                                                                                  */
/* ------------------------------------------------------------------------------------------ */

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
/** The names painted on speaker_N.png. */
const SPEAKER_NAMES = ["Headphones", "Normal Speakers", "Large Speakers"]

/** eqView (282x265): the gold mask with headphones. */
export function EqView({
  onClose,
  skinSounds,
  setSkinSounds,
}: {
  onClose: () => void
  skinSounds: boolean
  setSkinSounds: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const [balanceTip, setBalanceTip] = useState("Balance")
  const srs = eq.enhancedAudio
  // setPresetText(): eq_<eq.currentPreset>.png; the plates run Default..Music 28K, then Custom (21).
  const presetIndex = EQ_PRESETS.findIndex((p) => p.name === eq.presetTitle)
  const presetImg = `eq_${presetIndex < 0 ? 21 : presetIndex}.png` as ImageName
  const thumb2 = { thumb: I["eq_thumb_2.png"], thumbHover: I["eq_thumb_2_hov.png"] }

  return (
    <div style={{ position: "relative", width: 282, height: 265 }}>
      <Layer img={I["eq_back.png"]} shaped>
        {/* Disabled buttons used as labels */}
        <Layer x={112} y={114} img={I[presetImg]} title={eq.presetTitle} />
        <Layer x={158} y={11} img={I[`speaker_${eq.speakerSize}.png` as ImageName]} title={SPEAKER_NAMES[eq.speakerSize] ?? ""} />
        <Layer x={57} y={10} img={I["eq_srs_text.png"]} title="SRS WOW Effects" />
        <Layer x={79} y={132} img={I["eq_misc_text.png"]} passThrough />

        <ButtonGroup
          x={24}
          y={48}
          img={I["eq_set1_no.png"]}
          hover={I["eq_set1_hov.png"]}
          down={I["eq_set1_do.png"]}
          map={M["eq_set1_map.png"]}
          elements={[
            {
              // fxButton: down while skin sounds are off (toggleSkinFx, js:586-594)
              color: "0000ff",
              down: !skinSounds,
              tooltip: skinSounds ? "Turn Off Skin Sounds" : "Turn On Skin Sounds",
              onClick: () => setSkinSounds(!skinSounds),
            },
            {
              color: "0033ff",
              down: eq.crossFade,
              tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
              onClick: () => eq.setCrossFade(!eq.crossFade),
            },
            {
              color: "0066ff",
              down: srs,
              tooltip: srs ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
              onClick: () => eq.setEnhancedAudio(!srs),
            },
          ]}
        />

        <ImageButton
          x={142}
          y={7}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.png"]}
          down={I["eq_speaker_do.png"]}
          disabledImg={I["eq_speaker_dis.png"]}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={eq.nextSpeaker} // toggleSpeaker(): 0 -> 1 -> 2 -> 0
        />

        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={81 + i * 12}
            y={64}
            w={11}
            h={48}
            direction="vertical"
            track={I[`eq_slider_${i + 1}.png` as ImageName]}
            thumb={I["eq_thumb.png"]}
            borderSize={2}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <ButtonGroup
          x={79}
          y={114}
          img={I["eq_nav_no.png"]}
          hover={I["eq_nav_hov.png"]}
          down={I["eq_nav_do.png"]}
          map={M["eq_nav_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Previous Equalizer Preset", onClick: eq.previousPreset },
            { color: "0033ff", tooltip: "Next Equalizer Preset", onClick: eq.nextPreset },
          ]}
        />

        <Slider
          x={142}
          y={134}
          w={56}
          h={6}
          {...thumb2}
          borderSize={10}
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
        <Slider
          x={142}
          y={146}
          w={56}
          h={6}
          {...thumb2}
          borderSize={10}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          enabled={srs}
          tooltip="WOW Effect"
        />
        <Slider
          x={142}
          y={158}
          w={56}
          h={6}
          {...thumb2}
          borderSize={10}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          enabled={srs}
          tooltip="TruBass"
        />

        <ButtonGroup
          x={227}
          y={68}
          img={I["eq_set2_no.png"]}
          hover={I["eq_set2_hov.png"]}
          down={I["eq_set2_do.png"]}
          map={M["eq_set2_map.png"]}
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
            { color: "0033ff", tooltip: "Close", onClick: onClose },
          ]}
        />
      </Layer>
    </div>
  )
}
