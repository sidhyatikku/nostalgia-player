#!/usr/bin/env node
/**
 * Builds lib/library.json, the music library the skins browse and play, from the record-company
 * collection (github.com/sidhyatikku/record-company, data/albums/Album Info/<Artist>/<Album>.json).
 *
 *   node scripts/build-music-library.mjs [path/to/record-company]   (default: ../../record-company)
 *
 * Keeps what the player needs: artist, album title, year, the Deezer album id (from links.deezer)
 * and each track's title, length and Deezer track id. Preview URLs are left out on purpose: they
 * are signed and expire, so the player fetches fresh ones from Deezer when an album is opened.
 *
 * Output shape (compact arrays, decoded by lib/music-library.ts):
 *   { source, generatedAt, artists: [[name, [[title, year, deezerAlbumId, [[title, length, deezerTrackId], ...], id, hasCover], ...]], ...] }
 *
 * Also, for the album info windows (loaded on demand), per album id (albumId() below: a hash of
 * the album's info file path, since a few different albums share an artist and title):
 *   public/album-info/<id>.json   description, genres, rating, release date, edition, links
 *   public/covers/<id>.webp       the cover, copied from record-company's web-sized covers
 */

import { existsSync } from "node:fs"
import { copyFile, mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, "..")
const source = path.resolve(process.argv[2] ?? path.join(repo, "..", "..", "record-company"))
const infoDir = path.join(source, "data", "albums", "Album Info")
const out = path.join(repo, "lib", "library.json")
const infoOut = path.join(repo, "public", "album-info")
const coversOut = path.join(repo, "public", "covers")

if (!existsSync(infoDir)) {
  console.error(`No album info at ${infoDir}\nPass the record-company checkout: node scripts/build-music-library.mjs <path>`)
  process.exit(1)
}

/** FNV-1a, base 36, of the album's "Artist/Album.json" path in Album Info: its id. */
function albumId(file) {
  let h = 2166136261
  const value = file
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(36)
}

// record-company's manifest says where each album's web-sized cover is (public/covers/...).
const manifest = JSON.parse(await readFile(path.join(source, "data", "library.json"), "utf8"))
const coverFile = new Map(
  manifest.albums
    .filter((a) => typeof a.cover === "string" && a.cover.startsWith("/covers/"))
    .map((a) => [`${a.artist}\u0000${a.title}`, path.join(source, "public", decodeURIComponent(a.cover))]),
)

/** Only https links, never Spotify (record-company strips those too). */
const cleanLinks = (links) =>
  Object.fromEntries(
    Object.entries(links ?? {}).filter(([k, v]) => typeof v === "string" && v.startsWith("https://") && !/spotify/i.test(k + v)),
  )

const deezerId = (link) => {
  const m = typeof link === "string" ? link.match(/^https:\/\/www\.deezer\.com\/(?:[a-z]{2}\/)?album\/(\d{1,15})/) : null
  return m ? m[1] : null
}
const id = (v) => (v != null && /^\d{1,15}$/.test(String(v)) ? String(v) : null)
const length = (v) => (typeof v === "string" && /^\d{1,3}:\d{2}(:\d{2})?$/.test(v) ? v : null)

/** Artists sort like a record shelf: names starting with a non-letter first, then A-Z ignoring "The ". */
const sortKey = (name) => {
  const k = name.trim().replace(/^the\s+/i, "")
  return `${/^[a-z]/i.test(k) ? "1" : "0"}${k.toLowerCase()}`
}

const byArtist = new Map()
const infos = new Map()
const covers = new Map()
let files = 0
let skipped = 0
for (const dir of await readdir(infoDir, { withFileTypes: true })) {
  if (!dir.isDirectory() || dir.name.startsWith(".")) continue
  for (const file of await readdir(path.join(infoDir, dir.name))) {
    if (!file.endsWith(".json")) continue
    files++
    const data = JSON.parse(await readFile(path.join(infoDir, dir.name, file), "utf8"))
    const tracks = (data.tracklist?.discs ?? []).flatMap((disc) =>
      (disc.tracks ?? []).map((t, j) => [String(t.title ?? `Track ${j + 1}`), length(t.length), id(t.deezer?.id)]),
    )
    const artist = typeof data.artist === "string" ? data.artist.trim() : ""
    const title = typeof data.title === "string" ? data.title.trim() : ""
    if (!artist || !title || !tracks.length) {
      skipped++
      continue
    }
    const year = data.year != null ? String(data.year) : null
    const date = data.release_date ?? (year ? `${year}` : "9999")
    const key = albumId(`${dir.name}/${file}`)
    if (infos.has(key)) throw new Error(`Album id collision: ${dir.name}/${file} (${key})`)
    const edition = data.tracklist?.edition
    infos.set(key, {
      title,
      artist,
      year: data.year ?? null,
      releaseDate: data.release_date ?? null,
      type: data.type || null,
      description: data.description || null,
      genres: Array.isArray(data.genres) ? data.genres : [],
      rating: data.rating?.value_out_of_5 != null ? data.rating : null,
      edition: edition
        ? { title: edition.title ?? null, disambiguation: edition.disambiguation ?? null, date: edition.date ?? null, country: edition.country ?? null }
        : null,
      totalTracks: data.tracklist?.total_tracks ?? tracks.length,
      totalLength: data.tracklist?.total_length ?? null,
      links: cleanLinks(data.links),
    })
    const cover = coverFile.get(`${data.artist}\u0000${data.title}`) ?? coverFile.get(`${artist}\u0000${title}`)
    if (cover && existsSync(cover)) covers.set(key, cover)
    if (!byArtist.has(artist)) byArtist.set(artist, [])
    byArtist.get(artist).push({ date, album: [title, year, deezerId(data.links?.deezer), tracks, key, covers.has(key) ? 1 : 0] })
  }
}

const artists = [...byArtist.entries()]
  .sort(([a], [b]) => sortKey(a).localeCompare(sortKey(b)))
  .map(([name, albums]) => [
    name,
    albums.sort((a, b) => a.date.localeCompare(b.date) || a.album[0].localeCompare(b.album[0])).map((a) => a.album),
  ])

const albums = artists.reduce((n, [, al]) => n + al.length, 0)
const songs = artists.reduce((n, [, al]) => n + al.reduce((m, a) => m + a[3].length, 0), 0)
await writeFile(
  out,
  JSON.stringify({ source: "record-company/data/albums", generatedAt: new Date().toISOString(), artists }),
)
console.log(`${files} info files → ${artists.length} artists, ${albums} albums, ${songs} songs (${skipped} skipped: no tracklist)`)
console.log(`Wrote ${path.relative(repo, out)}`)

// Album info files and covers: rewrite the info, copy covers that changed, drop leftovers.
await mkdir(infoOut, { recursive: true })
await mkdir(coversOut, { recursive: true })
for (const [id, info] of infos) await writeFile(path.join(infoOut, `${id}.json`), JSON.stringify(info))
let copied = 0
for (const [id, src] of covers) {
  const dest = path.join(coversOut, `${id}.webp`)
  const [a, b] = await Promise.all([stat(src), stat(dest).catch(() => null)])
  if (b && b.size === a.size) continue
  await copyFile(src, dest)
  copied++
}
let removed = 0
for (const [dir, keep, ext] of [[infoOut, infos, ".json"], [coversOut, covers, ".webp"]])
  for (const f of await readdir(dir))
    if (!keep.has(f.replace(ext, ""))) {
      await rm(path.join(dir, f))
      removed++
    }
console.log(`Wrote ${infos.size} album info files, ${covers.size} covers (${copied} copied, ${removed} stale files removed)`)
