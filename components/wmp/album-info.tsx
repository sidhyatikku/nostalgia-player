"use client"

// The album window's contents, which each skin frames in its own chrome: the playing album from
// the record-company collection, on two pages.
//
// - "info" (the one to open on): the cover, title, artist, year, type, length, rating, genres,
//   the description, release / edition details, links (MusicBrainz, Wikipedia, AllMusic,
//   Discogs, Wikidata, Deezer) and the artist's other albums (click one to play it). Clicking
//   the cover zooms it.
// - "art": the zoomed cover, filling the window (click to go back).
//
// The details load on demand from public/album-info/<id>.json (scripts/build-music-library.mjs).

import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { albumInfoUrl, type Album, type Artist } from "@/lib/music-library"
import { ptToPx } from "./geometry"
import { useBoolPref } from "./prefs"
import { WindowContext } from "./window"
import { track } from "@/lib/analytics"
import { isTouch } from "@/lib/device"

/**
 * Whether the album window is shown: one setting for every skin. Open by default on desktop;
 * closed by default on phones and tablets, where it would cover the skin (one tap on View Album
 * or the skin's toggle opens it, and that's remembered). The library's View Album button, each
 * skin's close button and its now-playing title all flip it.
 */
export function useAlbumWindow(): [boolean, (open: boolean) => void] {
  const [open, set] = useBoolPref("_global", "albumWindow", !isTouch())
  const setOpen = useCallback(
    (next: boolean) => {
      if (next !== open) track("album_info_toggle", { open: next })
      set(next)
    },
    [open, set],
  )
  return [open, setOpen]
}

/** An album picked to view (the library's View Album), shown instead of the playing one. */
export type ViewedAlbum = { artist: Artist; album: Album } | null

let viewed: ViewedAlbum = null
const viewedListeners = new Set<() => void>()

/** Shows `v` in the album window (null: back to the playing album). */
export function viewAlbum(v: ViewedAlbum) {
  viewed = v
  viewedListeners.forEach((l) => l())
}

/** The album picked to view, if any. */
export function useViewedAlbum(): ViewedAlbum {
  return useSyncExternalStore(
    (l) => {
      viewedListeners.add(l)
      return () => viewedListeners.delete(l)
    },
    () => viewed,
    () => null,
  )
}

export type AlbumInfo = {
  title: string
  artist: string
  year: number | null
  releaseDate: string | null
  type: string | null
  description: string | null
  genres: string[]
  rating: { value_out_of_5: number; votes: number } | null
  edition: { title: string | null; disambiguation: string | null; date: string | null; country: string | null } | null
  totalTracks: number
  totalLength: string | null
  links: Record<string, string>
}

const cache = new Map<string, Promise<AlbumInfo | null>>()

/** The album's details (cached; null when there's no info file or it can't be read). */
export function loadAlbumInfo(album: Album): Promise<AlbumInfo | null> {
  let p = cache.get(album.id)
  if (!p) {
    const get = () =>
      fetch(albumInfoUrl(album))
        .then((r) => (r.ok ? (r.json() as Promise<AlbumInfo>) : null))
        .catch(() => null)
    // The host sometimes fails a request under load: one more try a second later.
    p = get().then((info) => info ?? new Promise<AlbumInfo | null>((resolve) => setTimeout(() => resolve(get()), 1000)))
    cache.set(album.id, p)
    p.then((info) => info === null && cache.delete(album.id))
  }
  return p
}

/** The album's details: undefined while loading, null when there are none. */
export function useAlbumInfo(album: Album | undefined): AlbumInfo | null | undefined {
  const [loaded, setLoaded] = useState<{ id: string; info: AlbumInfo | null } | null>(null)
  useEffect(() => {
    if (!album) return
    let live = true
    loadAlbumInfo(album).then((info) => live && setLoaded({ id: album.id, info }))
    return () => {
      live = false
    }
  }, [album])
  if (!album) return null
  return loaded?.id === album.id ? loaded.info : undefined
}

export type AlbumPage = "art" | "info"

/**
 * Keeps the panel square (so the zoomed cover fills it): when its w × h aren't 1:1, the window
 * it's in grows its shorter side by the difference. Resizing the window by hand then stays
 * square too. If the panel doesn't follow the window's size (a fixed-size frame), the window
 * goes back to its size and the panel is left as it is.
 */
function useSquareWindow(w: number, h: number) {
  const win = useContext(WindowContext)
  const st = useRef<{ off: boolean; pending: { ww: number; wh: number; w: number; h: number } | null; n: number; at: number }>({
    off: false,
    pending: null,
    n: 0,
    at: 0,
  })
  useLayoutEffect(() => {
    const t = st.current
    if (!win || t.off) return
    const cw = Math.round(w)
    const ch = Math.round(h)
    if (t.pending) {
      const p = t.pending
      if (win.w === p.ww && win.h === p.wh) return // the resize hasn't landed yet
      t.pending = null
      if (cw === p.w && ch === p.h) {
        t.off = true
        win.setSize(p.ww, p.wh)
        return
      }
    }
    const d = cw - ch
    if (Math.abs(d) <= 1) return
    const now = performance.now()
    if (now - t.at > 1000) t.n = 0
    if (t.n >= 6) return
    t.n++
    t.at = now
    t.pending = { ww: win.w, wh: win.h, w: cw, h: ch }
    if (d > 0) win.setSize(win.w, win.h + d)
    else win.setSize(win.w - d, win.h)
  })
}

export type AlbumInfoLook = {
  background: string
  /** Body text. */
  color: string
  /** Title, stars, link and chip highlights. */
  accent: string
  /** Secondary text (artist line, labels). Default: color at 65% opacity. */
  muted?: string
  /** Dividers and chip / link borders. Default: muted. */
  border?: string
  font?: string
  sizePt?: number
  /** The title's font (default: font). */
  titleFont?: string
}

const LINK_LABELS: Record<string, string> = {
  musicbrainz: "MusicBrainz",
  wikipedia: "Wikipedia",
  allmusic: "AllMusic",
  discogs: "Discogs",
  wikidata: "Wikidata",
  deezer: "Deezer",
}

function formatDate(value: string | null) {
  if (!value) return null
  if (/^\d{4}$/.test(value)) return value
  const date = new Date(`${value.length === 7 ? `${value}-01` : value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString("en-US", value.length === 7 ? { year: "numeric", month: "long" } : { year: "numeric", month: "long", day: "numeric" })
}

/** The cover, or a note on a tinted square when there is none. */
function Cover({ album, size, look, style }: { album: Album | undefined; size?: number; look: AlbumInfoLook; style?: CSSProperties }) {
  const [failed, setFailed] = useState<string | null>(null)
  const src = album?.coverUrl && failed !== album.coverUrl ? album.coverUrl : null
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={album ? `${album.name} cover` : ""}
      draggable={false}
      onError={() => setFailed(src)}
      style={{ display: "block", width: size, height: size, objectFit: "contain", ...style }}
    />
  ) : (
    <div
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        display: "grid",
        placeItems: "center",
        background: `color-mix(in srgb, ${look.accent} 14%, transparent)`,
        color: look.accent,
        fontSize: size ? size * 0.4 : 48,
        ...style,
      }}
    >
      ♪
    </div>
  )
}

/**
 * The album window's contents for the playing (or cued) album. `page` / `onPage` let the skin's
 * own buttons flip between the art viewer and the info page; clicking the cover flips too.
 */
export function AlbumInfoPanel({
  w,
  h,
  look,
  page,
  onPage,
}: {
  w: number
  h: number
  look: AlbumInfoLook
  page: AlbumPage
  onPage: (page: AlbumPage) => void
}) {
  useSquareWindow(w, h)
  const player = usePlayer()
  const picked = useViewedAlbum()
  const playing = player.current?.album ?? player.playlist?.album
  // A new album starting to play takes the window back from a picked one.
  const lastPlaying = useRef(playing)
  useEffect(() => {
    if (lastPlaying.current !== playing) {
      lastPlaying.current = playing
      viewAlbum(null)
    }
  }, [playing])
  const artist: Artist | undefined = picked?.artist ?? player.current?.artist ?? player.playlist?.artist
  const album: Album | undefined = picked?.album ?? playing
  const info = useAlbumInfo(album)
  const font = `"${look.font ?? "Tahoma"}", Tahoma, Verdana, sans-serif`
  const fontSize = ptToPx(look.sizePt ?? 8)
  const muted = look.muted ?? `color-mix(in srgb, ${look.color} 65%, transparent)`
  const border = look.border ?? muted

  const root: CSSProperties = {
    width: w,
    height: h,
    background: look.background,
    color: look.color,
    fontFamily: font,
    fontSize,
    lineHeight: 1.35,
    pointerEvents: "auto",
    position: "relative",
    // Both axes spelled out: the info page scrolls vertically (mixing the shorthand in breaks re-renders).
    overflowX: "hidden",
    overflowY: "hidden",
  }
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation()

  if (!album || !artist)
    return (
      <div onPointerDown={stop} style={{ ...root, display: "grid", placeItems: "center", color: muted }}>
        No album
      </div>
    )

  if (page === "art")
    return (
      <div
        data-album-panel=""
      onPointerDown={stop}
        onClick={() => onPage("info")}
        title="Back to album info"
        style={{ ...root, cursor: "pointer", display: "grid", placeItems: "center", padding: 6, boxSizing: "border-box" }}
      >
        <Cover album={album} look={look} style={{ width: "100%", height: "100%" }} />
        <div
          style={{
            position: "absolute",
            insetInline: 0,
            bottom: 0,
            padding: "14px 8px 5px",
            background: `linear-gradient(transparent, ${look.background})`,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          <b style={{ color: look.accent }}>{album.name}</b>
          <span style={{ color: muted }}> · {artist.name}</span>
        </div>
      </div>
    )

  const thumb = Math.round(Math.min(110, Math.max(56, w * 0.3)))
  const year = info?.year ?? album.year
  const meta = [year, info?.type, `${album.songs.length} tracks`, info?.totalLength].filter(Boolean).join(" · ")
  const released = formatDate(info?.releaseDate ?? null)
  const edition = info?.edition && [info.edition.disambiguation, info.edition.country].filter(Boolean).join(", ")
  const links = Object.entries(info?.links ?? {})
  const others = artist.albums.filter((a) => a !== album)

  const section = (title: string, children: ReactNode) => (
    <section style={{ marginTop: 10, paddingTop: 8, borderTop: `1px solid ${border}` }}>
      <div style={{ color: muted, fontSize: fontSize * 0.92, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 4 }}>{title}</div>
      {children}
    </section>
  )

  return (
    <div
      data-album-panel=""
      onPointerDown={stop}
      style={{ ...root, overflowY: "auto", padding: 8, boxSizing: "border-box", scrollbarWidth: "thin", scrollbarColor: `${look.accent} ${look.background}`, touchAction: "pan-y", userSelect: "text" }}
    >
      <div style={{ display: "flex", gap: 10 }}>
        <button
          type="button"
          onClick={() => {
            track("album_cover_zoom", { artist: artist.name, album: album.name })
            onPage("art")
          }}
          title="View the cover"
          style={{ flex: "none", padding: 0, border: "none", background: "none", cursor: "zoom-in" }}
        >
          <Cover album={album} size={thumb} look={look} />
        </button>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: look.accent, fontWeight: "bold", fontSize: fontSize * 1.3, lineHeight: 1.2, fontFamily: look.titleFont ? `"${look.titleFont}", ${font}` : undefined }}>
            {album.name}
          </div>
          <div style={{ marginTop: 2 }}>{artist.name}</div>
          <div style={{ color: muted, marginTop: 2 }}>{meta}</div>
          {info?.rating && (
            <div style={{ marginTop: 3 }} title={`${info.rating.value_out_of_5} out of 5`}>
              <span style={{ color: look.accent, letterSpacing: 1 }} aria-label={`Rated ${info.rating.value_out_of_5} out of 5`}>
                {"★★★★★".slice(0, Math.round(info.rating.value_out_of_5))}
                <span style={{ opacity: 0.3 }}>{"★★★★★".slice(Math.round(info.rating.value_out_of_5))}</span>
              </span>
              <span style={{ color: muted }}>
                {" "}
                {info.rating.votes} {info.rating.votes === 1 ? "vote" : "votes"}
              </span>
            </div>
          )}
        </div>
      </div>

      {info === undefined && <div style={{ color: muted, marginTop: 10 }}>Loading…</div>}

      {!!info?.genres.length && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 8 }}>
          {info.genres.map((g) => (
            <span key={g} style={{ border: `1px solid ${border}`, borderRadius: 3, padding: "0 5px", color: look.color }}>
              {g}
            </span>
          ))}
        </div>
      )}

      {info?.description && section("About", <p style={{ margin: 0, whiteSpace: "pre-line" }}>{info.description}</p>)}

      {(released || edition) &&
        section(
          "Release",
          <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "auto 1fr", columnGap: 8, rowGap: 2 }}>
            {released && (
              <>
                <dt style={{ color: muted }}>Released</dt>
                <dd style={{ margin: 0 }}>{released}</dd>
              </>
            )}
            {edition && (
              <>
                <dt style={{ color: muted }}>Edition</dt>
                <dd style={{ margin: 0 }}>{edition}</dd>
              </>
            )}
          </dl>,
        )}

      {links.length > 0 &&
        section(
          "Links",
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {links.map(([key, url]) => (
              <a
                key={key}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: look.accent, border: `1px solid ${border}`, borderRadius: 3, padding: "1px 6px", textDecoration: "none" }}
              >
                {LINK_LABELS[key] ?? key}
              </a>
            ))}
          </div>,
        )}

      {others.length > 0 &&
        section(
          `More by ${artist.name}`,
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {others.map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  title={`Play ${a.name}`}
                  onClick={() => {
                    track("album_more_by_play", { artist: artist.name, album: a.name })
                    player.playAlbum(artist, a, 0)
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    width: "100%",
                    padding: "2px 0",
                    border: "none",
                    background: "none",
                    color: look.color,
                    font: "inherit",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <Cover album={a} size={Math.round(fontSize * 2.2)} look={look} style={{ flex: "none" }} />
                  <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.name}</span>
                  {a.year && <span style={{ color: muted, flex: "none" }}>{a.year}</span>}
                </button>
              </li>
            ))}
          </ul>,
        )}
    </div>
  )
}
