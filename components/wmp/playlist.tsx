"use client"

// WMP <playlist> control, doubling as the library browser: the drop-down that listed
// playlists lists every album (grouped by artist); the rows are that album's tracks.

import { useMemo, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ptToPx } from "./geometry"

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
  columns?: ("number" | "title" | "artist" | "album" | "length")[]
}

const COLUMN_LABEL = { number: "#", title: "Title", artist: "Artist", album: "Album", length: "Length" } as const

export function PlaylistControl({ w, h, look, columns = ["number", "title", "artist", "album", "length"] }: PlaylistProps) {
  const player = usePlayer()
  const [browsing, setBrowsing] = useState<string | null>(null)
  const [selected, setSelected] = useState<number | null>(null)

  const currentKey = useMemo(() => {
    if (!player.playlist) return null
    const a = player.library.findIndex((x) => x.name === player.playlist!.artist.name)
    const b = a >= 0 ? player.library[a].albums.findIndex((x) => x.name === player.playlist!.album.name) : -1
    return a >= 0 && b >= 0 ? `${a}:${b}` : null
  }, [player.library, player.playlist])

  const key = browsing ?? currentKey
  const [ai, bi] = key ? key.split(":").map(Number) : [-1, -1]
  const artist = player.library[ai]
  const album = artist?.albums[bi]
  const isCurrent = key === currentKey
  const font = `"${look.font ?? "Tahoma"}", Tahoma, Verdana, sans-serif`
  const fontSize = ptToPx(look.sizePt ?? 8)
  const rowH = Math.round(fontSize * 1.55)

  const play = (i: number) => {
    if (!artist || !album) return
    player.playAlbum(artist, album, i)
    setBrowsing(null)
  }

  const cell = (col: (typeof columns)[number], i: number) => {
    const song = album!.songs[i]
    switch (col) {
      case "number":
        return i + 1
      case "title":
        return song.title
      case "artist":
        return artist!.name
      case "album":
        return album!.name
      case "length":
        return song.duration ?? ""
    }
  }
  const colWidth = (col: (typeof columns)[number]) =>
    col === "number" ? 26 : col === "length" ? 46 : col === "title" ? undefined : Math.max(60, Math.round(w * 0.18))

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
      <select
        aria-label="Album"
        value={key ?? ""}
        onChange={(e) => {
          setBrowsing(e.target.value)
          setSelected(null)
        }}
        style={{
          margin: 3,
          height: rowH + 4,
          background: look.background,
          color: look.color,
          border: `1px solid ${look.border ?? look.color}`,
          fontFamily: font,
          fontSize,
          colorScheme: "dark",
        }}
      >
        {player.library.map((a, i) => (
          <optgroup key={a.name} label={a.name}>
            {a.albums.map((al, j) => (
              <option key={`${i}:${j}`} value={`${i}:${j}`}>
                {al.name}
                {al.year ? ` (${al.year})` : ""}
              </option>
            ))}
          </optgroup>
        ))}
      </select>

      <div
        style={{
          display: "flex",
          gap: 6,
          padding: "2px 6px",
          background: look.headerBackground ?? "transparent",
          color: look.headerColor ?? look.color,
          borderBottom: `1px solid ${look.border ?? look.color}`,
          opacity: 0.9,
        }}
      >
        {columns.map((c) => (
          <span key={c} style={{ width: colWidth(c), flex: colWidth(c) ? "none" : 1, overflow: "hidden", whiteSpace: "nowrap" }}>
            {COLUMN_LABEL[c]}
          </span>
        ))}
      </div>

      <div
        role="listbox"
        aria-label={album ? `${artist!.name}: ${album.name}` : "Playlist"}
        style={{ flex: 1, overflowY: "auto", scrollbarColor: `${look.color} ${look.background}`, scrollbarWidth: "thin" }}
      >
        {album?.songs.map((song, i) => {
          const playing = isCurrent && player.current?.index === i
          return (
            <div
              key={`${song.id}-${i}`}
              role="option"
              aria-selected={selected === i}
              tabIndex={0}
              title={`${song.title} (double-click to play)`}
              onClick={() => setSelected(i)}
              onDoubleClick={() => play(i)}
              onPointerUp={(e) => {
                if (e.pointerType === "touch") play(i)
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") play(i)
              }}
              style={{
                display: "flex",
                gap: 6,
                padding: "0 6px",
                height: rowH,
                alignItems: "center",
                cursor: "default",
                color: playing ? look.playingColor : undefined,
                background: playing
                  ? look.playingBackground
                  : selected === i
                    ? (look.selectedBackground ?? "rgba(255,255,255,0.12)")
                    : undefined,
                outline: "none",
              }}
            >
              {columns.map((c) => (
                <span
                  key={c}
                  style={{
                    width: colWidth(c),
                    flex: colWidth(c) ? "none" : 1,
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                    textAlign: c === "number" || c === "length" ? "right" : undefined,
                  }}
                >
                  {cell(c, i)}
                </span>
              ))}
            </div>
          )
        })}
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "2px 6px",
          borderTop: `1px solid ${look.border ?? look.color}`,
          opacity: 0.85,
        }}
      >
        <span>{album ? `${album.songs.length} items` : ""}</span>
        <span>{album?.year ? `${artist!.name} · ${album.year}` : (artist?.name ?? "")}</span>
      </div>
    </div>
  )
}
