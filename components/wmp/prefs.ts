"use client"

// WMP theme.loadPreference / savePreference, per skin, in localStorage.
// Shared across components so two windows of the same skin stay in sync.

import { useCallback, useSyncExternalStore } from "react"

const listeners = new Set<() => void>()
const memory = new Map<string, string>()

const storageKey = (skin: string, key: string) => `wmp:${skin}:${key}`

function read(k: string): string | null {
  if (memory.has(k)) return memory.get(k)!
  try {
    const v = window.localStorage.getItem(k)
    if (v !== null) memory.set(k, v)
    return v
  } catch {
    return null
  }
}

export function savePref(skin: string, key: string, value: string) {
  const k = storageKey(skin, key)
  memory.set(k, value)
  try {
    window.localStorage.setItem(k, value)
  } catch {}
  listeners.forEach((l) => l())
}

export function loadPref(skin: string, key: string, fallback: string): string {
  if (typeof window === "undefined") return fallback
  return read(storageKey(skin, key)) ?? fallback
}

/** Calls `fn` after any preference is saved (for code outside React). Returns an unsubscribe. */
export function subscribePrefs(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** A persisted string preference for one skin. */
export function usePref(skin: string, key: string, fallback: string): [string, (v: string) => void] {
  const value = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => loadPref(skin, key, fallback),
    () => fallback,
  )
  const set = useCallback((v: string) => savePref(skin, key, v), [skin, key])
  return [value, set]
}

/** Boolean convenience over usePref ("true"/"false", like the original skins store them). */
export function useBoolPref(skin: string, key: string, fallback: boolean): [boolean, (v: boolean) => void] {
  const [v, set] = usePref(skin, key, String(fallback))
  return [v === "true", useCallback((b: boolean) => set(String(b)), [set])]
}
