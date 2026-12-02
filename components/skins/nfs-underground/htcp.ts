// HTCP, TheSkinsFactory's "Hyper-Transient Color Phasing" (nfs.js 874-1764): seven colour
// schemes for every window. The main window's colour button advances the shared `htcpID`;
// each secondary window polls it every 500 ms and cross-fades its own frame to match.

import { loadPref, savePref } from "@/components/wmp/prefs"
import { blend, type Blend } from "@/components/wmp/motion"

const ID = "nfs-underground"

// theme.savePreference('htcpID', ...): kept in memory, because onLoadSkin() resets it to 7 on
// every skin load (js:21), so it only ever synchronised windows within one session.
let htcpID = 7
export const getHtcpID = () => htcpID
export const setHtcpID = (id: number) => {
  htcpID = id
}
/** onLoadSkin(): theme.savePreference('htcpID','7'). */
export const resetHtcp = () => {
  htcpID = 7
}

/** htcpSetTimer(): the cross-fade length, 700 ms unless the (never written) pref says otherwise. */
export const htcpTimer = () => Number(loadPref(ID, "htcpTimer", "700")) || 700

/** htcpTimerStatus: the "armed" flag htcpMain() checks (default "false", js:912-919). */
export const loadTimerStatus = () => loadPref(ID, "htcpTimerStatus", "false")
export const saveTimerStatus = (v: "true" | "false") => savePref(ID, "htcpTimerStatus", v)

/** metadata.foregroundColor per scheme (htcpStartup / htcpMain). */
export const META_COLOR: Record<number, string> = {
  1: "#00AEEF",
  2: "#C4DF9B",
  3: "#A864A8",
  4: "#F26D7D",
  5: "#F69679",
  6: "#FFF568",
  7: "#00AEEF",
}

/** The colour layers 1..7 of one window (index 0 unused); layer 1 is the opaque base. */
export type Layers = Blend[]

/** A secondary window's frame colour state: its layers plus htcpX's `xxStatus`. */
export type FollowerState = { layers: Layers; status: number; id: number }

const blank = (): Layers => Array.from({ length: 8 }, (_, i) => blend(i === 1 ? 255 : 0))

/** blendFrameFast(win, n, blend) */
const fast = (s: FollowerState, n: number, a: number) => {
  s.layers[n] = blend(a)
}
/** blendFrameSlow(win, n, blend, speed) */
const slow = (s: FollowerState, n: number, a: number, ms: number) => {
  s.layers[n] = blend(a, ms)
}

/**
 * htcpPl() / htcpVis() / htcpEq() / htcpInfo() / htcpVid(), statement for statement (they are
 * identical apart from the playlist colours). Mutates `s`; returns true when it stepped.
 */
export function htcpFollow(s: FollowerState, id: number, ms: number): boolean {
  if (id === 1 && s.status === 0) {
    slow(s, 2, 255, ms)
    s.status++
  } else if (id >= 2 && id <= 6 && s.status === id - 1) {
    fast(s, id, 255)
    slow(s, id + 1, 255, ms)
    s.status++
  } else if (id === 7 && s.status === 6) {
    slow(s, 7, 0, ms)
    s.status = 0
    for (let n = 2; n <= 6; n++) fast(s, n, 0)
  } else {
    return false
  }
  s.id = id
  return true
}

/** htcpStartupPl() etc.: snap to the current colour, then run one htcpX() step. */
export function htcpStartupFollower(id: number, ms: number): FollowerState {
  const s: FollowerState = { layers: blank(), status: 1, id }
  switch (id) {
    case 1:
      fast(s, 2, 255)
      s.status = 0
      break
    case 2:
      fast(s, 2, 255)
      fast(s, 3, 255)
      s.status = 1
      break
    case 3:
      fast(s, 2, 255)
      fast(s, 3, 255)
      fast(s, 4, 255)
      s.status = 2
      break
    case 4:
    case 5:
    case 6:
      fast(s, id - 1, 255)
      fast(s, id, 255)
      fast(s, id + 1, 255)
      s.status = id - 1
      break
    case 7:
      fast(s, 7, 0)
      s.status = 6
      break
  }
  htcpFollow(s, id, ms)
  return s
}

/**
 * playlist1.itemPlayingBackgroundColor / itemPlayingColor as htcpPl() leaves them. (htcpStartupPl
 * uses #784378 for scheme 3, but its trailing htcpPl() call overwrites it with #A864A8 at once.)
 * The text colour is only ever written for schemes 5-7, so it is #333333 on yellow, else white.
 */
export const PL_PLAYING: Record<number, { bg: string; fg: string }> = {
  1: { bg: "#00539C", fg: "#ffffff" },
  2: { bg: "#27BA12", fg: "#ffffff" },
  3: { bg: "#A864A8", fg: "#ffffff" },
  4: { bg: "#EF87D6", fg: "#ffffff" },
  5: { bg: "#BF350D", fg: "#ffffff" },
  6: { bg: "#F2E000", fg: "#333333" },
  7: { bg: "#00539C", fg: "#ffffff" },
}
