"use client"

// Alienware Superman main window (superman.wms <view id="mainView">, 322x267): the "S" shield,
// transport on its flanks, window buttons and the metadata-bar toggle. No intro, no timer.

import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Layer } from "@/components/wmp/layer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

export type SoundName = keyof typeof assets.sounds
export type SideView = "pl" | "eq" | "vis" | "album"
export type Views = Record<SideView | "meta", boolean> & {
  toggle: (view: SideView | "meta") => void
  openLibrary: () => void
}

type MainViewProps = {
  playSound: (name: SoundName) => void
  views: Views
  windowManager: SkinProps["windowManager"]
}

export function MainView({ playSound, views, windowManager }: MainViewProps) {
  const player = usePlayer()
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const click = () => playSound("button.wav")

  return (
    <div style={{ position: "relative", width: 322, height: 267 }}>
      <Layer img={I["main_back.png"]} shaped />

      {/* mainBackGroup1 */}
      <ButtonGroup
        x={16}
        y={96}
        img={I["m_left_no.png"]}
        hover={I["m_left_hov.png"]}
        down={I["m_left_do.png"]}
        disabledImg={I["m_left_dis.png"]}
        map={M["m_left_map.png"]}
        elements={[
          {
            color: "0000ff",
            tooltip: "Open Media File",
            onClick: () => {
              click()
              views.openLibrary()
            },
          },
          {
            color: "0033ff",
            tooltip: "Previous",
            enabled: !!player.playlist,
            onClick: () => {
              click()
              player.previous()
            },
          },
          {
            color: "0066ff",
            tooltip: "Stop",
            enabled: stopAvailable,
            onClick: () => {
              click()
              player.stop()
            },
          },
        ]}
      />
      <ButtonGroup
        x={152}
        y={96}
        img={I["m_right_no.png"]}
        hover={I["m_right_hov.png"]}
        down={I["m_right_do.png"]}
        disabledImg={I["m_right_dis.png"]}
        map={M["m_right_map.png"]}
        elements={[
          {
            color: "0000ff",
            tooltip: "Play",
            enabled: !playing,
            onClick: () => {
              click()
              player.play()
            },
          },
          {
            color: "0033ff",
            tooltip: "Next",
            enabled: !!player.playlist,
            onClick: () => {
              click()
              player.next()
            },
          },
          {
            // btnMeta: the metadata bar, the skin's display, is a window of its own.
            color: "0066ff",
            tooltip: `${views.meta ? "Hide" : "Show"} Metadata`,
            onClick: () => {
              playSound("window.wav")
              views.toggle("meta")
            },
          },
          { color: "0099ff", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "00ccff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
          { color: "00ffff", tooltip: "Close", onClick: windowManager.close },
        ]}
      />
      <ButtonGroup
        x={152}
        y={169}
        z={5}
        img={I["m_pause_no.png"]}
        hover={I["m_pause_hov.png"]}
        down={I["m_pause_do.png"]}
        map={M["m_pause_map.png"]}
        visible={playing}
        elements={[
          {
            color: "0000ff",
            tooltip: "Pause",
            onClick: () => {
              click()
              player.pause()
            },
          },
        ]}
      />
    </div>
  )
}
