"use client"

// Main Street's transport, shared by its three views: WMP's predefined PLAYELEMENT, PAUSEELEMENT,
// STOPELEMENT, PREVELEMENT, NEXTELEMENT, REWELEMENT and FFWDELEMENT (each `enabled` by
// `wmpenabled:player.controls.<method>`), plus the shuffle / loop / Load buttons every view
// repeats. It lives in the skin's root so a fast-forward keeps going across a view switch, as
// it did in WMP (scanning is the player's state, not the view's).

import { useEffect, useRef, useState } from "react"
import { usePlayer, WMP_PLAY_STATE, type Player } from "@/contexts/player-context"
import type { GroupElement } from "@/components/wmp/button-group"

// res://wmploc.dll/RT_TEXT/#132's play-state constants (mst.js compares against them).
export const psStopped = 1
export const psPaused = 2
export const psPlaying = 3
export const psScanForward = 4
export const psScanReverse = 5

const trackKey = (p: Player) => (p.current ? `${p.current.artist.name}\n${p.current.album.name}\n${p.current.index}` : "")

/**
 * player.controls.fastForward() / fastReverse(): WMP plays at rate 5.0 / -5.0 (playState 4 / 5)
 * until play(), pause() or stop(), a new item, or (reverse) the start of the item. The audio here
 * can't change rate, so a 100 ms timer jumps the rest of the way: +0.4 s per tick on top of the
 * 0.1 s that played (5x), or -0.6 s (-5x).
 */
export function useTransport() {
  const player = usePlayer()
  const [scan, setScan] = useState<{ rate: 5 | -5; track: string } | null>(null)
  const track = trackKey(player)
  const running = player.playState === "playing" || player.playState === "buffering"
  const rate = scan && scan.track === track && running ? scan.rate : 1

  const latest = useRef(player)
  useEffect(() => {
    latest.current = player
  })
  useEffect(() => {
    if (rate === 1) return
    const id = window.setInterval(() => {
      const p = latest.current
      if (p.playState !== "playing") return
      if (rate > 0) {
        const to = p.position + 0.4
        if (p.duration > 0 && to >= p.duration) {
          // Scanned off the end: the item ends and the playlist moves on at normal speed.
          setScan(null)
          p.seek(p.duration)
        } else p.seek(to)
      } else {
        const to = p.position - 0.6
        if (to <= 0) {
          // fastReverse stops at the start of the item (never the previous one) and plays on.
          setScan(null)
          p.seek(0)
        } else p.seek(to)
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [rate])

  const playing = player.playState === "playing"
  const paused = player.playState === "paused"
  const buffering = player.playState === "buffering"
  /** WMP's playState, scanning included (VidVis() reads it). */
  const playState = rate === 5 ? psScanForward : rate === -5 ? psScanReverse : WMP_PLAY_STATE[player.playState]
  const canScan = player.mediaOpen && player.duration > 0 && (playing || paused || buffering)
  const startScan = (r: 5 | -5) => {
    setScan({ rate: r, track })
    if (!playing && !buffering) player.play()
  }

  return {
    playState,
    /** player.controls.currentPositionString: empty unless something is playing or paused. */
    positionShown: playing || paused || buffering,
    canPlay: !!player.playlist && (!(playing || buffering) || rate !== 1),
    canPause: playing || buffering,
    canStop: playing || paused || buffering,
    canSkip: !!player.playlist,
    canScan,
    // Any of these ends scanning.
    play: () => {
      setScan(null)
      player.play()
    },
    pause: () => {
      setScan(null)
      player.pause()
    },
    stop: () => {
      setScan(null)
      player.stop()
    },
    previous: () => {
      setScan(null)
      player.previous()
    },
    next: () => {
      setScan(null)
      player.next()
    },
    fastForward: () => startScan(5),
    fastReverse: () => startScan(-5),
  }
}

export type Transport = ReturnType<typeof useTransport>

type Colors = {
  play: string
  pause: string
  stop: string
  prev: string
  rew?: string
  ffwd?: string
  next: string
  load: string
  shuffle: string
  loop: string
}

/**
 * The buttons every view's group starts with, in .wms order: the predefined transport elements,
 * Load and the sticky shuffle / loop buttons.
 *
 * Load is `theme.openDialog('FILE_OPEN', 'FILES_ALL')`; there are no files to open here, so it
 * shows the music library instead (the normal view's playlist drawer).
 *
 * shuffle / loop: `down="jscript:player.settings.getMode('shuffle')"`. Whether WMP re-evaluated a
 * `jscript:` down is unsettled (engine notes B.17); here it follows the mode, because the
 * library's own Shuffle button can change it too.
 */
export function transportElements(t: Transport, player: Player, c: Colors, onLoad: () => void): GroupElement[] {
  const els: (GroupElement | false)[] = [
    { color: c.play, tooltip: "Play", onClick: t.play, enabled: t.canPlay },
    { color: c.pause, tooltip: "Pause", onClick: t.pause, enabled: t.canPause },
    { color: c.stop, tooltip: "Stop", onClick: t.stop, enabled: t.canStop },
    { color: c.prev, tooltip: "Previous", onClick: t.previous, enabled: t.canSkip },
    !!c.rew && { color: c.rew, tooltip: "Fast Reverse", onClick: t.fastReverse, enabled: t.canScan },
    !!c.ffwd && { color: c.ffwd, tooltip: "Fast Forward", onClick: t.fastForward, enabled: t.canScan },
    { color: c.next, tooltip: "Next", onClick: t.next, enabled: t.canSkip },
    { color: c.load, tooltip: "Load", onClick: onLoad },
    {
      color: c.shuffle,
      down: player.shuffle,
      tooltip: player.shuffle ? "Deactivate Shuffle Mode" : "Activate Shuffle Mode",
      onClick: () => player.setShuffle(!player.shuffle),
    },
    {
      color: c.loop,
      down: player.repeat,
      tooltip: player.repeat ? "Deactivate Loop Mode" : "Activate Loop Mode",
      onClick: () => player.setRepeat(!player.repeat),
    },
  ]
  return els.filter((e): e is GroupElement => !!e)
}
