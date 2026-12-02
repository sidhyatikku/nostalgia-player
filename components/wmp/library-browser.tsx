"use client"

// The music library as a drill-down: artists → an artist's albums → an album's songs, for the
// skins' playlist controls (PlaylistControl, MiniPlaylist). It opens on the playing album and
// follows it until the user browses elsewhere; playing a song goes back to following.
//
// - useLibraryBrowser(): the level shown, its rows, selection, keyboard (arrows, Enter,
//   Backspace / ←, type-ahead) and the list's scrolling.
// - BrowseBar: back, the "Library › Artist › Album" trail, "show the playing album", View Album
//   (the album window, for the album browsed or playing) and the Shuffle button (library-wide
//   shuffle, starting a random track when turned on).
// - useLibraryWindow(): whether the playlist / library window is shown, one setting for every skin.

import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useAlbumWindow, useViewedAlbum, viewAlbum } from "./album-info"
import type { Album, Artist, Song } from "@/lib/music-library"
import { track } from "@/lib/analytics"
import { useBoolPref } from "./prefs"

/**
 * Whether the playlist / music library window is shown: one setting for every skin and every
 * mode, hidden by default. Hiding it in one skin hides it in all of them, and showing it shows it
 * in all of them, until the user changes it again. A skin with a separate playlist window reads
 * its open state from here instead of a pref of its own.
 */
export function useLibraryWindow(): [boolean, (open: boolean) => void] {
  const [open, set] = useBoolPref("_global", "libraryWindow", false)
  const setOpen = useCallback(
    (next: boolean) => {
      if (next !== open) track("library_toggle", { open: next })
      set(next)
    },
    [open, set],
  )
  return [open, setOpen]
}

export type BrowseLevel =
  | { kind: "artists" }
  | { kind: "albums"; artist: number }
  | { kind: "songs"; artist: number; album: number }

export type BrowseRow = {
  key: string
  /** The artist's, album's or song's name (what type-ahead matches). */
  label: string
  /** The row holds, or is, the track playing. */
  playing: boolean
  artist: Artist
  album?: Album
  song?: Song
}

const levelKey = (l: BrowseLevel) =>
  l.kind === "artists" ? "artists" : l.kind === "albums" ? `albums:${l.artist}` : `songs:${l.artist}:${l.album}`

/** Within this long of opening a level, a double-click is the tail of the click that opened it. */
const DRILL_GRACE_MS = 450
const TYPEAHEAD_MS = 900

export function useLibraryBrowser() {
  const player = usePlayer()
  const lib = player.library
  const listId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  // null: follow the playing album.
  const [pinned, setPinned] = useState<BrowseLevel | null>(null)
  // The selection belongs to one level; any other level starts with none.
  const [sel, setSel] = useState<{ at: string; i: number } | null>(null)
  const openedAt = useRef(0)
  const typed = useRef({ text: "", at: 0 })

  const playingAt = useMemo(() => {
    const pl = player.playlist
    if (!pl) return null
    const artist = lib.findIndex((a) => a.name === pl.artist.name)
    const album = artist >= 0 ? lib[artist].albums.findIndex((a) => a.name === pl.album.name) : -1
    return artist >= 0 && album >= 0 ? { artist, album } : null
  }, [lib, player.playlist])

  const level: BrowseLevel = pinned ?? (playingAt ? { kind: "songs", ...playingAt } : { kind: "artists" })
  const key = levelKey(level)
  const artist = level.kind === "artists" ? undefined : lib[level.artist]
  const album = level.kind === "songs" ? artist?.albums[level.album] : undefined
  /** The level shown is the playing album's track list. */
  const showingPlaying =
    level.kind === "songs" && playingAt?.artist === level.artist && playingAt.album === level.album
  const selected = sel?.at === key ? sel.i : null

  const rows = useMemo<BrowseRow[]>(() => {
    if (level.kind === "artists")
      return lib.map((a, i) => ({ key: a.name, label: a.name, playing: playingAt?.artist === i, artist: a }))
    const a = lib[level.artist]
    if (!a) return []
    if (level.kind === "albums")
      return a.albums.map((al, j) => ({
        key: `${al.name}-${j}`,
        label: al.name,
        playing: playingAt?.artist === level.artist && playingAt.album === j,
        artist: a,
        album: al,
      }))
    const al = a.albums[level.album]
    if (!al) return []
    const here = playingAt?.artist === level.artist && playingAt.album === level.album
    return al.songs.map((song, k) => ({
      key: `${song.id}-${k}`,
      label: song.title,
      playing: here && player.current?.index === k,
      artist: a,
      album: al,
      song,
    }))
    // level is rebuilt each render; its key says what it is.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lib, key, playingAt, player.current?.index])

  const go = (next: BrowseLevel, select: number | null) => {
    setPinned(next)
    setSel(select === null ? null : { at: levelKey(next), i: select })
  }
  const select = (i: number | null) => setSel(i === null ? null : { at: key, i })

  /** Plays song i of the album shown and goes back to following the playing album. */
  const play = (i: number) => {
    if (!artist || !album) return
    player.playAlbum(artist, album, i)
    setPinned(null)
    setSel(null)
  }

  /** Opens artist / album i, or plays song i. */
  const open = (i: number) => {
    if (level.kind === "songs") return play(i)
    openedAt.current = performance.now()
    if (level.kind === "artists") {
      track("library_artist_open", { artist: lib[i]?.name })
      go({ kind: "albums", artist: i }, playingAt?.artist === i ? playingAt.album : null)
    } else {
      // Opening an album fetches fresh Deezer preview links for its tracks.
      const opened = lib[level.artist]?.albums[i]
      track("library_album_open", { artist: lib[level.artist]?.name, album: opened?.name })
      if (opened) player.prepareAlbum(lib[level.artist], opened)
      const here = playingAt?.artist === level.artist && playingAt.album === i
      go({ kind: "songs", artist: level.artist, album: i }, here ? (player.current?.index ?? null) : null)
    }
  }

  /** Back up a level, selecting the artist / album just left. */
  const up = () => {
    if (level.kind === "songs") go({ kind: "albums", artist: level.artist }, level.album)
    else if (level.kind === "albums") go({ kind: "artists" }, level.artist)
  }

  /** Breadcrumbs: Library, the artist, the album. */
  const trail: { label: string; to: () => void }[] = [
    { label: "Library", to: () => (level.kind === "artists" ? undefined : go({ kind: "artists" }, level.artist)) },
  ]
  if (artist && level.kind !== "artists")
    trail.push({
      label: artist.name,
      to: () => (level.kind === "songs" ? go({ kind: "albums", artist: level.artist }, level.album) : undefined),
    })
  if (album) trail.push({ label: album.name, to: () => undefined })

  /** Back to the playing album's tracks. */
  const showPlaying = () => {
    setPinned(null)
    setSel(null)
  }

  /** Off: start a random track from anywhere and keep shuffling. On: stop shuffling. */
  const toggleShuffle = () => (player.shuffle ? player.setShuffle(false) : player.shuffleAll())

  /** A double-click straight after the click that opened this level (it hit the new rows). */
  const justOpened = () => performance.now() - openedAt.current < DRILL_GRACE_MS

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    const n = rows.length
    const at = selected ?? -1
    const page = Math.max(1, Math.floor((listRef.current?.clientHeight ?? 100) / 16) - 1)
    const to = (i: number) => n && select(Math.max(0, Math.min(n - 1, i)))
    let handled = true
    switch (e.key) {
      case "ArrowDown":
        to(at + 1)
        break
      case "ArrowUp":
        to(at < 0 ? 0 : at - 1)
        break
      case "PageDown":
        to(at + page)
        break
      case "PageUp":
        to(at - page)
        break
      case "Home":
        to(0)
        break
      case "End":
        to(n - 1)
        break
      case "Enter":
        if (selected !== null) open(selected)
        break
      case "ArrowRight":
        if (selected !== null && level.kind !== "songs") open(selected)
        break
      case "ArrowLeft":
      case "Backspace":
        up()
        break
      default:
        handled = false
        if (e.key.length === 1 && e.key !== " ") {
          // Type-ahead: jump to the first row starting with what was typed (ignoring "The ").
          const now = performance.now()
          const t = typed.current
          t.text = now - t.at > TYPEAHEAD_MS ? e.key.toLowerCase() : t.text + e.key.toLowerCase()
          t.at = now
          const norm = (s: string) => s.toLowerCase().replace(/^the\s+/, "")
          const from = t.text.length === 1 ? at + 1 : Math.max(0, at)
          for (let k = 0; k < n; k++) {
            const i = (from + k) % n
            if (rows[i].label.toLowerCase().startsWith(t.text) || norm(rows[i].label).startsWith(t.text)) {
              select(i)
              break
            }
          }
          handled = true
        }
    }
    if (handled) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  // Keep the list scrolled sensibly: a new level shows its selected (or playing) row, else the
  // top; moving the selection keeps it in view. Scrolls the list itself only, never ancestors.
  const lastKey = useRef<string | null>(null)
  const playingRow = rows.findIndex((r) => r.playing)
  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) return
    const fresh = lastKey.current !== key
    lastKey.current = key
    const target = selected ?? (fresh ? playingRow : -1)
    if (target < 0) {
      if (fresh) list.scrollTop = 0
      return
    }
    const row = list.children[target] as HTMLElement | undefined
    if (!row) return
    const top = row.offsetTop - list.offsetTop
    if (fresh) list.scrollTop = Math.max(0, top - (list.clientHeight - row.offsetHeight) / 2)
    else if (top < list.scrollTop) list.scrollTop = top
    else if (top + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = top + row.offsetHeight - list.clientHeight
  }, [key, selected, playingRow])

  return {
    player,
    level,
    artist,
    album,
    rows,
    showingPlaying,
    selected,
    select,
    open,
    play,
    up,
    trail,
    showPlaying,
    toggleShuffle,
    justOpened,
    /** Spread on the scrolling row container (rows must be its direct children). */
    listProps: {
      ref: listRef,
      role: "listbox",
      tabIndex: 0,
      "aria-label":
        level.kind === "artists" ? "Artists" : level.kind === "albums" ? `${artist!.name}: albums` : `${artist!.name}: ${album?.name}`,
      "aria-activedescendant": selected !== null ? `${listId}-${selected}` : undefined,
      onKeyDown,
    },
    /** The id of row i (for aria-activedescendant). */
    rowId: (i: number) => `${listId}-${i}`,
  }
}

export type LibraryBrowser = ReturnType<typeof useLibraryBrowser>

/** Songs in a set of albums. */
export const songCount = (albums: Album[]) => albums.reduce((n, al) => n + al.songs.length, 0)

const plural = (n: number, one: string) => `${n.toLocaleString()} ${one}${n === 1 ? "" : "s"}`
export { plural }

/* ------------------------------------------------------------------------------------------ */
/* BrowseBar                                                                                  */
/* ------------------------------------------------------------------------------------------ */

export type BrowseBarLook = {
  color: string
  background: string
  border: string
  /** The Shuffle button while shuffle is on. */
  activeColor: string
  activeBackground: string
}

/**
 * Back, the breadcrumb trail, "show the playing album", Shuffle. `compact` (tiny playlist
 * screens) shows only the level's own name in place of the trail and no button labels.
 */
export function BrowseBar({
  b,
  look,
  font,
  fontSize,
  height,
  compact = false,
  rootLabel = "Library",
  style,
}: {
  b: LibraryBrowser
  look: BrowseBarLook
  font: string
  fontSize: number
  height: number
  compact?: boolean
  /** The Library crumb's text. */
  rootLabel?: string
  style?: CSSProperties
}) {
  const { player, level, trail } = b
  const icon = Math.max(8, Math.round(fontSize * 1.05))
  const button: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 3,
    height: "100%",
    padding: "0 3px",
    border: "none",
    background: "transparent",
    color: "inherit",
    font: "inherit",
    cursor: "pointer",
    flex: "none",
    borderRadius: 2,
  }
  const crumbs = trail.map((c, i) => (i === 0 ? { ...c, label: rootLabel } : c))
  const shown = compact ? crumbs.slice(-1) : crumbs
  const atRoot = level.kind === "artists"
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        margin: 3,
        height,
        minHeight: height,
        boxSizing: "border-box",
        border: `1px solid ${look.border}`,
        background: look.background,
        color: look.color,
        fontFamily: font,
        fontSize,
        overflow: "hidden",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <button
        type="button"
        aria-label="Back"
        title={atRoot ? "Library" : "Back"}
        disabled={atRoot}
        onClick={b.up}
        style={{ ...button, padding: "0 1px", opacity: atRoot ? 0.35 : 1, cursor: atRoot ? "default" : "pointer" }}
      >
        <Icon size={icon} d="m15 18-6-6 6-6" />
      </button>

      <nav aria-label="Library location" style={{ display: "flex", alignItems: "center", flex: 1, minWidth: 0, overflow: "hidden" }}>
        {shown.map((c, i) => {
          const last = i === shown.length - 1
          return (
            <span key={i} style={{ display: "flex", alignItems: "center", minWidth: 0, flex: last ? "0 1 auto" : "0 2 auto" }}>
              {i > 0 && <span style={{ opacity: 0.6, padding: "0 2px", flex: "none" }}>›</span>}
              {last ? (
                <span
                  aria-current="location"
                  title={c.label}
                  style={{ overflow: "hidden", textOverflow: "ellipsis", fontWeight: compact ? undefined : "bold" }}
                >
                  {c.label}
                </span>
              ) : (
                <button
                  type="button"
                  title={c.label}
                  onClick={c.to}
                  style={{ ...button, padding: 0, flex: "0 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", display: "block" }}
                >
                  {c.label}
                </button>
              )}
            </span>
          )
        })}
      </nav>

      {!b.showingPlaying && player.current && (
        <button type="button" aria-label="Show the playing album" title={`Now playing: ${player.current.song.title}`} onClick={b.showPlaying} style={button}>
          <Icon size={icon} d={["M9 18V5l12-2v13", "M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0", "M21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0"]} />
        </button>
      )}

      <ViewAlbumButton b={b} button={button} icon={icon} look={look} compact={compact} />

      <button
        type="button"
        aria-pressed={player.shuffle}
        aria-label="Shuffle"
        title={
          player.shuffle
            ? "Shuffle is on: random songs from every artist and album. Click to turn it off."
            : "Shuffle: play random songs from every artist and album"
        }
        onClick={b.toggleShuffle}
        style={{
          ...button,
          color: player.shuffle ? look.activeColor : "inherit",
          background: player.shuffle ? look.activeBackground : "transparent",
          opacity: player.shuffle ? 1 : 0.85,
        }}
      >
        <Icon size={icon} d={SHUFFLE_ICON} />
        {!compact && <span>Shuffle</span>}
      </button>
    </div>
  )
}

/**
 * View Album: shows the album window for the album being browsed (an album's tracks, or the album
 * picked in an artist's list), else the playing one. Lit while the window shows that album;
 * clicking it again hides the window.
 */
function ViewAlbumButton({
  b,
  button,
  icon,
  look,
  compact,
}: {
  b: LibraryBrowser
  button: CSSProperties
  icon: number
  look: BrowseBarLook
  compact: boolean
}) {
  const [open, setOpen] = useAlbumWindow()
  const picked = useViewedAlbum()
  const { player, level, rows, selected } = b
  const chosen = level.kind === "albums" && selected !== null ? rows[selected] : undefined
  const target =
    b.artist && b.album
      ? { artist: b.artist, album: b.album }
      : chosen?.album
        ? { artist: chosen.artist, album: chosen.album }
        : null
  const shown = picked?.album ?? player.current?.album ?? player.playlist?.album
  const showing = open && (!target || target.album === shown)
  return (
    <button
      type="button"
      aria-pressed={showing}
      aria-label="View Album"
      title={showing ? "Hide the album info" : "View the album's info and cover"}
      onClick={() => {
        const about = target ?? player.current ?? player.playlist
        track("album_view", { artist: about?.artist.name, album: about?.album.name, open: !showing })
        if (showing) return setOpen(false)
        viewAlbum(target && target.album !== (player.current?.album ?? player.playlist?.album) ? target : null)
        setOpen(true)
      }}
      style={{
        ...button,
        color: showing ? look.activeColor : "inherit",
        background: showing ? look.activeBackground : "transparent",
        opacity: showing ? 1 : 0.85,
      }}
    >
      <Icon size={icon} d={ALBUM_ICON} />
      {!compact && <span>View Album</span>}
    </button>
  )
}

/** A record sleeve with its disc (Lucide "disc-album"). */
const ALBUM_ICON = ["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0", "M12 12h.01"]

const SHUFFLE_ICON = [
  "M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22",
  "m18 2 4 4-4 4",
  "M2 6h1.9c1.5 0 2.9.9 3.6 2.2",
  "M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8",
  "m18 14 4 4-4 4",
]

/** A stroked 24×24 icon in the text colour (Lucide paths). */
function Icon({ d, size }: { d: string | string[]; size: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flex: "none", display: "block" }}
    >
      {(Array.isArray(d) ? d : [d]).map((p) => (
        <path key={p} d={p} />
      ))}
    </svg>
  )
}
