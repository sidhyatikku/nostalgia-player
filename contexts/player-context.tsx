"use client"

// A Windows-Media-Player-shaped facade over a hidden YouTube player.
// Skins talk to this the way WMP skins talked to `player`: play state, position,
// duration, volume, mute, shuffle/repeat, and a "current playlist" (one album).

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { musicLibrary, type Album, type Artist, type Song } from "@/lib/music-library"
import { trackAutoplay, trackSongPlay } from "@/lib/analytics"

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
  /** Seconds; 0 until known. */
  duration: number
  volume: number
  mute: boolean
  shuffle: boolean
  repeat: boolean
  /** WMP-style status text ("Playing", "Paused", ...). */
  status: string
  /** True once a track is loaded (WMP openState 13, "MediaOpen"). */
  mediaOpen: boolean
  playAlbum: (artist: Artist, album: Album, index?: number) => void
  playIndex: (index: number) => void
  play: () => void
  pause: () => void
  stop: () => void
  next: () => void
  previous: () => void
  seek: (seconds: number) => void
  setVolume: (volume: number) => void
  setMute: (mute: boolean) => void
  setShuffle: (on: boolean) => void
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

let activeSkinName = ""
/** Lets analytics events say which skin was in use. */
export function setActiveSkinName(name: string) {
  activeSkinName = name
}

// ---------------------------------------------------------------------------------------------
// YouTube IFrame API (loaded once, player lives outside the React tree)

type YTPlayer = {
  loadVideoById: (id: string) => void
  cueVideoById: (id: string) => void
  playVideo: () => void
  pauseVideo: () => void
  stopVideo: () => void
  seekTo: (seconds: number, allowSeekAhead: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  setVolume: (v: number) => void
  mute: () => void
  unMute: () => void
}

let ytPromise: Promise<void> | null = null
function loadYouTubeApi(): Promise<void> {
  if (ytPromise) return ytPromise
  ytPromise = new Promise((resolve) => {
    const w = window as unknown as { YT?: { Player?: unknown }; onYouTubeIframeAPIReady?: () => void }
    if (w.YT?.Player) return resolve()
    const prev = w.onYouTubeIframeAPIReady
    w.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve()
    }
    const tag = document.createElement("script")
    tag.src = "https://www.youtube.com/iframe_api"
    document.head.appendChild(tag)
  })
  return ytPromise
}

// ---------------------------------------------------------------------------------------------

const PlayerContext = createContext<Player | null>(null)

function randomAlbum(): { artist: Artist; album: Album } | null {
  const artist = musicLibrary[Math.floor(Math.random() * musicLibrary.length)]
  return artist?.albums[0] ? { artist, album: artist.albums[0] } : null
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  // Start with a random album cued (not playing), so the transport works straight away.
  const [playlist, setPlaylist] = useState<Player["playlist"]>(randomAlbum)
  const [index, setIndex] = useState(0)
  const [playState, setPlayState] = useState<PlayState>("undefined")
  const [position, setPosition] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolumeState] = useState(70)
  const [mute, setMuteState] = useState(false)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)

  const yt = useRef<YTPlayer | null>(null)
  const ready = useRef(false)
  // Latest values for YouTube callbacks.
  const live = useRef({ playlist, index, shuffle, repeat, stopped: false, pendingPlay: false })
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

  /** Loads (and optionally plays) a track. Called synchronously from user gestures where possible. */
  const load = useCallback((next: { artist: Artist; album: Album }, i: number, autoplay: boolean) => {
    const song = next.album.songs[i]
    if (!song) return
    setPlaylist(next)
    setIndex(i)
    setPosition(0)
    setDuration(0)
    live.current.playlist = next
    live.current.index = i
    live.current.stopped = !autoplay
    if (!yt.current || !ready.current) {
      live.current.pendingPlay = autoplay
      return
    }
    if (autoplay) {
      setPlayState("buffering")
      yt.current.loadVideoById(song.id)
    } else {
      setPlayState("ready")
      yt.current.cueVideoById(song.id)
    }
  }, [])

  const advance = useCallback(
    (direction: 1 | -1, auto: boolean) => {
      const { playlist: pl, index: i, shuffle: shuf, repeat: rep } = live.current
      if (!pl) return
      const songs = pl.album.songs
      if (shuf && songs.length > 1) {
        let r = i
        while (r === i) r = Math.floor(Math.random() * songs.length)
        load(pl, r, true)
        return
      }
      const target = i + direction
      if (target >= 0 && target < songs.length) {
        load(pl, target, true)
        return
      }
      if (direction === -1) {
        load(pl, 0, true)
        return
      }
      if (rep) {
        load(pl, 0, true)
        return
      }
      // End of album: keep the music going with the next album, then the next artist.
      const artistIdx = musicLibrary.findIndex((a) => a.name === pl.artist.name)
      const albumIdx = pl.artist.albums.findIndex((a) => a.name === pl.album.name)
      let next: { artist: Artist; album: Album }
      if (albumIdx < pl.artist.albums.length - 1) next = { artist: pl.artist, album: pl.artist.albums[albumIdx + 1] }
      else {
        const artist = musicLibrary[(artistIdx + 1) % musicLibrary.length]
        next = { artist, album: artist.albums[0] }
      }
      if (auto) trackAutoplay(next.artist.name, next.album.name, next.album.songs[0]?.title ?? "", activeSkinName)
      load(next, 0, true)
    },
    [load],
  )

  // Create the hidden YouTube player once.
  useEffect(() => {
    let cancelled = false
    let host: HTMLDivElement | null = null
    loadYouTubeApi().then(() => {
      if (cancelled) return
      host = document.createElement("div")
      host.setAttribute("aria-hidden", "true")
      host.style.cssText = "position:fixed;width:1px;height:1px;left:-10px;top:-10px;opacity:0;pointer-events:none"
      const mount = document.createElement("div")
      host.appendChild(mount)
      document.body.appendChild(host)
      const YT = (window as unknown as { YT: { Player: new (el: HTMLElement, opts: unknown) => YTPlayer; PlayerState: Record<string, number> } }).YT
      const player = new YT.Player(mount, {
        width: 1,
        height: 1,
        playerVars: { autoplay: 0, controls: 0, playsinline: 1, enablejsapi: 1 },
        events: {
          onReady: () => {
            yt.current = player
            ready.current = true
            player.setVolume(volume)
            const { playlist: pl, index: i, pendingPlay } = live.current
            const song = pl?.album.songs[i]
            if (song) {
              if (pendingPlay) player.loadVideoById(song.id)
              else player.cueVideoById(song.id)
            }
          },
          onStateChange: (e: { data: number }) => {
            const S = YT.PlayerState
            if (e.data === S.PLAYING) {
              live.current.stopped = false
              setPlayState("playing")
              const d = player.getDuration()
              if (d > 0) setDuration(d)
              const { playlist: pl, index: i } = live.current
              const song = pl?.album.songs[i]
              if (pl && song) trackSongPlay(pl.artist.name, pl.album.name, song.title, activeSkinName)
            } else if (e.data === S.PAUSED) {
              setPlayState(live.current.stopped ? "stopped" : "paused")
            } else if (e.data === S.BUFFERING) {
              setPlayState("buffering")
            } else if (e.data === S.CUED) {
              setPlayState(live.current.stopped ? "stopped" : "ready")
            } else if (e.data === S.ENDED) {
              advance(1, true)
            }
          },
          onError: () => {
            // Unplayable video (removed / embedding disabled): skip it.
            advance(1, true)
          },
        },
      })
    })
    return () => {
      cancelled = true
      host?.remove()
      yt.current = null
      ready.current = false
    }
    // Created once; volume is applied in onReady from the initial state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Poll position while playing (the YouTube API has no time-update event).
  useEffect(() => {
    if (playState !== "playing" && playState !== "buffering") return
    const id = window.setInterval(() => {
      const p = yt.current
      if (!p) return
      setPosition(p.getCurrentTime() || 0)
      const d = p.getDuration()
      if (d > 0) setDuration(d)
    }, 250)
    return () => window.clearInterval(id)
  }, [playState])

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
    status:
      playState === "playing"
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
    playAlbum: (artist, album, i = 0) => load({ artist, album }, i, true),
    playIndex: (i) => {
      if (live.current.playlist) load(live.current.playlist, i, true)
    },
    play: () => {
      const p = yt.current
      live.current.stopped = false
      if (!p) {
        live.current.pendingPlay = true
        return
      }
      if (playState === "undefined" && live.current.playlist) {
        load(live.current.playlist, live.current.index, true)
        return
      }
      p.playVideo()
    },
    pause: () => yt.current?.pauseVideo(),
    stop: () => {
      live.current.stopped = true
      const p = yt.current
      if (!p) return
      p.pauseVideo()
      p.seekTo(0, true)
      setPosition(0)
      setPlayState("stopped")
    },
    next: () => advance(1, false),
    previous: () => advance(-1, false),
    seek: (s) => {
      const p = yt.current
      if (!p) return
      p.seekTo(Math.max(0, s), true)
      setPosition(Math.max(0, s))
    },
    setVolume: (v) => {
      const clamped = Math.max(0, Math.min(100, Math.round(v)))
      setVolumeState(clamped)
      yt.current?.setVolume(clamped)
    },
    setMute: (m) => {
      setMuteState(m)
      if (m) yt.current?.mute()
      else yt.current?.unMute()
    },
    setShuffle,
    setRepeat,
  }

  return <PlayerContext.Provider value={api}>{children}</PlayerContext.Provider>
}

export function usePlayer(): Player {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error("usePlayer must be used inside <PlayerProvider>")
  return ctx
}
