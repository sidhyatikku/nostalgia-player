"use client"

// NVIDIA Reactor playlist mode (nvidia.wms mainModePlaylist): the window grows to at least
// 700x480. Left column: the badge tile (or the playback animation, album art or the cut mini
// visualization), "Search for media...", and the library list. Right: the track grid.
//
// The library list (plListBox1) is where the media library lives: "Now Playing", then every
// artist, drilling down to their albums. Click shows a list in the grid (getSelPlaylist), double
// click plays it (playSelPlaylist). The search box runs onMlSearch() over the whole library.
// CD ripping (the rip button, plListBox2, playlist2) is left out.

import { useMemo, useRef, useState, type ReactNode, type RefObject } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import type { Blend } from "@/components/wmp/motion"
import { Picture } from "@/components/wmp/picture"
import { starsOf, useRatingMap } from "@/components/wmp/ratings"
import { SkinText } from "@/components/wmp/skin-text"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { Album, Artist } from "@/lib/music-library"
import { assets } from "./assets.gen"
import { ModeStrip, ShuffleRepeat } from "./controls"
import type { SoundName } from "./main-view"

const I = assets.images
const M = assets.maps

const SEARCH_PROMPT = "Search for media..."
const ROW = 14 // listSelectSize, and the pl_background2.png stripe height

type GridList = { kind: "now" } | { kind: "album"; a: number; b: number } | { kind: "search"; hits: Hit[] }
type Hit = { a: number; b: number; s: number }
type Row = { artist: Artist; album: Album; s: number }

type PlaylistModeProps = {
  W: number
  H: number
  visible: boolean
  playSound: (name: SoundName) => void
  searchRef: RefObject<HTMLInputElement | null>
  animDown: boolean
  albumArt: boolean
  plVis: boolean
  anims: { playback: Blend; pause: Blend }
  eqElement: GroupElement
  openElement: GroupElement
  actions: {
    togglePlaybackAnim: () => void
    toggleAlbumArt: () => void
    audioModeToggle: () => void
    multiModeToglePl: () => void
    multiModeToggleVis: (shift: boolean) => void
  }
}

export function PlaylistMode({
  W,
  H,
  visible,
  playSound,
  searchRef,
  animDown,
  albumArt,
  plVis,
  anims,
  eqElement,
  openElement,
  actions,
}: PlaylistModeProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const [list, setList] = useState<GridList>({ kind: "now" })
  const [search, setSearch] = useState(SEARCH_PROMPT)
  const shift = useRef(false)

  const PW = W - 78 // mainModePlaylist
  const PH = H - 160
  const lib = player.library

  const rows: Row[] = useMemo(() => {
    if (list.kind === "now") {
      const pl = player.playlist
      return pl
        ? pl.album.songs.map((_, s) => ({
            artist: pl.artist,
            album: pl.album,
            s,
          }))
        : []
    }
    if (list.kind === "album") {
      const artist = lib[list.a]
      const album = artist?.albums[list.b]
      return album ? album.songs.map((_, s) => ({ artist, album, s })) : []
    }
    return list.hits.map((h) => ({
      artist: lib[h.a],
      album: lib[h.a].albums[h.b],
      s: h.s,
    }))
  }, [list, lib, player.playlist])

  /** onMlSearch(): Author, Title, AlbumTitle, AlbumArtist (and Genre) contain the text. */
  const onMlSearch = (value: string) => {
    if (value === "" || value === SEARCH_PROMPT) return
    const q = value.toUpperCase()
    const hits: Hit[] = []
    lib.forEach((artist, a) =>
      artist.albums.forEach((album, b) =>
        album.songs.forEach((song, s) => {
          if (
            artist.name.toUpperCase().includes(q) ||
            song.title.toUpperCase().includes(q) ||
            album.name.toUpperCase().includes(q)
          )
            hits.push({ a, b, s })
        }),
      ),
    )
    setList({ kind: "search", hits })
  }
  const canSearch = search !== "" && search !== SEARCH_PROMPT

  const coverUrl = player.playlist?.album.coverUrl
  const showArt = albumArt && visible

  return (
    <Layer x={34} y={79} z={20} w={Math.max(0, PW)} h={Math.max(0, PH)} visible={visible}>
      {/* Frame: eight slices, passThrough on the left so the controls inside get the mouse. */}
      <Layer z={22} img={I["pl_top_left.png"]} passThrough />
      <Layer y={225} z={21} w={185} h={Math.max(0, PH - 260)} img={I["pl_left_tile.png"]} tiled passThrough />
      <Layer y={PH - 35} z={22} img={I["pl_bot_left.png"]} passThrough />
      <Layer x={253} y={PH - 35} z={21} w={Math.max(0, PW - 304)} h={35} img={I["pl_bot_tile.png"]} tiled />
      <Layer x={PW - 51} y={PH - 35} z={22} img={I["pl_bot_right.png"]} />
      <Layer x={PW - 51} y={39} z={21} w={51} h={Math.max(0, PH - 50)} img={I["pl_right_tile.png"]} tiled />
      <Layer x={PW - 51} z={22} img={I["pl_top_right.png"]} />
      <Layer x={253} z={21} w={Math.max(0, PW - 304)} h={39} img={I["pl_top_tile.png"]} tiled />

      {/* Left toolbar: animation, album art, (rip CD), shuffle, repeat */}
      <Layer x={180} y={5} z={23} w={120} h={22}>
        <ButtonGroup
          z={1}
          img={I["m_set_no.png"]}
          hover={I["m_set_hov.gif"]}
          down={I["m_set_do.png"]}
          hoverDown={I["m_set_hov.gif"]}
          map={M["m_set_map.png"]}
          elements={[
            {
              color: "0000ff",
              down: animDown,
              tooltip: animDown ? "Hide Playback Animation" : "Show Playback Animation",
              onClick: () => {
                playSound("button.wav")
                actions.togglePlaybackAnim()
              },
            },
          ]}
        />
        {/*
          The second m_set group only declares the rip button (its left half, a copy of the
          animation icon, sits under the album-art button), so only that half is drawn. CD
          ripping is left out, so the button is inert.
        */}
        <div
          style={{
            position: "absolute",
            left: 19,
            width: 52,
            height: 22,
            zIndex: 2,
            clipPath: `path('${M["m_set_map.png"].regions["0033ff"]}')`,
          }}
        >
          <ButtonGroup img={I["m_set_no.png"]} map={M["m_set_map.png"]} elements={[{ color: "0033ff", enabled: false }]} />
        </div>
        <ImageButton
          x={26}
          z={3}
          img={I["pl_cd_no.png"]}
          hover={I["pl_cd_hov.gif"]}
          down={I["pl_cd_do.png"]}
          hoverDown={I["pl_cd_hov.gif"]}
          isDown={albumArt}
          tooltip="Show Album Art"
          downTooltip="Hide Album Art"
          onClick={() => {
            playSound("button.wav")
            actions.toggleAlbumArt()
          }}
        />
        <div style={{ position: "absolute", zIndex: 4 }}>
          <ShuffleRepeat x={70} y={0} playSound={playSound} />
        </div>
      </Layer>

      {/* Right toolbar: ♪ audio mode, folder, ✱, ≡, ||| */}
      <Layer y={5} z={23} w={Math.max(0, PW)} h={22}>
        <ImageButton
          x={PW - 82}
          img={I["m_music_no.png"]}
          hover={I["m_music_hov.gif"]}
          down={I["m_music_do.png"]}
          tooltip="Show Audio Mode"
          onClick={() => {
            playSound("win.wav")
            actions.audioModeToggle()
          }}
        />
        <div
          onPointerDownCapture={(e) => (shift.current = e.shiftKey)}
          onPointerUpCapture={(e) => (shift.current = e.shiftKey)}
          onKeyDownCapture={(e) => (shift.current = e.shiftKey)}
        >
          <ModeStrip
            x={PW - 70}
            y={0}
            elements={[
              openElement,
              {
                color: "0033ff",
                down: plVis,
                tooltip: plVis ? "Hide Visualizations" : "Show Visualizations",
                onClick: () => {
                  playSound("button.wav")
                  actions.multiModeToggleVis(shift.current)
                },
              },
              {
                color: "0066ff",
                down: true, // down="wmpprop:playlist1.visible"
                tooltip: "Hide Playlist",
                onClick: () => {
                  playSound("win.wav")
                  actions.multiModeToglePl()
                },
              },
              eqElement,
            ]}
          />
        </div>
      </Layer>

      {/* plExtraInfo / plLibText */}
      <SkinText
        x={290}
        y={9}
        z={25}
        w={Math.max(0, PW - 377)}
        value={`${rows.length} Items / ${PL_SIZE}`}
        font="Tahoma"
        sizePt={7}
        bold
        color="#9DE24F"
        align="center"
        passThrough
      />

      {/* Search */}
      <div
        style={{
          position: "absolute",
          left: 28,
          top: 163,
          width: 130,
          height: 18,
          zIndex: 25,
        }}
      >
        <input
          ref={searchRef}
          aria-label="Search the media library"
          value={search}
          maxLength={300}
          onChange={(e) => setSearch(e.target.value)}
          onFocus={() => search === SEARCH_PROMPT && setSearch("")}
          onBlur={() => search === "" && setSearch(SEARCH_PROMPT)}
          onKeyUp={(e) => {
            if (e.key === "Enter") onMlSearch(search)
          }}
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            top: 1,
            width: 110,
            height: 14,
            padding: "0 2px",
            border: 0,
            outline: "none",
            background: "#fff",
            color: "#000",
            fontFamily: "Tahoma, Verdana, sans-serif",
            fontSize: 11,
            pointerEvents: "auto",
          }}
        />
        <ImageButton
          x={114}
          img={I["pl_search_no.png"]}
          down={I["pl_search_do.png"]}
          enabled={canSearch}
          tooltip="Search Media Library"
          onClick={() => {
            playSound("button.wav")
            onMlSearch(search)
          }}
        />
      </div>

      <LibraryList
        x={27}
        y={215}
        w={127}
        maxH={Math.max(ROW, PH - 236)}
        onShow={setList}
        libText={(t) => (
          <SkinText
            x={40}
            y={196}
            z={25}
            w={97}
            value={t}
            font="Tahoma"
            sizePt={8}
            bold
            color="#9DE24F"
            align="center"
            passThrough
          />
        )}
      />

      {/* plFrame: the grid, a windowed control drawn above the frame art */}
      <div style={{ position: "absolute", left: 178, top: 27, zIndex: 40 }}>
        <TrackGrid w={Math.max(0, W - 259)} h={Math.max(0, H - 214)} rows={rows} />
      </div>

      {/* The tile: glare behind, then the badge, album art and the mini visualization. */}
      <Layer x={21} y={15} z={26} img={I["pl_album_glare.png"]}>
        <Layer z={23} img={I["pl_logo_badge.png"]} />
        {showArt && coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              left: 6,
              top: 3,
              width: 128,
              height: 128,
              zIndex: 24,
              objectFit: "fill",
            }}
          />
        )}
        {plVis && visible && (
          <div
            style={{
              position: "absolute",
              width: 140,
              height: 135,
              zIndex: 25,
            }}
          >
            <Visualizer w={140} h={135} preset={vis.index} playing={player.playState === "playing"} />
          </div>
        )}
      </Layer>

      {/* plPlaybackAnim / plPauseAnim */}
      <Layer x={23} y={15} z={26} w={135} h={135} opacity={anims.playback.a / 255} fadeMs={anims.playback.ms}>
        <Picture img={I["pl_playback_anim.gif"]} playing={visible && (anims.playback.a > 0 || anims.playback.ms > 0)} />
      </Layer>
      <Layer x={23} y={15} z={27} w={135} h={135} opacity={anims.pause.a / 255} fadeMs={anims.pause.ms}>
        <Picture img={I["pl_pause_anim.gif"]} playing={visible && (anims.pause.a > 0 || anims.pause.ms > 0)} />
      </Layer>
    </Layer>
  )
}

/**
 * calcPlSize(): sums each item's FileSize. Streamed items have none, so the sum is NaN and the
 * script's own check turns "NaN.Na MB" into "CD Drive", which is what real WMP showed for
 * web streams too. Kept as shipped.
 */
const PL_SIZE = "CD Drive"

// ---------------------------------------------------------------------------------------------
// plListBox1

type Level = { artist: number | null }

function LibraryList({
  x,
  y,
  w,
  maxH,
  onShow,
  libText,
}: {
  x: number
  y: number
  w: number
  maxH: number
  onShow: (l: GridList) => void
  libText: (t: string) => ReactNode
}) {
  const player = usePlayer()
  const lib = player.library
  const [level, setLevel] = useState<Level>({ artist: null })
  const [selected, setSelected] = useState(0) // fillListBox(): plListBox1.selectedItem = 0

  const items: string[] =
    level.artist === null
      ? ["Now Playing", ...lib.map((a) => a.name)]
      : ["‹ Back", ...lib[level.artist].albums.map((al) => al.name)]

  /** getSelPlaylist() */
  const select = (i: number) => {
    setSelected(i)
    if (level.artist === null) {
      if (i === 0) return onShow({ kind: "now" })
      setLevel({ artist: i - 1 })
      setSelected(-1)
      return
    }
    if (i === 0) {
      setSelected(level.artist + 1)
      setLevel({ artist: null })
      return
    }
    onShow({ kind: "album", a: level.artist, b: i - 1 })
  }

  /** playSelPlaylist(): play the list, then plListBox1.selectedItem = 0 ("Now Playing"). */
  const play = (i: number) => {
    if (level.artist === null) {
      if (i === 0) return player.play()
      return select(i)
    }
    if (i === 0) return select(0)
    const artist = lib[level.artist]
    player.playAlbum(artist, artist.albums[i - 1], 0)
    setLevel({ artist: null })
    setSelected(0)
    onShow({ kind: "now" })
  }

  // resizeListBox(): shrink to the items, up to the space available.
  const h = Math.min(items.length * ROW + 1, maxH)

  return (
    <>
      {libText(level.artist === null ? "Media Library" : lib[level.artist].name)}
      <div
        role="listbox"
        aria-label="Media library"
        tabIndex={0}
        onPointerDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") select(Math.min(items.length - 1, selected + 1))
          else if (e.key === "ArrowUp") select(Math.max(0, selected - 1))
          else if (e.key === "Enter") play(Math.max(0, selected))
          else return
          e.preventDefault()
        }}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: w,
          height: h,
          zIndex: 25,
          overflowY: "auto",
          overflowX: "hidden",
          background: "#fff",
          color: "#000",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: 11,
          outline: "none",
          pointerEvents: "auto",
          userSelect: "none",
          scrollbarWidth: "thin",
        }}
      >
        {items.map((t, i) => (
          <div
            key={`${level.artist}:${i}`}
            role="option"
            aria-selected={selected === i}
            title={level.artist === null && i > 0 ? `${t} (click to open)` : t}
            onClick={() => select(i)}
            onDoubleClick={() => play(i)}
            style={{
              height: ROW,
              lineHeight: `${ROW}px`,
              padding: "0 3px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              background: selected === i ? "#cccccc" : undefined,
              color: selected === i ? "#555555" : undefined,
              fontStyle: level.artist !== null && i === 0 ? "italic" : undefined,
            }}
          >
            {t}
          </div>
        ))}
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------------------------
// playlist1

const COLUMNS = [
  { key: "num", label: " ", w: 24 },
  { key: "title", label: "Title", w: 0 },
  { key: "artist", label: "Artist", w: 86 },
  { key: "album", label: "Album", w: 96 },
  { key: "rating", label: "Rating", w: 52 },
  { key: "bitrate", label: "Bitrate", w: 40 },
  { key: "length", label: "Length", w: 40 },
] as const

/** onLoadPl(): white grid, black text, #9ee251 playing row, #cccccc / #555555 selection. */
function TrackGrid({ w, h, rows }: { w: number; h: number; rows: Row[] }) {
  const player = usePlayer()
  const ratings = useRatingMap(assets.id)
  const [selected, setSelected] = useState<number | null>(null)
  const [focused, setFocused] = useState(false)
  const [scroll, setScroll] = useState(0)
  const headerH = 17
  const bodyH = Math.max(0, h - headerH)
  // Narrow grids drop the extra columns, widest first.
  const cols = COLUMNS.filter((c) => w >= 380 || !["album", "bitrate", "rating"].includes(c.key))

  const isPlaying = (r: Row) =>
    !!player.playlist &&
    player.playlist.artist.name === r.artist.name &&
    player.playlist.album.name === r.album.name &&
    player.current?.index === r.s
  const play = (r: Row) => player.playAlbum(r.artist, r.album, r.s)

  const first = Math.max(0, Math.floor(scroll / ROW) - 4)
  const last = Math.min(rows.length, Math.ceil((scroll + bodyH) / ROW) + 4)

  const cell = (key: (typeof COLUMNS)[number]["key"], r: Row) => {
    const song = r.album.songs[r.s]
    switch (key) {
      case "num":
        return r.s + 1
      case "title":
        return song.title
      case "artist":
        return r.artist.name
      case "album":
        return r.album.name
      case "rating": {
        const n = starsOf(ratings.get(song.id))
        return n ? "★".repeat(n) : ""
      }
      case "bitrate":
        return ""
      case "length":
        return isPlaying(r) && player.duration ? fmt(player.duration) : (song.duration ?? "")
    }
  }

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        width: w,
        height: h,
        background: "#fff",
        color: "#000",
        fontFamily: "Tahoma, Verdana, sans-serif",
        fontSize: 11,
        pointerEvents: "auto",
        userSelect: "none",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          height: headerH,
          flex: "none",
          alignItems: "center",
          background: "linear-gradient(#f4f4f4, #dcdcdc)",
          borderBottom: "1px solid #a0a0a0",
        }}
      >
        {cols.map((c) => (
          <span
            key={c.key}
            style={{
              width: c.w || undefined,
              flex: c.w ? "none" : 1,
              padding: "0 4px",
              borderRight: "1px solid #c8c8c8",
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            {c.label}
          </span>
        ))}
      </div>
      <div
        role="listbox"
        aria-label="Playlist"
        tabIndex={0}
        onScroll={(e) => setScroll(e.currentTarget.scrollTop)}
        onKeyDown={(e) => {
          if (!rows.length) return
          const cur = selected ?? -1
          if (e.key === "ArrowDown") setSelected(Math.min(rows.length - 1, cur + 1))
          else if (e.key === "ArrowUp") setSelected(Math.max(0, cur - 1))
          else if (e.key === "Enter" && selected !== null) play(rows[selected])
          else return
          e.preventDefault()
        }}
        style={{
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          outline: "none",
          backgroundImage: `url(${I["pl_background2.png"].src})`,
          backgroundAttachment: "local",
          scrollbarWidth: "thin",
        }}
      >
        <div style={{ position: "relative", height: rows.length * ROW }}>
          {rows.slice(first, last).map((r, k) => {
            const i = first + k
            const playing = isPlaying(r)
            const sel = selected === i
            return (
              <div
                key={i}
                role="option"
                aria-selected={sel}
                title={`${r.album.songs[r.s].title} (double-click to play)`}
                onClick={() => setSelected(i)}
                onDoubleClick={() => play(r)}
                onPointerUp={(e) => {
                  if (e.pointerType === "touch") play(r)
                }}
                style={{
                  position: "absolute",
                  top: i * ROW,
                  left: 0,
                  right: 0,
                  height: ROW,
                  display: "flex",
                  alignItems: "center",
                  cursor: "default",
                  color: playing ? "#000000" : sel ? (focused ? "#555555" : "#2e2e2e") : undefined,
                  background: playing ? "#9ee251" : sel ? (focused ? "#cccccc" : "#a0a0a0") : undefined,
                }}
              >
                {cols.map((c) => (
                  <span
                    key={c.key}
                    style={{
                      width: c.w || undefined,
                      flex: c.w ? "none" : 1,
                      padding: "0 4px",
                      overflow: "hidden",
                      whiteSpace: "nowrap",
                      textOverflow: "ellipsis",
                      textAlign: c.key === "num" || c.key === "length" ? "right" : undefined,
                      color: c.key === "rating" ? "#4a7a14" : undefined,
                    }}
                  >
                    {cell(c.key, r)}
                  </span>
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const fmt = (s: number) => {
  const t = Math.floor(s)
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`
}
