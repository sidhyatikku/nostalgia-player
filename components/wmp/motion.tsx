"use client"

// WMP moveTo / alphaBlendTo with WMP's event semantics.
//
// Elements still animate with CSS transitions (Layer's moveMs / fadeMs), but every end event
// comes from a timer: transitionend never fires for a zero-distance move or a no-op fade, and is
// skipped in background tabs, while WMP fires onEndMove / onEndAlphaBlend after `ms` regardless
// (Microsoft even uses zero-distance moveTo as a one-shot timer). The hooks also keep what a
// script can read back mid-animation (`tray.left`, `anim.alphaBlend`).
//
// The ports disagreed on some details (what alphaBlend reads mid-fade, how a fade right after an
// assignment starts), so those are options; docs/kit-migration.md maps each port onto them.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { flushSync } from "react-dom"

const num = (ms: number | string) => Math.max(0, Number(ms) || 0)
/** Event-time clock (performance.now), for handlers only. */
const clock = () => performance.now()

/* ------------------------------------------------------------------------------------------ */
/* Shared pieces                                                                              */
/* ------------------------------------------------------------------------------------------ */

/** A linear WMP animation of one value from `from` to `to` over `ms`, started at `start` (performance.now()). */
export type Fade = { from: number; to: number; ms: number; start: number }

/** The fade's value at `now`, rounded like WMP's integer properties. */
export const fadeValue = (f: Fade, now: number) =>
  f.ms <= 0 ? f.to : Math.round(f.from + (f.to - f.from) * Math.min(1, Math.max(0, (now - f.start) / f.ms)))

/**
 * Commits a state change synchronously and forces a style recalc, so a moveTo / fade issued right
 * after it animates from the committed state (an element made visible in the same render has no
 * "before" style for a CSS transition to start from).
 */
export function showNow(update: () => void) {
  flushSync(update)
  document.body.getBoundingClientRect()
}

/* ------------------------------------------------------------------------------------------ */
/* alphaBlend                                                                                 */
/* ------------------------------------------------------------------------------------------ */

/** One element's alphaBlend (0..255) and the duration of the fade running towards it. */
export type Blend = { a: number; ms: number }

/** A Blend from a 0..255 alpha. */
export const blend = (a: number, ms = 0): Blend => ({ a, ms })

/**
 * CSS for an element with a Blend. With `visible` (WMP visible), a hidden element keeps its alpha
 * and stays laid out (visibility, not display), so fading it in from visible=false works.
 */
export const fadeStyle = (b: Blend, visible?: boolean): CSSProperties => ({
  visibility: visible === false ? "hidden" : undefined,
  opacity: b.a / 255,
  transition: b.ms ? `opacity ${b.ms}ms linear` : undefined,
})

/** Layer props for a Blend. */
export const layerFade = (b: Blend) => ({ opacity: b.a / 255, fadeMs: b.ms })

export type AlphaBlendOptions<K extends string> = {
  /** onEndAlphaBlend: fires `ms` after alphaBlendTo, even when nothing changed. A newer set / fade drops it. */
  onEnd?: (key: K, alpha: number, api: AlphaBlendApi<K>) => void
  /**
   * What `get` reads (WMP's alphaBlend property): "live" (default) the value interpolated
   * mid-fade, rounded; "target" the latest target, at once; "settled" the value as of the last
   * assignment or finished fade.
   */
  read?: "live" | "target" | "settled"
  /**
   * A fade issued within two frames of an assignment to the same element ("alphaBlend = 50; ...
   * alphaBlendTo(255, 400)") must let the browser paint the assigned value first. "none"
   * (default): no wait. "frames": the fade, end timer included, starts two frames later.
   * "frames-visual": only the visual change waits; the end timer starts at once.
   */
  afterSet?: "none" | "frames" | "frames-visual"
  /** What `get("live")` returns for an element never assigned or faded (default: its initial value). */
  untouched?: number
  /** Delay before a `to(k, a, ms, from)` fade starts after showing `from` (default 20 ms). */
  fromDelayMs?: number
}

export type AlphaBlendApi<K extends string> = {
  /** The element's alphaBlend as a script reads it (see `read`). `fallback` replaces `untouched` for this call. */
  get: (key: K, fallback?: number) => number
  /** alphaBlend = a (jumps, no event). */
  set: (key: K, a: number) => void
  /**
   * alphaBlendTo(a, ms). With `from`, the pair "alphaBlend = from; alphaBlendTo(a, ms)": `from`
   * shows first and the fade starts `fromDelayMs` later (its end event that much later too).
   */
  to: (key: K, a: number, ms: number | string, from?: number) => void
}

/**
 * Several elements' WMP alphaBlend. Returns [blends, api]: render each element with
 * `layerFade(blends[k])` (Layer opacity / fadeMs) or `fadeStyle(blends[k])`.
 */
export function useAlphaBlends<K extends string>(initial: Record<K, number> | (() => Record<K, number>), options: AlphaBlendOptions<K> = {}) {
  const [shown, setShown] = useState<Record<K, Blend>>(() => {
    const start = typeof initial === "function" ? initial() : initial
    const out = {} as Record<K, Blend>
    for (const k of Object.keys(start) as K[]) out[k] = { a: start[k], ms: 0 }
    return out
  })
  const init = useRef<Record<K, number> | null>(null)
  if (init.current === null) {
    const out = {} as Record<K, number>
    for (const k of Object.keys(shown) as K[]) out[k] = shown[k].a
    init.current = out
  }
  const opts = useRef(options)
  useEffect(() => {
    opts.current = options
  })
  /** Per element: the running fade (live reads), the latest target, the settled value. */
  const fades = useRef(new Map<K, Fade>())
  const targets = useRef(new Map<K, number>())
  const settled = useRef(new Map<K, number>())
  const timers = useRef(new Map<K, number[]>())
  const frames = useRef(new Map<K, number>())
  const justSet = useRef(new Set<K>())

  useEffect(() => {
    const t = timers.current
    const f = frames.current
    return () => {
      t.forEach((ids) => ids.forEach((id) => window.clearTimeout(id)))
      t.clear()
      f.forEach((id) => cancelAnimationFrame(id))
      f.clear()
    }
  }, [])

  const api = useMemo(() => {
    const later = (k: K, fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, Math.max(0, ms))
      timers.current.set(k, [...(timers.current.get(k) ?? []), id])
    }
    const cancel = (k: K) => {
      timers.current.get(k)?.forEach((id) => window.clearTimeout(id))
      timers.current.delete(k)
      const raf = frames.current.get(k)
      if (raf !== undefined) cancelAnimationFrame(raf)
      frames.current.delete(k)
    }
    const initialOf = (k: K) => init.current![k]
    const self: AlphaBlendApi<K> = {
      get: (k, fallback) => {
        const read = opts.current.read ?? "live"
        if (read === "target") return targets.current.get(k) ?? initialOf(k)
        if (read === "settled") return settled.current.get(k) ?? initialOf(k)
        const f = fades.current.get(k)
        if (!f) return fallback ?? opts.current.untouched ?? initialOf(k)
        return fadeValue(f, performance.now())
      },
      set: (k, a) => {
        const mode = opts.current.afterSet ?? "none"
        // "frames-visual" leaves a pending deferred fade alone (it still lands afterwards).
        if (mode === "frames-visual") {
          timers.current.get(k)?.forEach((id) => window.clearTimeout(id))
          timers.current.delete(k)
        } else cancel(k)
        fades.current.set(k, { from: a, to: a, ms: 0, start: performance.now() })
        targets.current.set(k, a)
        settled.current.set(k, a)
        setShown((s) => ({ ...s, [k]: { a, ms: 0 } }))
        if (mode !== "none") {
          justSet.current.add(k)
          requestAnimationFrame(() => requestAnimationFrame(() => justSet.current.delete(k)))
        }
      },
      to: (k, a, rawMs, from) => {
        const ms = num(rawMs)
        const mode = opts.current.afterSet ?? "none"
        const fire = () => {
          timers.current.delete(k)
          settled.current.set(k, a)
          opts.current.onEnd?.(k, a, self)
        }
        if (mode === "frames-visual") {
          timers.current.get(k)?.forEach((id) => window.clearTimeout(id))
          timers.current.delete(k)
        } else cancel(k)
        targets.current.set(k, a)

        if (from !== undefined) {
          // alphaBlend = from, then the fade after the browser has painted it.
          const delay = opts.current.fromDelayMs ?? 20
          fades.current.set(k, { from, to: a, ms, start: clock() + delay })
          setShown((s) => ({ ...s, [k]: { a: from, ms: 0 } }))
          later(k, () => setShown((s) => ({ ...s, [k]: { a, ms } })), delay)
          later(k, fire, delay + ms)
          return
        }

        const begin = () => {
          fades.current.set(k, { from: self.get(k, opts.current.untouched), to: a, ms, start: performance.now() })
        }
        const apply = () => setShown((s) => (s[k].a === a && s[k].ms === ms ? s : { ...s, [k]: { a, ms } }))
        if (mode === "frames" && justSet.current.has(k)) {
          const start = () => {
            frames.current.delete(k)
            begin()
            apply()
            later(k, fire, ms)
          }
          frames.current.set(
            k,
            requestAnimationFrame(() => frames.current.set(k, requestAnimationFrame(start))),
          )
          return
        }
        begin()
        if (mode === "frames-visual" && justSet.current.has(k)) requestAnimationFrame(() => requestAnimationFrame(apply))
        else apply()
        later(k, fire, ms)
      },
    }
    return self
  }, [])
  return [shown, api] as const
}

/**
 * One element's alphaBlend with the TheSkinsFactory template's API (useAlphaBlend in the 2005
 * template ports): `opacity` / `fadeMs` for a Layer, `setAlpha` (alphaBlend = n),
 * `alphaBlendTo(n, ms)` firing `onEnd(n)` after `ms`, and `getAlpha` (the value as of the last
 * assignment or finished fade). A fade issued right after setAlpha waits two frames.
 */
export function useAlphaBlend(initial: number, onEnd?: (alpha: number) => void) {
  const endRef = useRef(onEnd)
  useEffect(() => {
    endRef.current = onEnd
  })
  const [shown, api] = useAlphaBlends(
    { a: initial },
    { read: "settled", afterSet: "frames", onEnd: (_k, alpha) => endRef.current?.(alpha) },
  )
  const setAlpha = useCallback((alpha: number) => api.set("a", alpha), [api])
  const alphaBlendTo = useCallback((alpha: number, ms: number | string) => api.to("a", alpha, ms), [api])
  const getAlpha = useCallback(() => api.get("a"), [api])
  return { opacity: shown.a.a / 255, fadeMs: shown.a.ms, setAlpha, alphaBlendTo, getAlpha }
}

/**
 * A subview whose opacity follows a Fade with the Web Animations API: it restarts cleanly even
 * when the element is shown in the same tick, and runs from display:none, where CSS
 * transitions do neither. Pass a new Fade object for every alphaBlendTo.
 */
export function FadeLayer({
  fade,
  x = 0,
  y = 0,
  z,
  w,
  h,
  visible = true,
  children,
}: {
  fade: Fade
  x?: number
  y?: number
  z?: number
  w: number
  h: number
  visible?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !visible) return
    el.getAnimations().forEach((a) => a.cancel())
    const now = performance.now()
    const remaining = fade.start + fade.ms - now
    if (fade.ms > 0 && remaining > 0) {
      el.animate([{ opacity: fadeValue(fade, now) / 255 }, { opacity: fade.to / 255 }], {
        duration: remaining,
        easing: "linear",
      })
    }
  }, [fade, visible])
  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: z,
        width: w,
        height: h,
        opacity: fade.to / 255,
        display: visible ? undefined : "none",
        pointerEvents: "none",
      }}
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------------------------------------ */
/* moveTo                                                                                     */
/* ------------------------------------------------------------------------------------------ */

/** Where an element is going and how long its move runs (pass `ms` to Layer's moveMs). */
export type MovePos = { x: number; y: number; ms: number }
export type MoveTo = (x: number, y: number, ms: number, onEndMove?: () => void) => void

/**
 * One element's WMP moveTo. Returns [pos, moveTo, current, jump]:
 * - moveTo(x, y, ms, onEndMove?): a linear move; onEndMove fires after `ms` (zero-distance moves
 *   included). A new move replaces the running one and its end event, starting from where the
 *   element is now.
 * - current(): the position right now, rounded (WMP's left / top read mid-move).
 * - jump(x?, y?): `el.left = x` / `el.top = y`, no animation. A running move's end event still fires.
 * End events are dropped once the component unmounts.
 */
export function useMover(x: number, y: number) {
  const [pos, setPos] = useState<MovePos>({ x, y, ms: 0 })
  const move = useRef({ fromX: x, fromY: y, toX: x, toY: y, start: 0, ms: 0 })
  const timer = useRef(0)
  // The end timer survives React's dev-mode remount; it only stays silent once unmounted.
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])
  const current = useCallback(() => {
    const m = move.current
    const t = m.ms > 0 ? Math.min(1, (performance.now() - m.start) / m.ms) : 1
    return { x: Math.round(m.fromX + (m.toX - m.fromX) * t), y: Math.round(m.fromY + (m.toY - m.fromY) * t) }
  }, [])
  const moveTo = useCallback<MoveTo>(
    (nx, ny, ms, onEnd) => {
      const c = current()
      move.current = { fromX: c.x, fromY: c.y, toX: nx, toY: ny, start: performance.now(), ms }
      window.clearTimeout(timer.current)
      setPos({ x: nx, y: ny, ms })
      if (onEnd) timer.current = window.setTimeout(() => alive.current && onEnd(), ms)
    },
    [current],
  )
  const jump = useCallback(
    (nx?: number, ny?: number) => {
      const c = current()
      const tx = nx ?? c.x
      const ty = ny ?? c.y
      move.current = { fromX: tx, fromY: ty, toX: tx, toY: ty, start: performance.now(), ms: 0 }
      setPos((p) => ({ x: nx ?? p.x, y: ny ?? p.y, ms: 0 }))
    },
    [current],
  )
  return [pos, moveTo, current, jump] as const
}
