"use client"

// Skin sound effects (WMP theme.playSound) via Web Audio for low latency.
// Browsers block audio until the user interacts with the page, so the app waits for the
// first pointer/key press before running sound-bearing intros (see useAudioUnlocked).

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react"
import type { SkinSound } from "./types"

let ctx: AudioContext | null = null
let unlocked = false
const listeners = new Set<() => void>()
const buffers = new Map<string, Promise<AudioBuffer | null>>()

/** The shared Web Audio context (null on the server or without Web Audio). */
export function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  return ctx
}

/** Call once on the client: unlocks audio on the first user gesture. */
export function installAudioUnlock() {
  if (typeof window === "undefined" || unlocked) return
  const unlock = () => {
    const c = getContext()
    c?.resume().catch(() => {})
    unlocked = true
    void loadBuffer(UI_CLICK)
    listeners.forEach((l) => l())
    window.removeEventListener("pointerdown", unlock, true)
    window.removeEventListener("keydown", unlock, true)
  }
  window.addEventListener("pointerdown", unlock, true)
  window.addEventListener("keydown", unlock, true)
}

export function useAudioUnlocked(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => unlocked,
    () => false,
  )
}

/** The app's own button click: Need for Speed Underground's (public/skins/nfs-underground/button.wav). */
const UI_CLICK = "/skins/nfs-underground/button.wav"

/**
 * Plays the click for the app's own buttons (the home screen's arrows, ← ▦ → under a skin). It
 * loads on the first gesture, so nothing plays before the page is unlocked.
 */
export function playUiClick(volume = 0.5) {
  const c = getContext()
  if (!c) return
  const play = () =>
    loadBuffer(UI_CLICK).then((buf) => {
      if (!buf) return
      const node = c.createBufferSource()
      const gain = c.createGain()
      gain.gain.value = volume
      node.buffer = buf
      node.connect(gain).connect(c.destination)
      node.start()
    })
  if (c.state === "running") void play()
  else c.resume().then(play).catch(() => {})
}

function loadBuffer(src: string): Promise<AudioBuffer | null> {
  let p = buffers.get(src)
  if (!p) {
    p = fetch(src)
      .then((r) => r.arrayBuffer())
      .then((data) => getContext()?.decodeAudioData(data) ?? null)
      .catch(() => null)
    buffers.set(src, p)
  }
  return p
}

/**
 * Plays a skin's sounds. `enabled` is the skin's own "skin sounds" setting.
 * Sounds still playing when the skin unmounts are stopped.
 */
export function useSkinSounds<K extends string>(sounds: Readonly<Record<K, SkinSound>>, enabled = true) {
  const active = useRef(new Set<AudioBufferSourceNode>())
  const enabledRef = useRef(enabled)
  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  useEffect(() => {
    Object.values<SkinSound>(sounds).forEach((s) => void loadBuffer(s.src))
    const playing = active.current
    return () => {
      playing.forEach((n) => {
        try {
          n.stop()
        } catch {}
      })
      playing.clear()
    }
  }, [sounds])

  const play = useCallback(
    (name: K, volume = 0.7) => {
      if (!enabledRef.current) return
      const c = getContext()
      const sound = sounds[name]
      if (!c || !sound || c.state !== "running") return
      loadBuffer(sound.src).then((buf) => {
        if (!buf || !enabledRef.current) return
        const node = c.createBufferSource()
        const gain = c.createGain()
        gain.gain.value = volume
        node.buffer = buf
        node.connect(gain).connect(c.destination)
        node.onended = () => active.current.delete(node)
        active.current.add(node)
        node.start()
      })
    },
    [sounds],
  )

  return play
}
