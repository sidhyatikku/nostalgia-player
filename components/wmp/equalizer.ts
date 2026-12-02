"use client"

// WMP's equalizerSettings object, shared by every skin (WMP stored it globally).
// audio-engine.ts applies it to the music as it changes: the ten bands, SRS WOW (TruBass,
// WOW width, speaker size) and balance. Cross-fade is remembered but not performed.

import { loadPref, savePref, usePref } from "./prefs"
import { track } from "@/lib/analytics"

/** WMP 9-11 preset names. Gains are approximations (Microsoft never published the table). */
export const EQ_PRESETS: { name: string; gains: number[] }[] = [
  { name: "Default", gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { name: "Rock", gains: [5, 4, 2, 0, -2, -1, 2, 4, 5, 5] },
  { name: "Rap", gains: [6, 5, 2, 0, -1, 0, 1, 2, 3, 4] },
  { name: "Grunge", gains: [3, 2, 0, 2, 4, 3, 1, 0, 2, 3] },
  { name: "Metal", gains: [5, 3, 0, -2, 0, 2, 4, 5, 5, 4] },
  { name: "Dance", gains: [7, 5, 2, 0, 0, -2, -2, 0, 3, 4] },
  { name: "Techno", gains: [6, 5, 1, -2, -2, 0, 2, 4, 5, 6] },
  { name: "Country", gains: [2, 1, 0, 1, 2, 3, 3, 2, 2, 1] },
  { name: "Jazz", gains: [3, 2, 1, 2, -1, -1, 0, 1, 2, 3] },
  { name: "Acoustic", gains: [3, 3, 2, 1, 1, 2, 3, 3, 2, 1] },
  { name: "Folk", gains: [2, 2, 1, 0, 1, 2, 2, 1, 1, 0] },
  { name: "New Age", gains: [3, 2, 0, 0, 1, 2, 3, 3, 2, 3] },
  { name: "Classical", gains: [4, 3, 2, 1, -1, -1, 0, 2, 3, 4] },
  { name: "Blues", gains: [3, 3, 2, 1, 0, 1, 2, 2, 1, 0] },
  { name: "Oldies", gains: [-2, 0, 2, 3, 4, 3, 2, 0, -1, -2] },
  { name: "Reggae", gains: [5, 4, 0, -2, 0, 2, 3, 2, 1, 0] },
  { name: "Opera", gains: [-1, 0, 2, 3, 4, 3, 2, 1, 0, -1] },
  { name: "Swing", gains: [2, 1, 0, 1, 3, 3, 2, 1, 1, 2] },
  { name: "Speech", gains: [-4, -3, -1, 2, 4, 4, 3, 1, -2, -4] },
  { name: "Music 56K", gains: [2, 2, 1, 0, 0, 1, 2, 2, 1, 0] },
  { name: "Music 28K", gains: [3, 3, 2, 0, -1, 0, 2, 3, 2, 0] },
]
export const CUSTOM_PRESET = "Custom"
/** WMP eq.currentSpeakerName for speakerSize 0, 1, 2. */
export const SPEAKER_NAMES = ["Headphones", "Normal Speakers", "Large Speakers"] as const

const G = "_global"

/**
 * Writes equalizer gains straight to the shared store; the preset becomes "Custom" (as in WMP).
 * An array sets every band; a { band: gain } record sets only those bands (the others keep
 * theirs). Gains are rounded to whole dB like useEqualizer().setGain. Use it to set several
 * bands from one handler: setGain() copies the bands it saw at render time, so several calls
 * in a row keep only the last.
 */
export function writeGains(gains: readonly number[] | Readonly<Record<number, number>>) {
  let next: number[]
  if (Array.isArray(gains)) next = gains.map((g: number) => Math.round(g))
  else {
    next = loadPref(G, "eqGains", EQ_PRESETS[0].gains.join(",")).split(",").map(Number)
    for (const [band, v] of Object.entries(gains as Record<number, number>)) next[Number(band)] = Math.round(v)
  }
  savePref(G, "eqGains", next.join(","))
  savePref(G, "eqPreset", CUSTOM_PRESET)
}

/** WMP's global eq.enableSplineTension (default true) and eq.splineTension (default 3, 0..10). */
export function useSplineTension() {
  const [enabled, setEnabled] = usePref(G, "eqEnableSplineTension", "true")
  const [tension, setTension] = usePref(G, "eqSplineTension", "3")
  return {
    enabled: enabled === "true",
    tension: Number(tension) || 0,
    set: (on: boolean, value: number) => {
      setEnabled(String(on))
      setTension(String(value))
    },
  }
}

/** eq.enableSplineTension = true. */
export const enableSplineTension = () => savePref(G, "eqEnableSplineTension", "true")

/**
 * The gains after band `band` is dragged to `value`, starting from `start` (the gains when the
 * drag began). WMP never published its coupling curve; each neighbour follows by a weight that
 * falls off linearly with distance, reaching further the higher the tension (2 = loose: one band
 * each side, 10 = tight: five). Results are rounded and clamped to the ports' ±14 dB sliders.
 */
export function coupledGains(start: readonly number[], band: number, value: number, enabled: boolean, tension: number) {
  const clamp = (v: number) => Math.max(-14, Math.min(14, v))
  const delta = value - start[band]
  const reach = enabled && tension > 0 ? 1 + tension * 0.45 : 0
  return start.map((g, j) => {
    if (j === band) return Math.round(clamp(value))
    const weight = reach > 0 ? Math.max(0, 1 - Math.abs(j - band) / reach) : 0
    return Math.round(clamp(g + delta * weight))
  })
}

export function useEqualizer() {
  const [presetRaw, setPreset] = usePref(G, "eqPreset", "Default")
  const [gainsRaw, setGains] = usePref(G, "eqGains", EQ_PRESETS[0].gains.join(","))
  const [balanceRaw, setBalance] = usePref(G, "balance", "0")
  const [crossFade, setCrossFade] = usePref(G, "crossFade", "false")
  const [srs, setSrs] = usePref(G, "srsWow", "false")
  const [speakerRaw, setSpeaker] = usePref(G, "speakerSize", "1")
  const [truBassRaw, setTruBass] = usePref(G, "truBass", "50")
  const [wowRaw, setWow] = usePref(G, "wowLevel", "50")

  const gains = gainsRaw.split(",").map(Number)
  const presetIndex = EQ_PRESETS.findIndex((p) => p.name === presetRaw)
  const applyPreset = (i: number) => {
    const p = EQ_PRESETS[(i + EQ_PRESETS.length) % EQ_PRESETS.length]
    track("eq_preset", { preset: p.name })
    setPreset(p.name)
    setGains(p.gains.join(","))
  }

  return {
    presetTitle: presetRaw,
    gains,
    setGain: (band: number, value: number) => {
      const next = [...gains]
      next[band] = Math.round(value)
      setGains(next.join(","))
      setPreset(CUSTOM_PRESET)
    },
    /** Every band at once (rounded); the preset becomes Custom. */
    setGains: (all: readonly number[]) => writeGains(all),
    nextPreset: () => applyPreset(presetIndex + 1),
    previousPreset: () => applyPreset(presetIndex < 0 ? 0 : presetIndex - 1),
    reset: () => applyPreset(0),
    balance: Number(balanceRaw),
    setBalance: (v: number) => setBalance(String(Math.round(v))),
    crossFade: crossFade === "true",
    setCrossFade: (on: boolean) => setCrossFade(String(on)),
    enhancedAudio: srs === "true",
    setEnhancedAudio: (on: boolean) => {
      if (on !== (srs === "true")) track("srs_wow", { enabled: on })
      setSrs(String(on))
    },
    speakerSize: Number(speakerRaw),
    speakerName: SPEAKER_NAMES[Number(speakerRaw)] ?? SPEAKER_NAMES[1],
    nextSpeaker: () => setSpeaker(String((Number(speakerRaw) + 1) % 3)),
    truBassLevel: Number(truBassRaw),
    setTruBassLevel: (v: number) => setTruBass(String(Math.round(v))),
    wowLevel: Number(wowRaw),
    setWowLevel: (v: number) => setWow(String(Math.round(v))),
  }
}
