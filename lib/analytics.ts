// Analytics: events pushed to Google Tag Manager's dataLayer (app/layout.tsx loads the
// container; GA4 receives them through a GA4 Event tag on a Custom Event trigger, with the
// parameters below as Data Layer Variables).
//
// Microsoft Clarity (also loaded in app/layout.tsx) gets each event's name as a Clarity event and
// the skin on screen as the "skin" tag, so recordings and heatmaps can be filtered by both.
//
// Every event carries the skin on screen (skin_id, skin_title). GTM keeps dataLayer values
// between pushes, so each push also clears the parameters earlier events set and this one
// doesn't, so nothing leaks from one event into the next.
//
// Events
//   skin_open            skin_id, skin_title, method (home | previous | next | link | back_forward | full_mode), home_moves, home_input
//   skin_engagement      seconds on a skin while the page was visible (sent on leaving it or hiding the page)
//   return_home          via (grid_button | close | full_mode | back_forward)
//   song_play            artist, album, song, shuffle
//   song_pause / song_stop  artist, album, song, position_s
//   song_complete        artist, album, song
//   song_skip            direction (next | previous), artist, album, song
//   autoplay_advance     artist, album, song, shuffle (the next track started on its own)
//   preview_unavailable  artist, album, song (no Deezer preview; skipped)
//   shuffle_all          (the library's Shuffle button: shuffle on, a random track)
//   shuffle_toggle / repeat_toggle / mute_toggle / srs_wow   enabled
//   library_artist_open  artist
//   library_album_open   artist, album
//   album_view           artist, album, open (the library's View Album)
//   album_info_toggle    open
//   library_toggle       open (the playlist / library window, one setting for every skin)
//   album_cover_zoom     artist, album
//   album_more_by_play   artist, album
//   eq_preset            preset
//   vis_preset           preset
//   outbound_link        url, domain

type Value = string | number | boolean
export type EventParams = Record<string, Value | null | undefined>

declare global {
  interface Window {
    dataLayer?: unknown[]
    clarity?: (...args: unknown[]) => void
  }
}

let skin: { skin_id: string; skin_title: string } | null = null
const seen = new Set<string>()

/** The skin on screen (null on the home screen): every event carries it. */
export function setAnalyticsSkin(next: { id: string; title: string } | null) {
  skin = next ? { skin_id: next.id, skin_title: next.title } : null
  if (typeof window !== "undefined" && typeof window.clarity === "function") window.clarity("set", "skin", next?.id ?? "home")
}

/** Pushes `event` with `params` (plus the skin on screen) to the dataLayer. */
export function track(event: string, params: EventParams = {}) {
  if (typeof window === "undefined") return
  const data: Record<string, Value | undefined> = {}
  for (const [k, v] of Object.entries({ ...skin, ...params })) {
    if (v === null || v === undefined) continue
    data[k] = typeof v === "string" ? v.slice(0, 100) : v
  }
  // Clear what earlier events set and this one doesn't.
  for (const k of seen) if (!(k in data)) data[k] = undefined
  for (const k of Object.keys(data)) seen.add(k)
  ;(window.dataLayer = window.dataLayer || []).push({ event, ...data })
  if (typeof window.clarity === "function") window.clarity("event", event)
}

/** A song's identifying parameters. */
export const songParams = (t: { artist: { name: string }; album: { name: string }; song: { title: string } } | null | undefined) =>
  t ? { artist: t.artist.name, album: t.album.name, song: t.song.title } : {}

/** A link out of the site. */
export function trackOutbound(url: string) {
  let domain = ""
  try {
    domain = new URL(url, window.location.href).hostname
  } catch {}
  track("outbound_link", { url, domain })
}
