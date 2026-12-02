"use client"

// NASCAR's screen modes besides the audio screen (nascar.wms visSub / plSub): the visualizer
// with its rating and artist overlays, and the media-library console the window grows into.

import { useMemo, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { blend, fadeStyle, type Blend } from "@/components/wmp/motion"
import { usePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { Album, Artist, Song } from "@/lib/music-library"
import { assets } from "./assets.gen"

const I = assets.images
const ID = assets.id

type SoundName = keyof typeof assets.sounds

// ---------------------------------------------------------------------------------------------
// Visualization mode (visSub, wms:114-160)

const STAR_X = [0, 20, 40, 60, 80]
/** rateSong(): the UserRating written for 1..5 stars. */
const RATINGS = ["10", "40", "60", "80", "99"]
const barBg = { backgroundColor: "#c85c1f", backgroundImage: `url(${I["vis_star_back.png"].src})` }

export function VisScreen({ w, h, name }: { w: number; h: number; name: Blend }) {
  const player = usePlayer()
  const vis = useVisPreset()
  // visMeta / visRating start opaque. showVisElements() fades them in (200 ms) while the mouse
  // moves over the visualization or the stars; hideVisElements() fades them out (400 ms) on
  // mouse-out, but only while media is open.
  const [overlay, setOverlay] = useState<Blend>(blend(255))
  const show = () => setOverlay(blend(255, 200))
  const hide = () => player.mediaOpen && setOverlay(blend(0, 400))

  // Ratings are kept per song in the skin's prefs (WMP wrote UserRating to its library).
  const song = player.current?.song
  const [ratingRaw, setRating] = usePref(ID, `rating:${song?.id ?? ""}`, "0")
  const [justRated, setJustRated] = useState<string | null>(null)
  const hasPlaylist = !!player.playlist
  // getVisRating(): 0..99 shown as Math.round(r * 0.05) stars. There is no WMP auto rating
  // here, so "Auto Rated" and the vis_star_auto dots never appear.
  const stars = Math.round(Number(ratingRaw) * 0.05)
  const rateText = !hasPlaylist ? "" : justRated === song?.id ? "Rated" : stars ? "Rating" : "Rate Song"

  return (
    <div
      onPointerMove={show}
      onPointerLeave={hide}
      style={{ position: "absolute", inset: 0, width: w, height: h, background: "#000", overflow: "hidden", pointerEvents: "auto" }}
    >
      <Visualizer w={w} h={h} preset={vis.index} playing={player.playState === "playing"} background="#140B00" />

      {/* visMeta: the track name (in the "album" field, 14 pt bold) over the artist (12 pt). */}
      <div style={{ position: "absolute", left: 0, top: 0, width: w - 100, height: 44, ...barBg, ...fadeStyle(overlay), pointerEvents: "none" }}>
        <SkinText x={5} y={hasPlaylist ? 21 : 0} w={w - 104} value={hasPlaylist ? (player.current?.artist.name ?? "") : "There are no items in playlist"} sizePt={12} color="#ffffff" />
        <SkinText x={5} w={w - 104} value={hasPlaylist ? (song?.title ?? "") : ""} sizePt={14} bold color="#ffffff" />
      </div>

      {/* visRating: five stars (blank ones light up on hover, rated ones turn pale blue) */}
      <div style={{ position: "absolute", left: w - 100, top: 0, width: 100, height: 44, ...barBg, ...fadeStyle(overlay) }}>
        {hasPlaylist ? (
          STAR_X.map((x, i) => (
            <ImageButton
              key={i}
              x={x}
              z={i < stars ? 33 : 31}
              img={I[i < stars ? "vis_star_on.png" : "vis_star_off.png"]}
              hover={I[i < stars ? "vis_star_hov.png" : "vis_star_on.png"]}
              tooltip={i === 0 ? "1 Star" : `${i + 1} Stars`}
              onClick={() => {
                setRating(RATINGS[i])
                setJustRated(song?.id ?? null)
              }}
            />
          ))
        ) : (
          <Layer x={10} img={I["vis_star_big.png"]} passThrough />
        )}
        <SkinText y={21} w={95} value={rateText} sizePt={12} color="#ffffff" align="right" passThrough />
      </div>

      {/* visName: "<effect> - <preset>", shown while the vis buttons are hovered */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: h - 20,
          width: w,
          height: 20,
          backgroundColor: "#c85c1f",
          backgroundImage: `url(${I["vis_star_back2.png"].src})`,
          ...fadeStyle(name),
          pointerEvents: "none",
        }}
      >
        <SkinText w={w} value={`${vis.current.effect} - ${vis.current.preset}`} sizePt={12} color="#ffffff" align="center" />
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------------------------
// Playlist mode (plSub, wms:163-235): album-art bay, search, library list box, playlist grid

type Row = { artist: Artist; album: Album; index: number; song: Song }
type Source = { kind: "now" } | { kind: "album"; ai: number; bi: number } | { kind: "search"; q: string }

const albumRows = (artist: Artist, album: Album): Row[] => album.songs.map((song, index) => ({ artist, album, index, song }))

/** Total length of a list from the songs' "m:ss" durations (no file sizes to add up). */
function totalLength(rows: Row[]): string | null {
  let total = 0
  for (const r of rows) {
    const parts = r.song.duration?.split(":").map(Number)
    if (!parts || parts.some(Number.isNaN)) return null
    total += parts.reduce((acc, n) => acc * 60 + n, 0)
  }
  return rows.length ? formatTime(total) : null
}

const PL_FONT = `Tahoma, Verdana, sans-serif`
const LB_ROW = 14

export function PlScreen({
  w,
  h,
  viewW,
  ripMode,
  albumArt,
  playSound,
}: {
  /** plSub size: view width - 54, view height - 180. */
  w: number
  h: number
  viewW: number
  ripMode: boolean
  albumArt: boolean
  playSound: (name: SoundName) => void
}) {
  const player = usePlayer()
  const [search, setSearch] = useState("Search...")
  const [selectedList, setSelectedList] = useState(0)
  const [source, setSource] = useState<Source>({ kind: "now" })
  const [selectedRow, setSelectedRow] = useState<number | null>(null)

  // fillListBox(): "Now Playing", then the playlists. Here the playlists are the library's albums.
  const lists = useMemo(() => {
    const out: { label: string; ai: number; bi: number }[] = []
    player.library.forEach((a, ai) => a.albums.forEach((al, bi) => out.push({ label: `${a.name} - ${al.name}`, ai, bi })))
    return out
  }, [player.library])

  // playlist1.playlist: what the grid shows.
  const rows = useMemo<Row[]>(() => {
    if (source.kind === "now") return player.playlist ? albumRows(player.playlist.artist, player.playlist.album) : []
    if (source.kind === "album") {
      const artist = player.library[source.ai]
      const album = artist?.albums[source.bi]
      return artist && album ? albumRows(artist, album) : []
    }
    // onMlSearch(): every library item whose author, title or album contains the text.
    const q = source.q.toUpperCase()
    const out: Row[] = []
    player.library.forEach((artist) =>
      artist.albums.forEach((album) =>
        album.songs.forEach((song, index) => {
          if ([artist.name, song.title, album.name].some((s) => s.toUpperCase().includes(q))) out.push({ artist, album, index, song })
        }),
      ),
    )
    return out
  }, [source, player.library, player.playlist])

  /** getSelPlaylist(): a single click shows that list in the grid. */
  const selectList = (i: number) => {
    setSelectedList(i)
    setSelectedRow(null)
    setSource(i === 0 ? { kind: "now" } : { kind: "album", ai: lists[i - 1].ai, bi: lists[i - 1].bi })
  }
  /** playSelPlaylist(): a double click plays it, then the list box goes back to "Now Playing". */
  const playList = (i: number) => {
    if (i === 0) return player.play()
    const { ai, bi } = lists[i - 1]
    player.playAlbum(player.library[ai], player.library[ai].albums[bi], 0)
    selectList(0)
  }
  const searchable = search !== "" && search !== "Search..."
  const runSearch = () => {
    if (!search) return
    setSelectedRow(null)
    setSource({ kind: "search", q: search })
  }

  // plCountText: "N Items / <size>" over the screen. WMP summed FileSize; these tracks have
  // none, so the total length stands in (in rip mode there is no CD: "0 Items / CD Drive").
  const length = totalLength(rows)
  const countText = ripMode ? "0 Items / CD Drive" : `${rows.length} Items${length ? ` / ${length}` : ""}`
  const listH = Math.min((lists.length + 1) * LB_ROW + 1, Math.max(0, h - 229))
  const cover = player.playlist?.album.coverUrl
  const gridW = w - 196

  const piece = (name: keyof typeof I, x: number, y: number, pw?: number, ph?: number) => (
    <Layer x={x} y={y} w={pw} h={ph} img={I[name]} tiled={pw !== undefined} />
  )

  return (
    <div style={{ position: "absolute", inset: 0, width: w, height: h, pointerEvents: "none" }}>
      <SkinText x={(viewW - 200) / 2 - 27} y={-15} w={200} value={countText} font="Verdana" sizePt={8} color="#ffffff" align="center" />

      {piece("pl_top_left.png", 0, 0)}
      {piece("pl_left_tile.png", 0, 231, 290, Math.max(0, h - 299))}
      {piece("pl_bot_left.png", 0, h - 68)}
      {piece("pl_bot_tile.png", 290, h - 57, Math.max(0, viewW - 390), 57)}
      {piece("pl_bot_right.png", w - 100, h - 57)}
      {piece("pl_right_tile.png", w - 100, 224, 100, Math.max(0, h - 281))}
      {piece("pl_top_right.png", w - 100, 0)}
      {piece("pl_top_tile.png", 290, 0, Math.max(0, viewW - 390), 245)}

      {/* Album-art bay: the cover under a glass glare, or the NASCAR PC logo plate. */}
      {albumArt ? (
        <>
          <div
            style={{
              position: "absolute",
              left: 28,
              top: 15,
              width: 128,
              height: 128,
              zIndex: 25,
              backgroundColor: "#000",
              backgroundImage: cover ? `url(${cover})` : undefined,
              backgroundSize: "100% 100%",
            }}
          />
          <Layer x={26} y={13} z={26} img={I["pl_glare.png"]} passThrough />
        </>
      ) : (
        <Layer x={25} y={13} z={28} img={I["pl_shutter.png"]} />
      )}

      {/* plSearchEdit + btnPlSearch */}
      <input
        aria-label="Search Media Library"
        value={search}
        maxLength={300}
        onPointerDown={(e) => e.stopPropagation()}
        onFocus={() => search === "Search..." && setSearch("")}
        onBlur={() => search === "" && setSearch("Search...")}
        onChange={(e) => setSearch(e.target.value)}
        onKeyUp={(e) => e.key === "Enter" && runSearch()}
        style={{
          position: "absolute",
          left: 28,
          top: 166,
          width: 97,
          height: 15,
          padding: 0,
          border: "none",
          outline: "none",
          background: "#000000",
          color: "#ffffff",
          fontFamily: "Verdana, sans-serif",
          fontSize: 10.67,
          lineHeight: "15px",
          zIndex: 25,
          pointerEvents: "auto",
        }}
      />
      <ImageButton
        x={132}
        y={166}
        z={25}
        img={I["pl_search_no.png"]}
        hover={I["pl_search_hov.png"]}
        down={I["pl_search_do.png"]}
        enabled={searchable && !ripMode}
        tooltip="Search Media Library"
        onClick={() => {
          playSound("button.wav")
          runSearch()
        }}
      />

      {/* plLibImg: "MEDIA LIBRARY", or "RIP AUDIO CD" in rip mode */}
      <Layer x={54} y={196} z={25} img={I[ripMode ? "rip_text.png" : "ml_text.png"]} passThrough />

      {/* plListBox1 (plListBox2, the CD drive list, is empty: there are no drives) */}
      {!ripMode && (
        <div
          role="listbox"
          aria-label="Playlists"
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: "absolute",
            left: 26,
            top: 211,
            width: 131,
            height: listH,
            zIndex: 25,
            overflowY: "auto",
            overflowX: "hidden",
            background: "#000000",
            color: "#ffffff",
            fontFamily: "Arial, sans-serif",
            fontSize: 10.67,
            lineHeight: `${LB_ROW}px`,
            pointerEvents: "auto",
            scrollbarWidth: "thin",
            scrollbarColor: "#91AEDB #000000",
            userSelect: "none",
          }}
        >
          {["Now Playing", ...lists.map((l) => l.label)].map((label, i) => (
            <div
              key={i}
              role="option"
              aria-selected={selectedList === i}
              tabIndex={0}
              title={`${label} (double-click to play)`}
              onClick={() => selectList(i)}
              onDoubleClick={() => playList(i)}
              onKeyDown={(e) => e.key === "Enter" && playList(i)}
              onPointerUp={(e) => e.pointerType === "touch" && playList(i)}
              style={{
                height: LB_ROW,
                padding: "0 2px",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                background: selectedList === i ? "#316AC5" : undefined,
                outline: "none",
              }}
            >
              {label}
            </div>
          ))}
        </div>
      )}

      {/* plFrame: playlist1, or playlist2 under the plCopySub bar in rip mode */}
      <div style={{ position: "absolute", left: 185, top: 11, width: gridW, height: h - 21, zIndex: 25, background: "#000", pointerEvents: "auto" }}>
        {ripMode ? (
          <>
            <div style={{ position: "relative", height: 21, background: "#000", fontFamily: PL_FONT, fontSize: 10.67, fontWeight: 700, color: "#ffffff" }}>
              <span style={{ position: "absolute", left: 15, top: 3, whiteSpace: "nowrap" }}>The selected CD does not contain any songs...</span>
              <span style={{ position: "absolute", left: gridW - 150, top: 3, color: "#41432E", whiteSpace: "nowrap" }}>Rip Music</span>
              <span style={{ position: "absolute", left: gridW - 80, top: 3, color: "#41432E", whiteSpace: "nowrap" }}>Abort Copy</span>
            </div>
            <Grid w={gridW} h={h - 41} columns={["", "Title", "Length", "Rip Status", "Artist", "Album", "Genre"]} rows={[]} />
          </>
        ) : (
          <Grid
            w={gridW}
            h={h - 21}
            columns={["#", "Title", "Artist", "Album", "Bitrate", "Length"]}
            rows={rows}
            selected={selectedRow}
            onSelect={setSelectedRow}
            onPlay={(r) => player.playAlbum(r.artist, r.album, r.index)}
            isPlaying={(r) => player.current?.index === r.index && player.current?.album === r.album}
          />
        )}
      </div>
    </div>
  )
}

/**
 * The WMP playlist grid (formatPlColors(): white on black, playing white on #032B74, selected
 * white on #91AEDB). Local because the kit's PlaylistControl picks its own album and can't be
 * pointed at the list box's choice or a search result.
 */
function Grid({
  w,
  h,
  columns,
  rows,
  selected = null,
  onSelect,
  onPlay,
  isPlaying,
}: {
  w: number
  h: number
  columns: string[]
  rows: Row[]
  selected?: number | null
  onSelect?: (i: number) => void
  onPlay?: (r: Row) => void
  isPlaying?: (r: Row) => boolean
}) {
  const wide = w > 420
  const colW = (c: string) => (c === "#" || c === "" ? 24 : c === "Title" ? undefined : c === "Length" || c === "Bitrate" ? 48 : wide ? 90 : 0)
  const shown = columns.filter((c) => colW(c) !== 0)
  const cell = (c: string, r: Row) =>
    c === "#" ? r.index + 1 : c === "Title" ? r.song.title : c === "Artist" ? r.artist.name : c === "Album" ? r.album.name : c === "Length" ? (r.song.duration ?? "") : ""
  const style = (c: string) => ({
    width: colW(c),
    flex: colW(c) === undefined ? 1 : ("none" as const),
    overflow: "hidden",
    whiteSpace: "nowrap" as const,
    textOverflow: "ellipsis",
    textAlign: c === "#" || c === "Length" ? ("right" as const) : undefined,
  })
  return (
    <div style={{ width: w, height: h, display: "flex", flexDirection: "column", fontFamily: PL_FONT, fontSize: 10.67, color: "#ffffff", userSelect: "none" }}>
      <div style={{ display: "flex", gap: 6, padding: "2px 6px", background: "#1b1b1b", borderBottom: "1px solid #3a3a3a" }}>
        {shown.map((c) => (
          <span key={c} style={style(c)}>
            {c}
          </span>
        ))}
      </div>
      <div role="listbox" aria-label="Playlist" style={{ flex: 1, overflowY: "auto", scrollbarWidth: "thin", scrollbarColor: "#91AEDB #000000" }}>
        {rows.map((r, i) => {
          const playing = isPlaying?.(r)
          return (
            <div
              key={`${r.album.name}-${r.song.id}-${i}`}
              role="option"
              aria-selected={selected === i}
              tabIndex={0}
              title={`${r.song.title} (double-click to play)`}
              onClick={() => onSelect?.(i)}
              onDoubleClick={() => onPlay?.(r)}
              onKeyDown={(e) => e.key === "Enter" && onPlay?.(r)}
              onPointerUp={(e) => e.pointerType === "touch" && onPlay?.(r)}
              style={{
                display: "flex",
                gap: 6,
                padding: "0 6px",
                height: 16,
                alignItems: "center",
                background: playing ? "#032B74" : selected === i ? "#91AEDB" : undefined,
                outline: "none",
              }}
            >
              {shown.map((c) => (
                <span key={c} style={style(c)}>
                  {cell(c, r)}
                </span>
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
