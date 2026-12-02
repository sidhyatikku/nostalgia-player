"use client"

import { useEffect } from "react"
import { PlayerProvider } from "@/contexts/player-context"
import { installAudioUnlock } from "@/components/wmp/sounds"
import { Stage } from "@/components/stage"

export function App() {
  useEffect(() => installAudioUnlock(), [])
  return (
    <PlayerProvider>
      <Stage />
    </PlayerProvider>
  )
}
