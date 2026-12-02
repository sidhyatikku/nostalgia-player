"use client"

// Batman Begins playlist, visualization and equalizer windows (batman.wms plView / visView /
// eqView), plus the album window (not in the original: the playing album's info and cover). They
// share one rectangular gunmetal frame built from nine bitmap pieces.

import { useEffect, useState, type ReactNode } from "react"
import type { Album, Artist, Song } from "@/lib/music-library"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { savePref, usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider, WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"

const I = assets.images
const M = assets.maps
const ID = assets.id

/**
 * This port's <slider slide="false">s (once a local FillSlider): no background, sized by the
 * foreground, which is revealed in place from the min end to the thumb centre (its edge rounded
 * from the max end); the thumb is centred unrounded by the image shown; no arrow keys; a press
 * drags whatever the range.
 */
const FILL_SLIDER = {
  snap: "none",
  fillSnap: "max",
  keys: "none",
  dragEmptyRange: true,
  tiled: false,
  slide: false,
} as const

type SoundName = keyof typeof assets.sounds
type PlaySound = (name: SoundName) => void

const AMBER = "#F59D05"
const AMBER_DIM = "#7E5207"

/** The shared frame: corners, tiled edges, the engraved title, the × button and (optionally) a grip. */
export function Frame({
  w,
  h,
  win,
  onClose,
  children,
}: {
  w: number
  h: number
  /** Resizable windows get the bottom-right grip (pl / vis). */
  win?: WindowApi
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <Layer z={5} img={I["f_top_left.png"]} />
      <Layer y={115} z={4} w={171} h={h - 226} img={I["f_left_tile.png"]} tiled />
      <Layer y={h - 111} z={5} img={I["f_bot_left.png"]} />
      <Layer x={171} y={h - 111} z={4} w={w - 350} h={111} img={I["f_bot_tile.png"]} tiled />
      <Layer x={w - 179} y={h - 111} z={5} img={I["f_bot_right.png"]} />
      <Layer x={w - 179} y={115} z={4} w={179} h={h - 226} img={I["f_right_tile.png"]} tiled />
      <Layer x={w - 179} z={5} img={I["f_top_right.png"]} />
      <Layer x={171} z={5} w={w - 350} h={128} img={I["f_top_tile.png"]} tiled />
      {/* "BATMAN BEGINS" engraving: horizontalAlignment="center" */}
      <Layer x={Math.round((w - 146) / 2)} y={8} z={10} img={I["f_top_center.png"]} />

      <ImageButton
        x={w - 65}
        y={0}
        z={20}
        img={I["f_close_no.png"]}
        hover={I["f_close_hov.png"]}
        down={I["f_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />

      {children}

      {win && (
        <>
          <Layer x={w - 45} y={h - 27} z={20} img={I["f_resize.png"]} passThrough />
          <div
            title="Resize"
            tabIndex={0}
            className="wmp-focus"
            onPointerDown={win.startResize}
            onKeyDown={(e) => {
              // onViewResize(): arrow keys resize by 20 px.
              if (e.key === "ArrowLeft") win.resizeBy(-20, 0)
              if (e.key === "ArrowRight") win.resizeBy(20, 0)
              if (e.key === "ArrowUp") win.resizeBy(0, -20)
              if (e.key === "ArrowDown") win.resizeBy(0, 20)
            }}
            style={{
              position: "absolute",
              left: w - 45,
              top: h - 27,
              width: 45,
              height: 27,
              zIndex: 21,
              clipPath: I["f_resize.png"].region ? `path('${I["f_resize.png"].region}')` : undefined,
              cursor: "nwse-resize",
              pointerEvents: "auto",
              touchAction: "none",
            }}
          />
        </>
      )}
    </div>
  )
}

/** onLoadPl/onLoadVis autoSizeView() + onClosePl/onCloseVis saveViewSize(): sizes persist. */
function useSavedSize(win: WindowApi, wKey: string, hKey: string) {
  useEffect(() => {
    savePref(ID, wKey, String(win.w))
    savePref(ID, hKey, String(win.h))
  }, [win.w, win.h, wKey, hKey])
}

// ---------------------------------------------------------------------------------------------
// Playlist

type LibraryItem =
  | { kind: "now"; label: string }
  | { kind: "album"; label: string; artist: Artist; album: Album }
  | { kind: "song"; label: string; artist: Artist; album: Album; song: Song; index: number }

/** onMlSearch(): every track whose artist, title or album contains the text. */
function searchLibrary(library: Artist[], text: string): LibraryItem[] {
  const q = text.toUpperCase()
  const out: LibraryItem[] = []
  for (const artist of library)
    for (const album of artist.albums)
      album.songs.forEach((song, index) => {
        if ([artist.name, song.title, album.name].some((s) => s.toUpperCase().includes(q)))
          out.push({ kind: "song", label: `${artist.name} - ${song.title}`, artist, album, song, index })
      })
  return out
}

const SEARCH_HINT = "Search..."

export function PlaylistView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const player = usePlayer()
  const { w, h } = win
  useSavedSize(win, "plWidth", "plHeight")
  const [search, setSearch] = useState(SEARCH_HINT)
  const [results, setResults] = useState<LibraryItem[] | null>(null)
  const [selected, setSelected] = useState(0)

  // fillListBox(): "Now Playing", then the library (WMP listed its playlists here).
  const library: LibraryItem[] = [
    { kind: "now", label: "Now Playing" },
    ...player.library.flatMap((artist) =>
      artist.albums.map((album) => ({ kind: "album" as const, label: `${artist.name} - ${album.name}`, artist, album })),
    ),
  ]
  const items = results ?? library
  const current = items[selected] ?? items[0]

  const onMlSearch = (value: string) => {
    if (value === "" || value === SEARCH_HINT) return
    setResults(searchLibrary(player.library, value))
    setSelected(0)
  }
  // playSelPlaylist(): double-click plays the chosen list (or track) and reselects "Now Playing".
  const play = (item: LibraryItem) => {
    if (item.kind === "now") player.play()
    else if (item.kind === "album") {
      player.playAlbum(item.artist, item.album, 0)
      setSelected(0)
    } else player.playAlbum(item.artist, item.album, item.index)
  }
  const searchEnabled = search !== "" && search !== SEARCH_HINT

  // updatePlInfo(): "<count> Items in <list>". The original's size readout (total MB) has no
  // equivalent for streamed tracks, so plCountText stays empty.
  const count = results
    ? results.length
    : current?.kind === "album"
      ? current.album.songs.length
      : (player.playlist?.album.songs.length ?? 0)
  const listName = results ? "Search Results" : (current?.label ?? "")

  return (
    <Frame w={w} h={h} win={win} onClose={onClose}>
      <Layer x={27} y={h - 45} z={7} img={I["pl_left.png"]} />
      <Layer x={181} y={h - 45} z={6} w={w - 229 - 181} h={18} img={I["pl_mid.png"]} tiled />
      <Layer x={w - 229} y={h - 45} z={7} img={I["pl_right.png"]} />
      <Layer x={w - 200} y={23} z={7} img={I["pl_top_right.png"]} />
      <Layer x={w - 200} y={86} z={6} w={175} h={h - 82 - 86} img={I["pl_right_tile.png"]} tiled />
      <Layer x={w - 200} y={h - 82} z={7} img={I["pl_bot_right.png"]} />

      <ButtonGroup
        x={42}
        y={0}
        z={20}
        img={I["pl_set_no.png"]}
        hover={I["pl_set_hov.png"]}
        down={I["pl_set_do.png"]}
        map={M["pl_set_map.png"]}
        elements={[
          {
            color: "0000ff",
            down: player.shuffle,
            tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
            onClick: () => {
              playSound("button.wav")
              player.setShuffle(!player.shuffle)
            },
          },
          {
            color: "0033ff",
            down: player.repeat,
            tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
            onClick: () => {
              playSound("button.wav")
              player.setRepeat(!player.repeat)
            },
          },
          // #0066ff "Rip Audio CD" (CD rip mode) is left out: there are no CDs here.
        ]}
      />

      {/* plFrame: the playlist (and the music library's album browser) */}
      <div
        style={{
          position: "absolute",
          left: 28,
          top: 27,
          width: w - 205,
          height: h - 72,
          zIndex: 8,
          background: "#000",
          pointerEvents: "auto",
        }}
      >
        <PlaylistControl
          w={w - 205}
          h={h - 72}
          columns={w - 205 > 420 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
          look={{
            background: "#07070A",
            color: AMBER,
            playingColor: "#000000",
            playingBackground: AMBER,
            selectedBackground: "#2E2E2E",
            border: "#3a2a0c",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      {/* Search Media Library */}
      <div style={{ position: "absolute", left: w - 169, top: 31, width: 137, height: 19, zIndex: 25 }}>
        <input
          aria-label="Search Media Library"
          value={search}
          maxLength={300}
          spellCheck={false}
          onPointerDown={(e) => e.stopPropagation()}
          onFocus={() => search === SEARCH_HINT && setSearch("")}
          onBlur={() => search === "" && setSearch(SEARCH_HINT)}
          onChange={(e) => {
            setSearch(e.target.value)
            if (e.target.value === "") setResults(null)
          }}
          onKeyUp={(e) => {
            if (e.key === "Enter") onMlSearch(search)
          }}
          style={{
            position: "absolute",
            left: 4,
            top: 2,
            width: 109,
            height: 14,
            padding: 0,
            border: "none",
            outline: "none",
            background: "#121218",
            color: AMBER,
            fontFamily: "Verdana, Tahoma, sans-serif",
            fontSize: 11,
            pointerEvents: "auto",
          }}
        />
        <ImageButton
          x={120}
          y={0}
          img={I["pl_search_no.png"]}
          hover={I["pl_search_hov.png"]}
          down={I["pl_search_do.png"]}
          enabled={searchEnabled}
          tooltip="Search Media Library"
          onClick={() => {
            playSound("button.wav")
            onMlSearch(search)
          }}
        />
      </div>

      <SkinText
        x={w - 155}
        y={58}
        z={25}
        w={109}
        value={results ? "Search Results" : "Media Library"}
        font="Tahoma"
        sizePt={8}
        bold
        color={AMBER}
        align="center"
        passThrough
      />

      {/* plListBox1 */}
      <div
        role="listbox"
        aria-label="Media Library"
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          left: w - 173,
          top: 78,
          width: 146,
          maxHeight: h - 106,
          zIndex: 25,
          overflowY: "auto",
          overflowX: "hidden",
          background: "#07070A",
          color: AMBER,
          fontFamily: "Arial, sans-serif",
          fontSize: 11,
          scrollbarWidth: "thin",
          scrollbarColor: `${AMBER} #07070A`,
          pointerEvents: "auto",
          userSelect: "none",
        }}
      >
        {items.map((item, i) => (
          <div
            key={`${item.label}-${i}`}
            role="option"
            aria-selected={i === selected}
            tabIndex={0}
            title={item.kind === "now" ? "Now Playing (double-click to play)" : `${item.label} (double-click to play)`}
            onClick={() => setSelected(i)}
            onDoubleClick={() => play(item)}
            onPointerUp={(e) => {
              if (e.pointerType === "touch") play(item)
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") play(item)
            }}
            style={{
              height: 14,
              lineHeight: "14px",
              padding: "0 3px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              outline: "none",
              background: i === selected ? AMBER : undefined,
              color: i === selected ? "#07070A" : undefined,
            }}
          >
            {item.label}
          </div>
        ))}
        {results && results.length === 0 && <div style={{ padding: "0 3px", opacity: 0.7 }}>No matches</div>}
      </div>

      <SkinText x={31} y={h - 42} z={20} w={w - 267} value={`${count} Items in ${listName}`} font="Verdana" sizePt={8} color={AMBER} passThrough />
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------
// Visualization

type Fade = { alpha: number; ms: number }

const STAR_VALUES = ["10", "40", "60", "80", "99"] as const

export function VisView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const player = usePlayer()
  const vis = useVisPreset()
  const { w, h } = win
  useSavedSize(win, "visWidth", "visHeight")
  const fw = w - 58
  const fh = h - 57
  const [meta, setMeta] = useState<Fade>({ alpha: 1, ms: 0 })
  const [name, setName] = useState<Fade>({ alpha: 0, ms: 0 })
  const song = player.current?.song
  // The player has no UserRating, so ratings are kept per track in the skin's preferences.
  const [rating, setRating] = usePref(ID, `rating:${song?.id ?? "-"}`, "0")
  const [ratedId, setRatedId] = useState<string | null>(null)

  const showVisElements = () => meta.alpha !== 1 && setMeta({ alpha: 1, ms: 200 })
  const hideVisElements = () => {
    if (!player.mediaOpen) return
    setMeta({ alpha: 0, ms: 400 })
  }
  const showVisEffectsText = () => name.alpha !== 1 && setName({ alpha: 1, ms: 200 })
  const hideVisEffectsText = () => setName({ alpha: 0, ms: 500 })

  // getVisRating(): WMP's 0..99 rating -> stars (Math.round(r * 0.05)).
  const stars = Math.round(Number(rating) * 0.05)
  const rateText = !song ? "" : ratedId === song.id ? "Rated" : stars === 0 ? "Rate Song" : "Rating"
  const rateSong = (value: string) => {
    if (!song) return
    setRating(value)
    setRatedId(song.id)
  }

  const textStyle = { font: "Tahoma", color: AMBER, passThrough: true } as const

  return (
    <Frame w={w} h={h} win={win} onClose={onClose}>
      <div
        onPointerLeave={hideVisEffectsText}
        onBlur={hideVisEffectsText}
        style={{ position: "absolute", left: 0, top: 0, zIndex: 20, pointerEvents: "none" }}
      >
        <ButtonGroup
          x={42}
          y={0}
          img={I["vis_set_no.png"]}
          hover={I["vis_set_hov.png"]}
          down={I["vis_set_do.png"]}
          map={M["vis_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Previous Visualization",
              onHover: showVisEffectsText,
              onClick: () => {
                playSound("button.wav")
                vis.previous()
                showVisEffectsText()
              },
            },
            {
              color: "0033ff",
              tooltip: "Next Visualization",
              onHover: showVisEffectsText,
              onClick: () => {
                playSound("button.wav")
                vis.next()
                showVisEffectsText()
              },
            },
          ]}
        />
      </div>

      {/* visFrame: moving over it brings up the title and rating strip. */}
      <div
        onPointerMove={showVisElements}
        onPointerLeave={hideVisElements}
        style={{
          position: "absolute",
          left: 29,
          top: 28,
          width: fw,
          height: fh,
          zIndex: 22,
          background: "#000",
          pointerEvents: "auto",
          overflow: "hidden",
        }}
      >
        <Visualizer w={fw} h={fh} preset={vis.index} playing={player.playState === "playing"} />

        {/* The overlays are drawn over the visualization (WMP's z-order would bury them). */}
        <Layer w={fw - 100} h={44} z={26} img={I["vis_star_back.png"]} tiled passThrough opacity={meta.alpha} fadeMs={meta.ms}>
          {song ? (
            <>
              <SkinText x={5} y={0} w={fw - 104} value={song.title} sizePt={14} {...textStyle} />
              <SkinText x={5} y={21} w={fw - 104} value={player.current?.artist.name ?? ""} sizePt={12} {...textStyle} />
            </>
          ) : (
            <SkinText x={5} y={0} w={fw - 104} value="There are no items in playlist" sizePt={12} {...textStyle} />
          )}
        </Layer>

        <Layer x={fw - 100} w={100} h={44} z={28} img={I["vis_star_back.png"]} tiled opacity={meta.alpha} fadeMs={meta.ms}>
          {song ? (
            STAR_VALUES.map((value, i) => (
              <div key={value}>
                {/* blankRate (z 31) and, over it, rate (z 33) for the stars already given */}
                <ImageButton
                  x={i * 20}
                  z={31}
                  img={I["vis_star_off.png"]}
                  hover={I["vis_star_on.png"]}
                  tooltip={i ? `${i + 1} Stars` : "1 Star"}
                  onClick={() => rateSong(value)}
                />
                <ImageButton
                  x={i * 20}
                  z={33}
                  img={I["vis_star_on.png"]}
                  hover={I["vis_star_hov.png"]}
                  visible={i < stars}
                  tooltip={i ? `${i + 1} Stars` : "1 Star"}
                  onClick={() => rateSong(value)}
                />
              </div>
            ))
          ) : (
            <Layer x={10} img={I["vis_star_big.png"]} passThrough />
          )}
          <SkinText y={21} w={95} value={rateText} sizePt={12} align="right" {...textStyle} />
        </Layer>

        <Layer y={fh - 20} w={fw} h={20} z={28} img={I["vis_star_back2.png"]} tiled passThrough opacity={name.alpha} fadeMs={name.ms}>
          <SkinText x={4} y={1} value={`${vis.current.effect} - ${vis.current.preset}`} sizePt={12} {...textStyle} />
        </Layer>
      </div>
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------
// Album

export const ALBUM_SIZE = { w: 369, h: 300 }

/**
 * The album window: the visualization window's frame (engraved title, ×, grip) and its ◀ ▶ pair,
 * which here flip between the album info page (first) and the zoomed cover.
 */
export function AlbumView({ win, onClose, playSound }: { win: WindowApi; onClose: () => void; playSound: PlaySound }) {
  const { w, h } = win
  const fw = w - 58
  const fh = h - 57
  const [page, setPage] = useState<AlbumPage>("info")
  const tip = page === "art" ? "Album Info" : "Album Art"
  const flip = () => {
    playSound("button.wav")
    setPage((p) => (p === "art" ? "info" : "art"))
  }

  return (
    <Frame w={w} h={h} win={win} onClose={onClose}>
      <ButtonGroup
        x={42}
        y={0}
        z={20}
        img={I["vis_set_no.png"]}
        hover={I["vis_set_hov.png"]}
        down={I["vis_set_do.png"]}
        map={M["vis_set_map.png"]}
        elements={[
          { color: "0000ff", tooltip: tip, onClick: flip },
          { color: "0033ff", tooltip: tip, onClick: flip },
        ]}
      />
      <div
        style={{
          position: "absolute",
          left: 29,
          top: 28,
          width: fw,
          height: fh,
          zIndex: 22,
          background: "#07070A",
          pointerEvents: "auto",
          overflow: "hidden",
        }}
      >
        <AlbumInfoPanel
          w={fw}
          h={fh}
          page={page}
          onPage={setPage}
          look={{
            // The playlist's amber on near-black, with its dark amber rules.
            background: "#07070A",
            color: "#F0DCB4",
            accent: AMBER,
            muted: "#B0802A",
            border: "#3a2a0c",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>
    </Frame>
  )
}

// ---------------------------------------------------------------------------------------------
// Equalizer

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]
export const EQ_W = 389
export const EQ_H = 239

export function EqView({
  onClose,
  playSound,
  skinSounds,
  setSkinSounds,
}: {
  onClose: () => void
  playSound: PlaySound
  skinSounds: boolean
  setSkinSounds: (on: boolean) => void
}) {
  const eq = useEqualizer()
  const [balDrag, setBalDrag] = useState(false)
  const srs = eq.enhancedAudio
  const srsColor = srs ? AMBER : AMBER_DIM
  const label = (x: number, y: number, value: string, w: number, align: "left" | "center", color = AMBER) => (
    <SkinText x={x} y={y} w={w} value={value} font="Arial" sizePt={8} bold color={color} align={align} passThrough />
  )
  const click = (fn: () => void) => () => {
    playSound("button.wav")
    fn()
  }

  return (
    <Frame w={EQ_W} h={EQ_H} onClose={onClose}>
      <Layer x={27} y={26} z={10} img={I["eq_back.png"]} shaped>
        <ImageButton
          x={7}
          y={4}
          img={I["eq_prev_no.png"]}
          hover={I["eq_prev_hov.png"]}
          down={I["eq_prev_do.png"]}
          tooltip="Previous Equalizer Preset"
          onClick={click(eq.previousPreset)}
        />
        <ImageButton
          x={157}
          y={4}
          img={I["eq_next_no.png"]}
          hover={I["eq_next_hov.png"]}
          down={I["eq_next_do.png"]}
          tooltip="Next Equalizer Preset"
          onClick={click(eq.nextPreset)}
        />

        {eq.gains.map((g, i) => (
          <WmpSlider
            key={i}
            x={21 + i * 14}
            y={23}
            direction="vertical"
            {...FILL_SLIDER}
            foreground={I[`eq_slider_${i + 1}.png` as ImageName]}
            foregroundHover={I[`eq_slider_${i + 1}_hov.png` as ImageName]}
            thumb={I["eq_thumb.png"]}
            borderSize={2}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip={EQ_BANDS[i]}
          />
        ))}

        <Slider
          x={196}
          y={25}
          w={127}
          h={13}
          thumb={I["bal_thumb.png"]}
          thumbHover={I["bal_thumb_hov.png"]}
          borderSize={8}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={(v) => {
            setBalDrag(true)
            eq.setBalance(v)
          }}
          onCommit={() => setBalDrag(false)}
          tooltip={(v) => (balDrag ? String(Math.round(v)) : "Balance")}
        />

        <ImageButton
          x={198}
          y={56}
          img={I["eq_reset_no.png"]}
          hover={I["eq_reset_hov.png"]}
          down={I["eq_reset_do.png"]}
          tooltip="Reset Equalizer"
          onClick={click(() => {
            eq.reset()
            eq.setBalance(0)
          })}
        />
        {/* Hidden skin-sound switch; it clicks before toggling, so switching sounds on is silent. */}
        <ImageButton
          x={249}
          y={56}
          img={I["eq_fx_no.png"]}
          hover={I["eq_fx_hov.png"]}
          down={I["eq_fx_do.png"]}
          isDown={!skinSounds}
          tooltip="Turn Off Skin Sounds"
          downTooltip="Turn On Skin Sounds"
          onClick={click(() => setSkinSounds(!skinSounds))}
        />
        <ImageButton
          x={300}
          y={56}
          img={I["eq_xfade_no.png"]}
          hover={I["eq_xfade_hov.png"]}
          down={I["eq_xfade_do.png"]}
          isDown={eq.crossFade}
          tooltip="Turn On Crossfading"
          downTooltip="Turn Off Crossfading"
          onClick={click(() => eq.setCrossFade(!eq.crossFade))}
        />

        <ImageButton
          x={199}
          y={98}
          img={I["eq_srs_no.png"]}
          hover={I["eq_srs_hov.png"]}
          down={I["eq_srs_do.png"]}
          isDown={srs}
          tooltip="Turn On SRS WOW Effects"
          downTooltip="Turn Off SRS WOW Effects"
          onClick={click(() => eq.setEnhancedAudio(!srs))}
        />
        <ImageButton
          x={199}
          y={126}
          img={I["eq_speaker_no.png"]}
          hover={I["eq_speaker_hov.png"]}
          down={I["eq_speaker_do.png"]}
          disabledImg={I["eq_speaker_dis.png"]}
          enabled={srs}
          tooltip="Next Speaker Size"
          onClick={click(eq.nextSpeaker)}
        />

        {/* setSrsOn()/setSrsOff(): the TruBass and WOW sliders disappear while SRS is off. */}
        <WmpSlider
          x={53}
          y={168}
          z={3}
          {...FILL_SLIDER}
          foreground={I["srs_slider.png"]}
          foregroundHover={I["srs_slider_hov.png"]}
          thumb={I["srs_thumb.png"]}
          borderSize={3}
          min={0}
          max={100}
          value={eq.truBassLevel}
          onChange={eq.setTruBassLevel}
          visible={srs}
          tooltip="TruBass"
        />
        <WmpSlider
          x={223}
          y={168}
          z={3}
          {...FILL_SLIDER}
          foreground={I["srs_slider.png"]}
          foregroundHover={I["srs_slider_hov.png"]}
          thumb={I["srs_thumb.png"]}
          borderSize={3}
          min={0}
          max={100}
          value={eq.wowLevel}
          onChange={eq.setWowLevel}
          visible={srs}
          tooltip="WOW Effect"
        />

        {label(47, 7, eq.presetTitle, 80, "center")}
        {label(0, 167, "TruBass", 55, "center", srsColor)}
        {label(185, 167, "WOW", 40, "center", srsColor)}
        {label(228, 9, "Balance", 66, "center")}
        {label(232, 102, "SRS WOW Effects", 101, "left", srsColor)}
        {label(232, 130, eq.speakerName, 101, "left", srsColor)}
      </Layer>
    </Frame>
  )
}
