"use client"

import { useCallback, useEffect, useRef } from "react"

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

/** setTimeout whose pending callbacks are cancelled when the component unmounts. Several may run at once. */
export function useLater() {
  const ids = useRef(new Set<number>())
  useEffect(() => {
    const pending = ids.current
    return () => {
      pending.forEach((id) => window.clearTimeout(id))
      pending.clear()
    }
  }, [])
  return useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      ids.current.delete(id)
      fn()
    }, ms)
    ids.current.add(id)
  }, [])
}

/**
 * One element's `el.moveTo(el.left, el.top, ms)` + onEndMove used as a timer: returns
 * start(ms, onEnd). A new start replaces the pending one; unmounting cancels it.
 */
export function useOneShotTimer() {
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return useCallback((ms: number, onEnd: () => void) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(onEnd, ms)
  }, [])
}

/**
 * WMP's view timer for an animation that must keep its frame rate: a wall-clock cadence that
 * catches up after the browser delays a tick (throttled or busy tab), at most `maxCatchUp` steps
 * per wake-up. `current()` reads the interval the machine has set (it may change it from inside
 * a step, which hands over to the next effect run).
 */
export function useCatchUpTimer(intervalMs: number, running: boolean, step: () => void, current: () => number, maxCatchUp = 32) {
  const cb = useRef(step)
  const cur = useRef(current)
  useEffect(() => {
    cb.current = step
    cur.current = current
  })
  useEffect(() => {
    if (!running || !intervalMs) return
    const t0 = performance.now()
    let done = 0
    const id = window.setInterval(
      () => {
        if (cur.current() !== intervalMs) return
        const due = Math.floor((performance.now() - t0) / intervalMs)
        for (let i = 0; done < due && i < maxCatchUp; i++) {
          done++
          cb.current()
          if (cur.current() !== intervalMs) return
        }
        done = due
      },
      Math.min(intervalMs, 15),
    )
    return () => window.clearInterval(id)
  }, [intervalMs, running, maxCatchUp])
}
