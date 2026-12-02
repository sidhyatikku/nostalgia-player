// Song previews from Deezer's public API, fetched live in the browser (the site is static).
//
// Same approach as record-company's /api/deezer/album and /api/preview routes:
// 1. An album's Deezer tracklist (its id from the collection, or a scored album search) gives a
//    fresh, signed 30-second preview for each track, paired with ours by Deezer id, then
//    normalised title, then position. Preview links expire, so they are never stored: opening an
//    album fetches them fresh, and a link close to expiry is fetched again.
// 2. A track the album lookup can't match falls back to its own Deezer id, then a track search.
//
// api.deezer.com sends no CORS headers, so requests use its JSONP mode (output=jsonp); the
// preview MP3s themselves (*.dzcdn.net) play in a plain <audio> element.

import type { Album, Artist } from "./music-library"

const API = "https://api.deezer.com"
const TIMEOUT_MS = 10_000
/** A fresh fetch (opening an album) reuses links younger than this. */
const REUSE_MS = 60_000
/** Links are fetched again this long before they expire. */
const EXPIRY_MARGIN_MS = 5 * 60_000
/** Links with no readable expiry are treated as good for this long. */
const DEFAULT_LIFE_MS = 30 * 60_000

type DzTrack = { id: number; title: string; title_short?: string; preview?: string; album?: { title?: string } }
type DzAlbum = { id: number; title: string; nb_tracks?: number; record_type?: string; artist?: { name?: string } }

let seq = 0

/** GET an api.deezer.com path via JSONP; null on any failure, timeout or API error. */
function jsonp<T>(path: string): Promise<T | null> {
  if (typeof document === "undefined") return Promise.resolve(null)
  return new Promise((resolve) => {
    const name = `__dz${Date.now().toString(36)}${seq++}`
    const w = window as unknown as Record<string, unknown>
    const script = document.createElement("script")
    let settled = false
    const finish = (value: T | null) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      script.remove()
      // An answer arriving after the timeout lands on a no-op instead of an undefined global.
      w[name] = () => {}
      setTimeout(() => delete w[name], 60_000)
      resolve(value)
    }
    w[name] = (json: (T & { error?: unknown }) | null) => finish(json && !json.error ? json : null)
    const timer = setTimeout(() => finish(null), TIMEOUT_MS)
    script.onerror = () => finish(null)
    script.async = true
    script.referrerPolicy = "no-referrer"
    script.src = `${API}${path}${path.includes("?") ? "&" : "?"}output=jsonp&callback=${name}`
    document.head.appendChild(script)
  })
}

export function isDeezerPreview(url: unknown): url is string {
  if (typeof url !== "string") return false
  try {
    const { protocol, hostname } = new URL(url)
    return protocol === "https:" && hostname.endsWith(".dzcdn.net")
  } catch {
    return false
  }
}

/** When a signed preview link stops working (its hdnea=exp=<unix seconds>), in ms. */
function expiresAt(url: string, fetchedAt: number) {
  const m = url.match(/exp=(\d{9,11})/)
  return m ? Number(m[1]) * 1000 : fetchedAt + DEFAULT_LIFE_MS
}
const usable = (url: string, fetchedAt: number) => expiresAt(url, fetchedAt) - EXPIRY_MARGIN_MS > Date.now()

function normalize(value: string | undefined) {
  return (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\(.*?\)|\[.*?\]/g, "")
    .replace(/[^a-z0-9]+/g, "")
}

/** Search-safe text: no quotes or backslashes, bounded length. */
const clean = (value: string) => value.replace(/["\\]/g, " ").trim().slice(0, 200)

async function findAlbumId(artist: string, title: string) {
  const q = encodeURIComponent(`artist:"${clean(artist)}" album:"${clean(title)}"`)
  const result = await jsonp<{ data?: DzAlbum[] }>(`/search/album?q=${q}&limit=15`)
  const candidates = result?.data ?? []
  if (!candidates.length) return null
  const wantTitle = normalize(title)
  const wantArtist = normalize(artist)
  const score = (a: DzAlbum) =>
    (normalize(a.title) === wantTitle ? 4 : normalize(a.title).startsWith(wantTitle) ? 2 : 0) +
    (normalize(a.artist?.name) === wantArtist ? 2 : 0) +
    (a.record_type === "album" ? 1 : 0)
  return String([...candidates].sort((a, b) => score(b) - score(a) || (b.nb_tracks ?? 0) - (a.nb_tracks ?? 0))[0].id)
}

/**
 * Per track of the album: a preview link, null (Deezer has the track but no preview), or
 * undefined (no match in Deezer's tracklist).
 */
type AlbumPreviews = { fetchedAt: number; ok: boolean; previews: (string | null | undefined)[] }

const albumIds = new Map<Album, string | null>()
const albums = new Map<Album, { at: number; result: Promise<AlbumPreviews> }>()

async function fetchAlbumPreviews(artist: Artist, album: Album): Promise<AlbumPreviews> {
  const fetchedAt = Date.now()
  const none: AlbumPreviews = { fetchedAt, ok: false, previews: album.songs.map(() => undefined) }
  let id = album.deezerId ?? albumIds.get(album)
  if (id === undefined) {
    id = await findAlbumId(artist.name, album.name)
    albumIds.set(album, id)
  }
  if (!id) return { ...none, ok: true }
  const result = await jsonp<{ data?: DzTrack[] }>(`/album/${id}/tracks?limit=200`)
  if (!result) return none
  const theirs = (result.data ?? []).map((t) => ({
    id: String(t.id),
    title: t.title_short ?? t.title,
    preview: isDeezerPreview(t.preview) ? t.preview : null,
  }))
  const byId = new Map(theirs.map((t) => [t.id, t]))
  const byTitle = new Map(theirs.map((t) => [normalize(t.title), t]))
  const sameLength = theirs.length === album.songs.length
  return {
    fetchedAt,
    ok: true,
    previews: album.songs.map((song, i) => {
      const match =
        (song.deezerId ? byId.get(song.deezerId) : undefined) ??
        byTitle.get(normalize(song.title)) ??
        (sameLength ? theirs[i] : undefined)
      return match ? match.preview : undefined
    }),
  }
}

/**
 * The album's preview links, fetched once and reused while they're valid. `fresh` (the user
 * opened the album) fetches them again unless they were fetched within the last minute.
 */
export function albumPreviews(artist: Artist, album: Album, { fresh = false } = {}): Promise<AlbumPreviews> {
  const cached = albums.get(album)
  const age = cached ? Date.now() - cached.at : Infinity
  if (cached && age < (fresh ? REUSE_MS : DEFAULT_LIFE_MS)) return cached.result
  const result = fetchAlbumPreviews(artist, album)
  albums.set(album, { at: Date.now(), result })
  // Don't keep a failed lookup (network trouble): the next request tries again.
  result.then((r) => {
    if (!r.ok && albums.get(album)?.result === result) albums.delete(album)
  })
  return result
}

/** Opening an album: fetch its preview links fresh, in the background. */
export function prefetchAlbum(artist: Artist, album: Album) {
  void albumPreviews(artist, album, { fresh: true })
}

const singles = new Map<string, { at: number; url: string | null }>()

async function fetchTrackPreview(artist: Artist, album: Album, index: number): Promise<string | null> {
  const song = album.songs[index]
  if (!song) return null
  if (song.deezerId) {
    const track = await jsonp<DzTrack>(`/track/${song.deezerId}`)
    if (isDeezerPreview(track?.preview)) return track.preview
  }
  const q = encodeURIComponent(`artist:"${clean(artist.name)}" track:"${clean(song.title)}"`)
  const result = await jsonp<{ data?: DzTrack[] }>(`/search?q=${q}&limit=10`)
  const candidates = (result?.data ?? []).filter((t) => isDeezerPreview(t.preview))
  const want = normalize(album.name)
  const sameAlbum = candidates.find((t) => normalize(t.album?.title) === want)
  return (sameAlbum ?? candidates[0])?.preview ?? null
}

/**
 * A playable preview link for track `index` of the album, or null if Deezer has none.
 * `retry` drops every cached link for it first (the last one failed to play).
 */
export async function trackPreview(artist: Artist, album: Album, index: number, { retry = false } = {}): Promise<string | null> {
  const song = album.songs[index]
  if (!song) return null
  const key = `${artist.name}\u0000${album.name}\u0000${index}`
  if (retry) {
    albums.delete(album)
    singles.delete(key)
  }
  let fromAlbum = await albumPreviews(artist, album)
  let url = fromAlbum.previews[index]
  if (url && !usable(url, fromAlbum.fetchedAt)) {
    fromAlbum = await albumPreviews(artist, album, { fresh: true })
    url = fromAlbum.previews[index]
  }
  if (url && usable(url, fromAlbum.fetchedAt)) return url

  // A miss is remembered briefly (it may have been the network), a link while it's valid.
  const hit = singles.get(key)
  if (hit && (hit.url ? usable(hit.url, hit.at) : Date.now() - hit.at < EXPIRY_MARGIN_MS)) return hit.url
  const single = await fetchTrackPreview(artist, album, index)
  singles.set(key, { at: Date.now(), url: single })
  return single
}
