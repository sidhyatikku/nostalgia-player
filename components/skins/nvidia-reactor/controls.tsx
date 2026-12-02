"use client"

// Button strips every mode of the NVIDIA Reactor main window repeats.

import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

type SoundName = keyof typeof assets.sounds

/** The folder / ✱ / ≡ / ||| strip (m_audio buttongroups). */
export function ModeStrip({ x, y, elements }: { x: number; y: number; elements: GroupElement[] }) {
  return (
    <ButtonGroup
      x={x}
      y={y}
      img={I["m_audio_no.png"]}
      hover={I["m_audio_hov.gif"]}
      down={I["m_audio_do.png"]}
      map={M["m_audio_map.png"]}
      elements={elements}
    />
  )
}

/** pl_shuff buttongroups: sticky shuffle and repeat, bound to the player's modes. */
export function ShuffleRepeat({ x, y, playSound }: { x: number; y: number; playSound: (name: SoundName) => void }) {
  const player = usePlayer()
  return (
    <ButtonGroup
      x={x}
      y={y}
      img={I["pl_shuff_no.png"]}
      hover={I["pl_shuff_hov.gif"]}
      down={I["pl_shuff_do.png"]}
      hoverDown={I["pl_shuff_hov.gif"]}
      map={M["pl_shuff_map.png"]}
      elements={[
        {
          color: "0000ff",
          down: player.shuffle,
          tooltip: player.shuffle ? "Turn Shuffle Off" : "Turn Shuffle On",
          onClick: () => {
            playSound("button.wav")
            player.setShuffle(!player.shuffle)
          },
        },
        {
          color: "0033ff",
          down: player.repeat,
          tooltip: player.repeat ? "Turn Repeat Off" : "Turn Repeat On",
          onClick: () => {
            playSound("button.wav")
            player.setRepeat(!player.repeat)
          },
        },
      ]}
    />
  )
}
