"use client"

// A Windows-Media-Player-shaped facade over an <audio> element playing Deezer song previews.
// Skins talk to this the way WMP skins talked to `player`: play state, position, duration,
// volume, mute, shuffle/repeat, and a "current playlist" (one album). Preview links are fetched
// live from Deezer (lib/deezer.ts) when a track is played or an album is opened. Shuffle is
// library-wide: with it on, the next track comes from a random artist and album. The audio runs
// through Web Audio (components/wmp/audio-engine.ts) for the equalizer and visualizations.

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { musicLibrary, type Album, type Artist, type Song } from "@/lib/music-library"
import { prefetchAlbum, trackPreview } from "@/lib/deezer"
import { attachMediaElement, resumeAudio, setOutputVolume } from "@/components/wmp/audio-engine"
import { songParams, track } from "@/lib/analytics"

export type PlayState = "undefined" | "stopped" | "paused" | "playing" | "buffering" | "ready"

/** WMP's numeric playState values, handy when porting skin scripts. */
export const WMP_PLAY_STATE: Record<PlayState, number> = {
  undefined: 0,
  stopped: 1,
  paused: 2,
  playing: 3,
  buffering: 6,
  ready: 10,
}

export type Track = { artist: Artist; album: Album; song: Song; index: number }

export type Player = {
  library: Artist[]
  playlist: { artist: Artist; album: Album } | null
  current: Track | null
  playState: PlayState
  /** Seconds. */
  position: number
  /** Seconds; 0 until known (previews run about 30 s). */
  duration: number
  volume: number
  mute: boolean
  shuffle: boolean
  repeat: boolean
  /** WMP-style status text ("Playing", "Paused", "Connecting...", ...). */
  status: string
  /** True once a track is loaded (WMP openState 13, "MediaOpen"). */
  mediaOpen: boolean
  playAlbum: (artist: Artist, album: Album, index?: number) => void
  playIndex: (index: number) => void
  /** An album was opened in a browser: fetch fresh preview links for it in the background. */
  prepareAlbum: (artist: Artist, album: Album) => void
  play: () => void
  pause: () => void
  stop: () => void
  next: () => void
  previous: () => void
  seek: (seconds: number) => void
  setVolume: (volume: number) => void
  setMute: (mute: boolean) => void
  /** Shuffle mode on or off (WMP settings.setMode("shuffle")); the track playing carries on. */
  setShuffle: (on: boolean) => void
  /**
   * Turns shuffle on and loads a random track from anywhere in the library, playing it unless
   * `autoplay` is false (then it waits, cued, for Play).
   */
  shuffleAll: (autoplay?: boolean) => void
  setRepeat: (on: boolean) => void
}

/** "03:07", or "1:02:03" past an hour, like WMP's currentPositionString. */
export function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds || 0))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const pad = (n: number) => String(n).padStart(2, "0")
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`
}

/** A queue position's song, for analytics. */
const spotParams = (pl: { artist: Artist; album: Album } | null, i: number) => {
  const song = pl?.album.songs[i]
  return pl && song ? songParams({ ...pl, song }) : {}
}

// ---------------------------------------------------------------------------------------------

const PlayerContext = createContext<Player | null>(null)

function randomAlbum(): { artist: Artist; album: Album } | null {
  const artist = musicLibrary[Math.floor(Math.random() * musicLibrary.length)]
  return artist?.albums[0] ? { artist, album: artist.albums[0] } : null
}

type Spot = { playlist: { artist: Artist; album: Album }; index: number }

const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]

/**
 * A random track from anywhere in the library: a random artist (not one heard in the last few
 * tracks, while others remain), one of their albums, one of its songs.
 */
function randomTrack(recentArtists: string[]): Spot | null {
  const artists = musicLibrary.filter((a) => a.albums.some((al) => al.songs.length))
  if (!artists.length) return null
  const fresh = artists.filter((a) => !recentArtists.includes(a.name))
  const artist = pick(fresh.length ? fresh : artists)
  const album = pick(artist.albums.filter((al) => al.songs.length))
  return { playlist: { artist, album }, index: Math.floor(Math.random() * album.songs.length) }
}

/** Shuffle avoids repeating any of the last this-many tracks' artists (fewer for a small library). */
const RECENT_ARTISTS = Math.min(8, Math.floor(musicLibrary.length / 3))
const HISTORY = 200
/** Tracks without a playable preview skipped in a row before playback gives up. */
const MAX_SKIPS = 6
/** An empty WAV, played inside the first user gesture so later (async) play() calls are allowed. */
const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA="

export function PlayerProvider({ children }: { children: ReactNode }) {
  // Start with a random album cued (not playing), so the transport works straight away.
  const [playlist, setPlaylist] = useState<Player["playlist"]>(randomAlbum)
  const [index, setIndex] = useState(0)
  const [playState, setPlayState] = useState<PlayState>("ready")
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(70)
  const [mute, setMuteState] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  /** Fetching the track's preview link. */
  const [connecting, setConnecting] = useState(false)
  /** Playback gave up: nothing playable in a row of tracks (offline, or no previews). */
  const [unavailable, setUnavailable] = useState(false)

  const audio = useRef<HTMLAudioElement | null>(null)
  /** Bumped by every load / pause / stop, so a slow preview lookup can't start a stale track. */
  const loadToken = useRef(0)
  // Latest values for the <audio> callbacks.
  // wantPlay: the user asked for music (play, a track pick, or a running playlist). Skipping
  // past a track with no preview keeps that intent, so a cued album never starts on its own.
  // loaded: the track the <audio> src belongs to. silent: the src is the unlock clip.
  const live = useRef({
    playlist,
    index,
    shuffle,
    repeat,
    stopped: false,
    wantPlay: false,
    history: [] as Spot[],
    loaded: null as { album: Album; index: number } | null,
    silent: false,
    retried: false,
    failures: 0,
  })
  useEffect(() => {
    live.current.playlist = playlist
    live.current.index = index
    live.current.shuffle = shuffle
    live.current.repeat = repeat
  }, [playlist, index, shuffle, repeat])

  const current: Track | null = useMemo(() => {
    if (!playlist) return null
    const song = playlist.album.songs[index]
    return song ? { ...playlist, song, index } : null
  }, [playlist, index])

  // The playback engine: plain functions over refs and state setters (all stable), made once.
  const engine = useMemo(() => {
    const l = live.current

    const start = (url: string) => {
      const a = audio.current
      if (!a) return
      attachMediaElement(a)
      resumeAudio()
      l.silent = false
      a.src = url
      a.play().catch((e: DOMException) => {
        // No user gesture behind this play (autoplay policy): wait for the Play button.
        if (e?.name === "NotAllowedError") {
          l.wantPlay = false
          setPlayState("paused")
        }
      })
    }

    /** Looks up the track's preview and plays it (unless another load came first). */
    const resolve = (pl: { artist: Artist; album: Album }, i: number, retry: boolean) => {
      const token = ++loadToken.current
      setConnecting(true)
      setPlayState("buffering")
      trackPreview(pl.artist, pl.album, i, { retry }).then((url) => {
        if (token !== loadToken.current) return
        setConnecting(false)
        if (!url) return failed()
        l.loaded = { album: pl.album, index: i }
        start(url)
      })
    }

    /** Loads (and optionally plays) a track. The track it replaces goes on the history unless `remember` is false. */
    const load = (next: { artist: Artist; album: Album }, i: number, autoplay: boolean, remember = true) => {
      const song = next.album.songs[i]
      if (!song) return
      if (remember && l.playlist && (l.playlist.album !== next.album || l.index !== i)) {
        l.history.push({ playlist: l.playlist, index: l.index })
        if (l.history.length > HISTORY) l.history.shift()
      }
      setPlaylist(next)
      setIndex(i)
      setPosition(0)
      setDuration(0)
      setUnavailable(false)
      l.playlist = next
      l.index = i
      l.stopped = !autoplay
      l.wantPlay = autoplay
      l.loaded = null
      l.retried = false
      const a = audio.current
      if (a && !a.paused) a.pause()
      if (autoplay) resolve(next, i, false)
      else {
        loadToken.current++
        setConnecting(false)
        setPlayState("ready")
      }
    }

    /** No playable preview for this track: skip it, unless that has kept happening. */
    const failed = () => {
      track("preview_unavailable", spotParams(l.playlist, l.index))
      l.failures++
      if (l.failures >= MAX_SKIPS || !l.wantPlay) {
        l.failures = 0
        l.wantPlay = false
        l.stopped = true
        setUnavailable(true)
        setPlayState("stopped")
        return
      }
      advance(1, true)
    }

    /** The preview link failed to play: fetch it fresh once, then skip the track. */
    const mediaError = () => {
      if (!l.playlist || !l.loaded) return
      if (l.retried) return failed()
      l.retried = true
      resolve(l.playlist, l.index, true)
    }

    const advance = (direction: 1 | -1, auto: boolean, autoplay = true) => {
      const { playlist: pl, index: i, shuffle: shuf, repeat: rep } = l
      if (!pl) return
      const songs = pl.album.songs
      if (shuf) {
        // Shuffle: Next is a random track from the whole library; Previous retraces the shuffle.
        if (direction === -1) {
          const back = l.history.pop()
          if (back) load(back.playlist, back.index, autoplay, false)
          else load(pl, i, autoplay, false)
          return
        }
        const recent = [pl, ...l.history.slice(-(RECENT_ARTISTS - 1)).map((h) => h.playlist)].map((p) => p.artist.name)
        let next = randomTrack(recent)
        // Never the same song twice in a row (a one-song library just repeats).
        for (let tries = 0; next && next.playlist.album.songs[next.index]?.id === songs[i]?.id && tries < 5; tries++)
          next = randomTrack(recent)
        if (!next) return
        if (auto && autoplay) track("autoplay_advance", { ...spotParams(next.playlist, next.index), shuffle: true })
        load(next.playlist, next.index, autoplay)
        return
      }
      const target = i + direction
      if (target >= 0 && target < songs.length) return load(pl, target, autoplay)
      if (direction === -1 || rep) return load(pl, 0, autoplay)
      // End of album: keep the music going with the next album, then the next artist.
      const artistIdx = musicLibrary.findIndex((a) => a.name === pl.artist.name)
      const albumIdx = pl.artist.albums.findIndex((a) => a.name === pl.album.name)
      let next: { artist: Artist; album: Album }
      if (albumIdx < pl.artist.albums.length - 1) next = { artist: pl.artist, album: pl.artist.albums[albumIdx + 1] }
      else {
        const artist = musicLibrary[(artistIdx + 1) % musicLibrary.length]
        next = { artist, album: artist.albums[0] }
      }
      if (auto && autoplay) track("autoplay_advance", { ...spotParams(next, 0), shuffle: false })
      load(next, 0, autoplay)
    }

    const play = () => {
      const a = audio.current
      l.stopped = false
      l.wantPlay = true
      setUnavailable(false)
      const pl = l.playlist
      if (a && pl && !l.silent && l.loaded?.album === pl.album && l.loaded.index === l.index) {
        a.play().catch(() => {})
        return
      }
      if (pl) load(pl, l.index, true, false)
    }

    const pause = () => {
      if (l.wantPlay) track("song_pause", { ...spotParams(l.playlist, l.index), position_s: Math.round(audio.current?.currentTime ?? 0) })
      l.wantPlay = false
      loadToken.current++
      setConnecting(false)
      if (l.loaded && !l.silent) audio.current?.pause()
      else setPlayState("paused")
    }

    const stop = () => {
      if (!l.stopped) track("song_stop", { ...spotParams(l.playlist, l.index), position_s: Math.round(audio.current?.currentTime ?? 0) })
      l.stopped = true
      l.wantPlay = false
      loadToken.current++
      setConnecting(false)
      const a = audio.current
      if (a && l.loaded && !l.silent) {
        a.pause()
        a.currentTime = 0
      }
      setPosition(0)
      setPlayState("stopped")
    }

    const shuffleAll = (autoplay = true) => {
      if (autoplay) track("shuffle_all")
      l.shuffle = true
      setShuffle(true)
      const next = randomTrack(l.playlist ? [l.playlist.artist.name] : [])
      if (next) load(next.playlist, next.index, autoplay)
    }

    return { load, advance, mediaError, play, pause, stop, shuffleAll }
  }, [])

  // The <audio> element, made once on the client.
  useEffect(() => {
    const a = new Audio()
    a.preload = "auto"
    // CORS mode, so Web Audio may read the samples (the preview CDN allows any origin).
    a.crossOrigin = "anonymous"
    a.volume = 0.7
    setOutputVolume(0.7, false)
    audio.current = a
    const l = live.current
    // Events count only while the src is the current track's preview (not the unlock clip, and
    // not the previous track being torn down while the next one's link is looked up).
    const ours = () => !l.silent && l.loaded !== null
    const on: [keyof HTMLMediaElementEventMap, () => void][] = [
      [
        "playing",
        () => {
          if (!ours()) return
          l.failures = 0
          l.stopped = false
          l.wantPlay = true
          setPlayState("playing")
          if (Number.isFinite(a.duration)) setDuration(a.duration)
          const pl = l.playlist
          const song = pl?.album.songs[l.index]
          if (pl && song) track("song_play", { ...spotParams(pl, l.index), shuffle: l.shuffle })
        },
      ],
      ["pause", () => ours() && !a.ended && setPlayState(l.stopped ? "stopped" : "paused")],
      ["waiting", () => ours() && setPlayState("buffering")],
      ["timeupdate", () => ours() && setPosition(a.currentTime || 0)],
      ["durationchange", () => ours() && Number.isFinite(a.duration) && setDuration(a.duration)],
      [
        "ended",
        () => {
          if (!ours()) return
          track("song_complete", spotParams(l.playlist, l.index))
          engine.advance(1, true)
        },
      ],
      ["error", () => ours() && engine.mediaError()],
    ]
    for (const [type, fn] of on) a.addEventListener(type, fn)

    // Safari lets an element play() without a fresh gesture only once it has played inside one;
    // preview lookups are async, so play a silent clip on the first click or key press.
    const unlock = () => {
      window.removeEventListener("pointerdown", unlock, true)
      window.removeEventListener("keydown", unlock, true)
      // Inside the gesture, the audio context may start: route the player through it now.
      attachMediaElement(a)
      resumeAudio()
      if (l.loaded) return
      l.silent = true
      a.src = SILENT
      a.play()
        .catch(() => {})
        .finally(() => {
          if (l.silent) a.pause()
        })
    }
    window.addEventListener("pointerdown", unlock, true)
    window.addEventListener("keydown", unlock, true)

    return () => {
      window.removeEventListener("pointerdown", unlock, true)
      window.removeEventListener("keydown", unlock, true)
      for (const [type, fn] of on) a.removeEventListener(type, fn)
      a.pause()
      a.removeAttribute("src")
      a.load()
      audio.current = null
    }
  }, [engine])

  const api: Player = {
    library: musicLibrary,
    playlist,
    current,
    playState,
    position,
    duration,
    volume,
    mute,
    shuffle,
    repeat,
    mediaOpen: !!current,
    status: connecting
      ? "Connecting..."
      : unavailable
        ? "Preview unavailable"
        : playState === "playing"
          ? "Playing"
          : playState === "paused"
            ? "Paused"
            : playState === "stopped"
              ? "Stopped"
              : playState === "buffering"
                ? "Buffering..."
                : current
                  ? "Ready"
                  : "",
    playAlbum: (artist, album, i = 0) => engine.load({ artist, album }, i, true),
    playIndex: (i) => {
      if (live.current.playlist) engine.load(live.current.playlist, i, true)
    },
    prepareAlbum: (artist, album) => prefetchAlbum(artist, album),
    play: engine.play,
    pause: engine.pause,
    stop: engine.stop,
    next: () => {
      track("song_skip", { direction: "next", ...spotParams(live.current.playlist, live.current.index) })
      engine.advance(1, false)
    },
    previous: () => {
      track("song_skip", { direction: "previous", ...spotParams(live.current.playlist, live.current.index) })
      engine.advance(-1, false)
    },
    seek: (s) => {
      const a = audio.current
      if (!a || !live.current.loaded || live.current.silent) return
      a.currentTime = Math.max(0, s)
      setPosition(Math.max(0, s))
    },
    setVolume: (v) => {
      const clamped = Math.max(0, Math.min(100, Math.round(v)))
      setVolumeState(clamped)
      // Through Web Audio when attached; otherwise on the element itself.
      if (!setOutputVolume(clamped / 100, mute) && audio.current) audio.current.volume = clamped / 100
    },
    setMute: (m) => {
      if (m !== mute) track("mute_toggle", { enabled: m })
      setMuteState(m)
      if (!setOutputVolume(volume / 100, m) && audio.current) audio.current.muted = m
    },
    setShuffle: (on) => {
      if (on !== live.current.shuffle) track("shuffle_toggle", { enabled: on })
      live.current.shuffle = on
      setShuffle(on)
    },
    shuffleAll: (autoplay) => engine.shuffleAll(autoplay),
    setRepeat: (on) => {
      if (on !== live.current.repeat) track("repeat_toggle", { enabled: on })
      live.current.repeat = on
      setRepeat(on)
    },
  }

  return <PlayerContext.Provider value={api}>{children}</PlayerContext.Provider>
}

export function usePlayer(): Player {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error("usePlayer must be used inside <PlayerProvider>")
  return ctx
}
