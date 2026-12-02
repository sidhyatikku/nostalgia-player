"use client"

// WMP <playlist> control, doubling as the music library: a drill-down from artists to an
// artist's albums to an album's songs (components/wmp/library-browser.tsx), under a bar with
// back, the "Library › Artist › Album" trail and the Shuffle button.
//
// - PlaylistControl: browse bar, column header, rows, status footer (each part optional).
// - MiniPlaylist: <playlist columnsVisible="false">: compact browse bar and bare rows (name,
//   duration), for the tiny playlist screens of 2001-2005 skins.
// - TrackList: rows chosen from outside (an album picked in a skin's own list box, or search
//   results), with a header; totalDuration() sums a list's lengths.

import { useMemo, type CSSProperties, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import type { Album, Artist, Song } from "@/lib/music-library"
import { ptToPx } from "./geometry"
import { BrowseBar, plural, songCount, useLibraryBrowser, type BrowseRow } from "./library-browser"

export type PlaylistStyle = {
  background: string
  color: string
  playingColor: string
  playingBackground: string
  selectedBackground?: string
  headerBackground?: string
  headerColor?: string
  border?: string
  font?: string
  sizePt?: number
}

type PlaylistProps = {
  w: number
  h: number
  look: PlaylistStyle
  /** The song list's columns. */
  columns?: ("number" | "title" | "artist" | "album" | "length")[]
  /** The browse bar: back, Library › Artist › Album, Shuffle (WMP dropDownVisible, default true). */
  dropDown?: boolean
  /** The column header row (WMP columnsVisible, default true). */
  header?: boolean
  /** The status footer ("n items", artist and year; default true). */
  footer?: boolean
  /** Add the album's total length to the footer ("n items, 42:10"). */
  total?: boolean
}

const COLUMN_LABEL = { number: "#", title: "Title", artist: "Artist", album: "Album", length: "Length" } as const

type Column = { key: string; label: string; width?: number; right?: boolean; value: (row: BrowseRow, i: number) => ReactNode }

/** A drillable row's trailing "›". */
const Drill = () => <span style={{ flex: "none", width: 8, opacity: 0.6, textAlign: "right" }}>›</span>

export function PlaylistControl({
  w,
  h,
  look,
  columns = ["number", "title", "artist", "album", "length"],
  dropDown = true,
  header = true,
  footer = true,
  total = false,
}: PlaylistProps) {
  const b = useLibraryBrowser()
  const { player, level, artist, album, rows, selected } = b
  const font = `"${look.font ?? "Tahoma"}", Tahoma, Verdana, sans-serif`
  const fontSize = ptToPx(look.sizePt ?? 8)
  const rowH = Math.round(fontSize * 1.55)
  const border = look.border ?? look.color
  const librarySongs = useMemo(() => player.library.reduce((n, a) => n + songCount(a.albums), 0), [player.library])
  const songs = level.kind === "songs"

  const songColWidth = (col: (typeof columns)[number]) =>
    col === "number" ? 26 : col === "length" ? 46 : col === "title" ? undefined : Math.max(60, Math.round(w * 0.18))
  const songCell = (col: (typeof columns)[number], r: BrowseRow, i: number) =>
    col === "number" ? i + 1 : col === "title" ? r.label : col === "artist" ? r.artist.name : col === "album" ? r.album!.name : (r.song?.duration ?? "")

  const cols: Column[] =
    level.kind === "artists"
      ? [
          { key: "name", label: "Artist", value: (r) => r.label },
          ...(w >= 150 ? [{ key: "albums", label: "Albums", width: 44, right: true, value: (r: BrowseRow) => r.artist.albums.length }] : []),
        ]
      : level.kind === "albums"
        ? [
            { key: "name", label: "Album", value: (r) => r.label },
            ...(w >= 200 ? [{ key: "year", label: "Year", width: 34, right: true, value: (r: BrowseRow) => r.album?.year ?? "" }] : []),
            ...(w >= 150 ? [{ key: "tracks", label: "Tracks", width: 40, right: true, value: (r: BrowseRow) => r.album?.songs.length ?? "" }] : []),
          ]
        : columns.map((c) => ({
            key: c,
            label: COLUMN_LABEL[c],
            width: songColWidth(c),
            right: c === "number" || c === "length",
            value: (r: BrowseRow, i: number) => songCell(c, r, i),
          }))

  const span = (c: Column, content: ReactNode) => (
    <span
      key={c.key}
      style={{
        width: c.width,
        flex: c.width ? "none" : 1,
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
        textAlign: c.right ? "right" : undefined,
      }}
    >
      {content}
    </span>
  )

  const length = total && album ? totalDuration(album.songs) : ""
  const footerLeft =
    level.kind === "artists"
      ? plural(rows.length, "artist")
      : level.kind === "albums"
        ? plural(rows.length, "album")
        : `${rows.length} items${length ? `, ${length}` : ""}`
  const footerRight =
    level.kind === "artists"
      ? w >= 170
        ? plural(librarySongs, "song")
        : ""
      : level.kind === "albums"
        ? plural(songCount(artist!.albums), "song")
        : album?.year
          ? `${artist!.name} · ${album.year}`
          : (artist?.name ?? "")

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        width: w,
        height: h,
        display: "flex",
        flexDirection: "column",
        background: look.background,
        color: look.color,
        fontFamily: font,
        fontSize,
        pointerEvents: "auto",
        userSelect: "none",
      }}
    >
      {dropDown && (
        <BrowseBar
          b={b}
          look={{
            color: look.color,
            background: look.background,
            border,
            activeColor: look.playingColor,
            activeBackground: look.playingBackground,
          }}
          font={font}
          fontSize={fontSize}
          height={rowH + 4}
          compact={w < 170}
        />
      )}

      {header && (
        <div
          style={{
            display: "flex",
            gap: 6,
            padding: "2px 6px",
            background: look.headerBackground ?? "transparent",
            color: look.headerColor ?? look.color,
            borderBottom: `1px solid ${border}`,
            opacity: 0.9,
          }}
        >
          {cols.map((c) => span(c, c.label))}
          {!songs && <span style={{ width: 8, flex: "none" }} />}
        </div>
      )}

      <div
        {...b.listProps}
        style={{
          flex: 1,
          position: "relative",
          overflowY: "auto",
          outline: "none",
          touchAction: "pan-y",
          scrollbarColor: `${look.color} ${look.background}`,
          scrollbarWidth: "thin",
        }}
      >
        {rows.map((r, i) => {
          const isSelected = selected === i
          return (
            <div
              key={r.key}
              id={b.rowId(i)}
              role="option"
              aria-selected={isSelected}
              title={songs ? `${r.label} (double-click to play)` : `Open ${r.label}`}
              onClick={() => (songs ? b.select(i) : b.open(i))}
              onDoubleClick={() => songs && !b.justOpened() && b.play(i)}
              onPointerUp={(e) => {
                if (songs && e.pointerType === "touch" && !b.justOpened()) b.play(i)
              }}
              style={{
                display: "flex",
                gap: 6,
                padding: "0 6px",
                height: rowH,
                alignItems: "center",
                cursor: songs ? "default" : "pointer",
                color: r.playing ? look.playingColor : undefined,
                background:
                  songs && r.playing
                    ? look.playingBackground
                    : isSelected
                      ? (look.selectedBackground ?? "rgba(255,255,255,0.12)")
                      : undefined,
              }}
            >
              {cols.map((c) => span(c, c.value(r, i)))}
              {!songs && <Drill />}
            </div>
          )
        })}
      </div>

      {footer && (
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 6,
            padding: "2px 6px",
            borderTop: `1px solid ${border}`,
            opacity: 0.85,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          <span>{footerLeft}</span>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{footerRight}</span>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* MiniPlaylist                                                                               */
/* ------------------------------------------------------------------------------------------ */

export type MiniPlaylistLook = {
  background: string
  color: string
  playingColor: string
  playingBackground?: string
  selectedColor?: string
  selectedBackground?: string
  /** Browse bar border. */
  border?: string
  font?: string
  sizePt?: number
  /** WMP playlist backgroundImage, drawn behind the rows. */
  backgroundImage?: string
}

type MiniPlaylistProps = {
  w: number
  h: number
  look: MiniPlaylistLook
  /** The browse bar (dropDownVisible, default true). */
  dropDown?: boolean
  /** A duration column (default true); "always" keeps its (possibly empty) cell on every row. */
  duration?: boolean | "always"
  /** Track numbers before the names. */
  numbers?: boolean
  /** Years beside the albums (default true). */
  years?: boolean
  /** The browse bar's name for the top level (default "Library"). */
  placeholder?: string
  /** Rows can be selected with a click (default true); otherwise aria-selected marks the playing row. */
  selectable?: boolean
  /** Row height in px (default round(font px × 1.45)). */
  rowHeight?: number
  /** Merged over the browse bar's style. */
  selectStyle?: CSSProperties
  /** Merged over each row's style (after the default colours). */
  rowStyle?: (row: { playing: boolean; selected: boolean }) => CSSProperties
}

/**
 * WMP <playlist columnsVisible="false">, doubling as the library: a compact browse bar (back,
 * where you are, Shuffle) over artists, then albums, then an album's tracks. A click opens an
 * artist or album; double-click, Enter or a tap plays a track.
 */
export function MiniPlaylist({
  w,
  h,
  look,
  dropDown = true,
  duration = true,
  numbers = false,
  years = true,
  placeholder,
  selectable = true,
  rowHeight,
  selectStyle,
  rowStyle,
}: MiniPlaylistProps) {
  const b = useLibraryBrowser()
  const { level, rows, selected } = b
  const font = `"${look.font ?? "Tahoma"}", Tahoma, Verdana, sans-serif`
  const fontSize = ptToPx(look.sizePt ?? 8)
  const rowH = rowHeight ?? Math.round(fontSize * 1.45)
  const songs = level.kind === "songs"

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        width: w,
        height: h,
        display: "flex",
        flexDirection: "column",
        background: look.backgroundImage ? `url(${look.backgroundImage})` : look.background,
        backgroundColor: look.background,
        color: look.color,
        fontFamily: font,
        fontSize,
        pointerEvents: "auto",
        userSelect: "none",
        overflow: "hidden",
      }}
    >
      {dropDown && (
        <BrowseBar
          b={b}
          look={{
            color: look.color,
            background: look.background,
            border: look.border ?? look.color,
            activeColor: look.playingColor,
            activeBackground: look.playingBackground ?? "rgba(255,255,255,0.18)",
          }}
          font={font}
          fontSize={fontSize}
          height={rowH + 3}
          compact={w < 200}
          rootLabel={placeholder}
          style={{ margin: 2, minWidth: 0, ...selectStyle }}
        />
      )}
      <div
        {...b.listProps}
        style={{
          flex: 1,
          position: "relative",
          overflowY: "auto",
          outline: "none",
          touchAction: "pan-y",
          scrollbarColor: `${look.color} ${look.background}`,
          scrollbarWidth: "thin",
        }}
      >
        {rows.map((r, i) => {
          const playing = r.playing
          const sel = (selectable || !songs) && selected === i
          return (
            <div
              key={r.key}
              id={b.rowId(i)}
              role="option"
              aria-selected={selectable || !songs ? sel : playing}
              title={songs ? `${r.label} (double-click to play)` : `Open ${r.label}`}
              onClick={songs ? (selectable ? () => b.select(i) : undefined) : () => b.open(i)}
              onDoubleClick={() => songs && !b.justOpened() && b.play(i)}
              onPointerUp={(e) => {
                if (songs && e.pointerType === "touch" && !b.justOpened()) b.play(i)
              }}
              style={{
                display: "flex",
                gap: 4,
                padding: "0 3px",
                height: rowH,
                minHeight: rowH,
                alignItems: "center",
                cursor: songs ? "default" : "pointer",
                color: playing ? look.playingColor : sel ? (look.selectedColor ?? undefined) : undefined,
                background:
                  songs && playing ? look.playingBackground : sel ? (look.selectedBackground ?? "rgba(255,255,255,0.14)") : undefined,
                ...rowStyle?.({ playing, selected: sel }),
              }}
            >
              {songs && numbers && <span style={{ flex: "none", opacity: 0.8 }}>{i + 1}.</span>}
              <span style={{ flex: 1, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{r.label}</span>
              {songs ? (
                duration === "always" ? (
                  <span style={{ flex: "none" }}>{r.song?.duration ?? ""}</span>
                ) : (
                  duration && r.song?.duration && <span style={{ flex: "none" }}>{r.song.duration}</span>
                )
              ) : (
                <>
                  {level.kind === "albums" && years && r.album?.year && w >= 120 && (
                    <span style={{ flex: "none", opacity: 0.8 }}>{r.album.year}</span>
                  )}
                  <Drill />
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* TrackList                                                                                  */
/* ------------------------------------------------------------------------------------------ */

export type TrackRow = { artist: Artist; album: Album; song: Song; index: number }

export type TrackListLook = {
  color: string
  playingColor: string
  playingBackground: string
  selectedColor: string
  selectedBackground: string
  headerColor: string
  border: string
  font: string
  sizePt: number
}

/**
 * A track list over rows chosen outside (an album picked in the skin's own list box, search
 * results). Columns # / Title / Artist (when wider than 420 px) / Album / Length; double-click
 * (or Enter, or a tap) plays the row's album from that track. Selection is the caller's.
 */
export function TrackList({
  w,
  h,
  rows,
  look,
  selected,
  onSelect,
}: {
  w: number
  h: number
  rows: TrackRow[]
  look: TrackListLook
  selected: number | null
  onSelect: (i: number) => void
}) {
  const player = usePlayer()
  const fontSize = ptToPx(look.sizePt)
  const rowH = Math.round(fontSize * 1.55)
  const wide = w > 420
  const play = (r: TrackRow) => player.playAlbum(r.artist, r.album, r.index)
  const isPlaying = (r: TrackRow) =>
    player.current?.song.id === r.song.id && player.current?.album.name === r.album.name
  const cell = (width: number | undefined, text: string | number, right?: boolean) => (
    <span
      style={{
        width,
        flex: width ? "none" : 1,
        overflow: "hidden",
        whiteSpace: "nowrap",
        textOverflow: "ellipsis",
        textAlign: right ? "right" : undefined,
      }}
    >
      {text}
    </span>
  )
  const colW = Math.max(60, Math.round(w * 0.18))
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        width: w,
        height: h,
        display: "flex",
        flexDirection: "column",
        color: look.color,
        fontFamily: `"${look.font}", Tahoma, Verdana, sans-serif`,
        fontSize,
        pointerEvents: "auto",
        userSelect: "none",
      }}
    >
      <div style={{ display: "flex", gap: 6, padding: "2px 6px", color: look.headerColor, borderBottom: `1px solid ${look.border}` }}>
        {cell(26, "#", true)}
        {cell(undefined, "Title")}
        {wide && cell(colW, "Artist")}
        {cell(colW, "Album")}
        {cell(46, "Length", true)}
      </div>
      <div role="listbox" aria-label="Tracks" style={{ flex: 1, overflowY: "auto", scrollbarWidth: "thin", scrollbarColor: `${look.color} transparent` }}>
        {rows.map((r, i) => {
          const playing = isPlaying(r)
          return (
            <div
              key={`${r.album.name}-${r.song.id}-${i}`}
              role="option"
              aria-selected={selected === i}
              tabIndex={0}
              title={`${r.song.title} (double-click to play)`}
              onClick={() => onSelect(i)}
              onDoubleClick={() => play(r)}
              onPointerUp={(e) => {
                if (e.pointerType === "touch") play(r)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") play(r)
              }}
              style={{
                display: "flex",
                gap: 6,
                padding: "0 6px",
                height: rowH,
                alignItems: "center",
                cursor: "default",
                outline: "none",
                color: playing ? look.playingColor : selected === i ? look.selectedColor : undefined,
                background: playing ? look.playingBackground : selected === i ? look.selectedBackground : undefined,
              }}
            >
              {cell(26, r.index + 1, true)}
              {cell(undefined, r.song.title)}
              {wide && cell(colW, r.artist.name)}
              {cell(colW, r.album.name)}
              {cell(46, r.song.duration ?? "", true)}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** "m:ss" song durations summed, as h:mm:ss / mm:ss ("" when no track knows its length). */
export function totalDuration(songs: Song[]) {
  if (!songs.some((song) => song.duration)) return ""
  const s = songs.reduce((t, song) => {
    const parts = (song.duration ?? "").split(":").map(Number)
    if (parts.some(Number.isNaN)) return t
    return t + parts.reduce((a, b) => a * 60 + b, 0)
  }, 0)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const pad = (n: number) => String(n).padStart(2, "0")
  return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${pad(m)}:${pad(s % 60)}`
}
