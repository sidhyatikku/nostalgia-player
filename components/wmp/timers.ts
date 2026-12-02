"use client"

import { useEffect, useRef } from "react"

/**
 * WMP view.timerInterval + onTimer: a repeating timer whose interval the handler may change
 * (0 stops it). Changing the interval restarts the countdown, like WMP.
 */
export function useViewTimer(intervalMs: number, onTimer: () => void) {
  const cb = useRef(onTimer)
  useEffect(() => {
    cb.current = onTimer
  })
  useEffect(() => {
    if (!intervalMs || intervalMs < 1) return
    const id = window.setInterval(() => cb.current(), intervalMs)
    return () => window.clearInterval(id)
  }, [intervalMs])
}

/** Runs `handler` for single-key hotkeys while `active`, ignoring keys typed into form fields. */
export function useHotkeys(active: boolean, handler: (e: KeyboardEvent) => void) {
  const cb = useRef(handler)
  useEffect(() => {
    cb.current = handler
  })
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return
      cb.current(e)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active])
}
