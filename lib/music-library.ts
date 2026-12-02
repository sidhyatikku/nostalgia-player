// The music library: the record-company collection (github.com/sidhyatikku/record-company,
// data/albums), built into lib/library.json by scripts/build-music-library.mjs. Songs play as
// Deezer previews: lib/deezer.ts fetches fresh, signed preview links when an album is opened.
// Each album's cover (public/covers/<id>.webp) and info (public/album-info/<id>.json, for the
// album info windows) come from the same collection.

import data from "./library.json"

export interface Song {
  /** Stable id: the Deezer track id when known, else derived from artist, album and position. */
  id: string
  title: string
  /** "m:ss" length of the full track (previews are 30 s clips). */
  duration?: string
  /** Deezer track id, for a direct preview lookup when the album's tracklist doesn't match. */
  deezerId?: string
}

export interface Album {
  /** Stable id (a hash of its record-company info file): names its cover and info file. */
  id: string
  name: string
  year?: string
  songs: Song[]
  /** Cover art: record-company's, else Deezer's album image when the album is linked to Deezer. */
  coverUrl?: string
  /** Deezer album id (from the collection's links.deezer). */
  deezerId?: string
}

export interface Artist {
  name: string
  albums: Album[]
  photoUrl?: string
}

type RawTrack = [title: string, length: string | null, deezerId: string | null]
type RawAlbum = [title: string, year: string | null, deezerId: string | null, tracks: RawTrack[], id: string, hasCover: 0 | 1]
type RawArtist = [name: string, albums: RawAlbum[]]

/** FNV-1a, base 36: a short, stable id for tracks Deezer doesn't know. */
function hash(value: string) {
  let h = 2166136261
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(36)
}

/** Deezer's album image endpoint redirects to the cover at the asked size. */
export const deezerCover = (albumId: string, size: "small" | "medium" | "big" | "xl" = "big") =>
  `https://api.deezer.com/album/${albumId}/image?size=${size}`

export const musicLibrary: Artist[] = (data.artists as unknown as RawArtist[]).map(([name, albums]) => ({
  name,
  albums: albums.map(([title, year, albumId, tracks, id, hasCover]) => ({
    id,
    name: title,
    year: year ?? undefined,
    deezerId: albumId ?? undefined,
    coverUrl: hasCover ? `/covers/${id}.webp` : albumId ? deezerCover(albumId) : undefined,
    songs: tracks.map(([song, length, trackId], i) => ({
      id: trackId ?? `rc-${hash(`${name}\u0000${title}\u0000${i}`)}`,
      title: song,
      duration: length ?? undefined,
      deezerId: trackId ?? undefined,
    })),
  })),
}))

/** The album's info file (description, genres, rating, release, links), for the info windows. */
export const albumInfoUrl = (album: Album) => `/album-info/${album.id}.json`
