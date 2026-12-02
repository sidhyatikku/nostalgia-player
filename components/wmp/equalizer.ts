"use client"

// WMP's equalizerSettings object, shared by every skin (WMP stored it globally).
// The YouTube player's audio can't be processed, so this is state only: sliders, presets,
// SRS WOW and balance remember their settings but don't change the sound.

import { usePref } from "./prefs"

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
export const SPEAKER_NAMES = ["Small Speakers", "Medium Speakers", "Large Speakers"] as const

const G = "_global"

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
    nextPreset: () => applyPreset(presetIndex + 1),
    previousPreset: () => applyPreset(presetIndex < 0 ? 0 : presetIndex - 1),
    reset: () => applyPreset(0),
    balance: Number(balanceRaw),
    setBalance: (v: number) => setBalance(String(Math.round(v))),
    crossFade: crossFade === "true",
    setCrossFade: (on: boolean) => setCrossFade(String(on)),
    enhancedAudio: srs === "true",
    setEnhancedAudio: (on: boolean) => setSrs(String(on)),
    speakerSize: Number(speakerRaw),
    speakerName: SPEAKER_NAMES[Number(speakerRaw)] ?? SPEAKER_NAMES[1],
    nextSpeaker: () => setSpeaker(String((Number(speakerRaw) + 1) % 3)),
    truBassLevel: Number(truBassRaw),
    setTruBassLevel: (v: number) => setTruBass(String(Math.round(v))),
    wowLevel: Number(wowRaw),
    setWowLevel: (v: number) => setWow(String(Math.round(v))),
  }
}
