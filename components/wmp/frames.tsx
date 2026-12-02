"use client"

// Script frame sequences: skins that animate by assigning numbered images on timer ticks
// (`mainBack.backgroundImage = "intro_f" + n + ".png"`). WMP read each file off the local disk;
// here a loader streams the frames in playhead order, a few at a time, and a canvas holds the
// last frame it drew while the next one is still on its way, so the picture never blanks and the
// animation (and its sound cues) keeps its clock. useImagesReady, by contrast, preloads a whole
// manifest up front.

import { useCallback, useEffect, useReducer, useRef, useState, useSyncExternalStore, type CSSProperties } from "react"

export type FrameSequenceOptions = {
  first: number
  last: number
  /** Frame size (the canvas size). */
  w: number
  h: number
  /** URL of frame n. */
  src: (n: number) => string
  /** Frames outside first..last (e.g. a still that stands in as frame -1), requested before any other. */
  extra?: Readonly<Record<number, string>>
  /** Parallel requests (default 6). */
  concurrency?: number
  /**
   * Frames the playhead passed before they arrived are fetched last, from
   * max(want(from), revisitFrom) on (default: from the first wanted frame).
   */
  revisitFrom?: number
}

/**
 * A numbered frame sequence that streams in on demand. Nothing loads until `want(from)`; then
 * every frame from `from` to the last is fetched, those at or ahead of `setPlayhead()` first.
 */
export class FrameSequence {
  readonly first: number
  readonly last: number
  readonly w: number
  readonly h: number
  private readonly opts: FrameSequenceOptions
  private images = new Map<number, HTMLImageElement>()
  private ready = new Set<number>()
  private listeners = new Set<() => void>()
  private inflight = 0
  /** Lowest frame still wanted; nothing is fetched until want() is called. */
  private wantFrom: number
  /** Next frame the animation will show: frames behind it are fetched last. */
  private playhead: number

  constructor(opts: FrameSequenceOptions) {
    this.opts = opts
    this.first = opts.first
    this.last = opts.last
    this.w = opts.w
    this.h = opts.h
    this.wantFrom = opts.last + 1
    this.playhead = opts.first
  }

  src(n: number) {
    return this.opts.extra?.[n] ?? this.opts.src(n)
  }

  private request(n: number) {
    const im = new Image()
    im.decoding = "async"
    this.images.set(n, im)
    this.inflight++
    const done = (ok: boolean) => {
      this.inflight--
      if (ok) this.ready.add(n)
      this.listeners.forEach((l) => l())
      this.pump()
    }
    im.onload = () => {
      // Warm the decoder without waiting for it: background tabs may defer decoding
      // indefinitely, and drawImage decodes a loaded image synchronously anyway.
      im.decode().catch(() => {})
      done(true)
    }
    im.onerror = () => done(false)
    im.src = this.src(n)
  }

  private nextWanted(): number | null {
    for (let n = Math.max(this.wantFrom, this.playhead); n <= this.last; n++) if (!this.images.has(n)) return n
    // Frames the playhead passed before they arrived are still needed later (a shutter or drawer reuses them).
    for (let n = Math.max(this.wantFrom, this.opts.revisitFrom ?? this.first); n <= this.last; n++)
      if (!this.images.has(n)) return n
    return null
  }

  private pump() {
    if (typeof window === "undefined") return
    for (const key of Object.keys(this.opts.extra ?? {})) {
      const n = Number(key)
      if (!this.images.has(n)) this.request(n)
    }
    while (this.inflight < (this.opts.concurrency ?? 6)) {
      const n = this.nextWanted()
      if (n === null) return
      this.request(n)
    }
  }

  /** Start (or narrow) streaming: every frame from `from` to the last. */
  want(from: number) {
    this.wantFrom = Math.max(this.first, from)
    this.pump()
  }

  /** Tell the loader where the animation is, so it streams ahead of it rather than behind. */
  setPlayhead(n: number) {
    this.playhead = n
  }

  isReady(n: number) {
    return this.ready.has(n)
  }

  /** True when `count` frames from `from` on (or every frame up to the last) have loaded. */
  bufferedAhead(from: number, count: number) {
    for (let n = from; n <= Math.min(this.last, from + count - 1); n++) if (!this.ready.has(n)) return false
    return true
  }

  /** Every wanted frame has been requested and none is still loading (failures count as done). */
  settled() {
    if (this.inflight > 0) return false
    for (let n = this.wantFrom; n <= this.last; n++) if (!this.images.has(n)) return false
    return this.wantFrom <= this.last
  }

  image(n: number) {
    return this.ready.has(n) ? this.images.get(n) : undefined
  }

  subscribe = (l: () => void) => {
    this.listeners.add(l)
    return () => {
      this.listeners.delete(l)
    }
  }
}

/** Streams the whole sequence from its first frame; true once every frame has arrived (or failed). */
export function useFramesLoaded(seq: FrameSequence): boolean {
  useEffect(() => seq.want(seq.first), [seq])
  return useSyncExternalStore(
    seq.subscribe,
    () => seq.settled(),
    () => false,
  )
}

/**
 * Draws one frame of a sequence. Frame 0 clears the canvas (backgroundImage = ""). A frame that
 * hasn't arrived yet leaves whatever was drawn last and is drawn the moment it loads (unless the
 * playhead has moved on by then). `fallback` (an image URL) stands in while nothing was drawn yet.
 */
export function FrameCanvas({
  seq,
  frame,
  fallback,
  style,
}: {
  seq: FrameSequence
  frame: number
  fallback?: string
  style?: CSSProperties
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const drawn = useRef(false)

  useEffect(() => {
    let alive = true
    const draw = () => {
      const g = ref.current?.getContext("2d")
      if (!g) return true
      if (frame === 0) {
        g.clearRect(0, 0, seq.w, seq.h)
        drawn.current = false
        return true
      }
      const im = seq.image(frame)
      if (!im) {
        if (!drawn.current && fallback) {
          const fb = new Image()
          fb.onload = () => {
            if (!alive || drawn.current) return
            g.drawImage(fb, 0, 0)
            drawn.current = true
          }
          fb.src = fallback
        }
        return false
      }
      g.clearRect(0, 0, seq.w, seq.h)
      g.drawImage(im, 0, 0)
      drawn.current = true
      return true
    }
    if (draw()) return
    const off = seq.subscribe(() => {
      if (alive && draw()) off()
    })
    return () => {
      alive = false
      off()
    }
  }, [seq, frame, fallback])

  return <canvas ref={ref} width={seq.w} height={seq.h} style={{ position: "absolute", left: 0, top: 0, ...style }} />
}

const loaded = new Set<string>()

/**
 * Loads `srcs` in order, `concurrency` at a time, without blocking the skin. Returns a lookup
 * that says whether an image has arrived (the component re-renders as they do). Loads survive
 * remounts, so reopening the skin is instant.
 */
export function useProgressiveImages(srcs: readonly string[], concurrency = 6) {
  const [, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    let alive = true
    let next = 0
    let pending = 0
    const pump = () => {
      while (alive && pending < concurrency && next < srcs.length) {
        const src = srcs[next++]
        if (loaded.has(src)) continue
        pending++
        const im = new Image()
        im.onload = im.onerror = () => {
          pending--
          loaded.add(src)
          if (!alive) return
          bump()
          pump()
        }
        im.src = src
      }
    }
    pump()
    return () => {
      alive = false
    }
  }, [srcs, concurrency])
  return useCallback((src: string) => loaded.has(src), [])
}

/**
 * Loads `srcs` in order, `concurrency` at a time (failures count as loaded), and returns how many
 * leading images have arrived: a frame sequence can play up to there.
 */
export function useLoadedPrefix(srcs: readonly string[], concurrency = 6) {
  const [loadedCount, setLoaded] = useState(0)
  useEffect(() => {
    let alive = true
    const done = new Array<boolean>(srcs.length).fill(false)
    const keep: HTMLImageElement[] = [] // keep decoded frames referenced so they stay cached
    let next = 0
    let prefix = 0
    const pump = () => {
      if (!alive || next >= srcs.length) return
      const i = next++
      const im = new Image()
      keep.push(im)
      im.onload = im.onerror = () => {
        if (!alive) return
        done[i] = true
        while (prefix < srcs.length && done[prefix]) prefix++
        setLoaded(prefix)
        pump()
      }
      im.src = srcs[i]
    }
    for (let k = 0; k < concurrency; k++) pump()
    return () => {
      alive = false
      keep.length = 0
    }
  }, [srcs, concurrency])
  return loadedCount
}
