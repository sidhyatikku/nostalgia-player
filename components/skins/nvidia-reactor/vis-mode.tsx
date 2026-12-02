"use client"

// NVIDIA Reactor visualization mode (nvidia.wms mainModeVis). The visualization fills the glass;
// an artist / title strip and a star-rating box fade in while the mouse moves over it and fade
// out when it leaves (showVisElements / hideVisElements), and the effect name fades in while the
// mouse is over the ◀ ▶ buttons (showVisEffectsText / hideVisEffectsText).

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup, type GroupElement } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { useAlphaBlends } from "@/components/wmp/motion"
import { starsOf, useRatingMap } from "@/components/wmp/ratings"
import { SkinText } from "@/components/wmp/skin-text"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import { assets } from "./assets.gen"
import { ModeStrip, ShuffleRepeat } from "./controls"
import type { SoundName } from "./main-view"

const I = assets.images
const M = assets.maps

/** rateSong('10'|'40'|'60'|'80'|'99') */
const STAR_VALUES = [10, 40, 60, 80, 99]

type VisModeProps = {
  W: number
  H: number
  visible: boolean
  playSound: (name: SoundName) => void
  modeElements: GroupElement[]
  audioModeToggle: () => void
}

export function VisMode({ W, H, visible, playSound, modeElements, audioModeToggle }: VisModeProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const ratings = useRatingMap(assets.id)
  const [over, blend] = useAlphaBlends({
    visMeta: 255,
    visRating: 255,
    visName: 0,
  })
  const [ratedSong, setRatedSong] = useState<string | null>(null)

  const VW = W - 90 // visFrame
  const VH = H - 214

  const showVisElements = () => {
    blend.to("visMeta", 255, 200)
    blend.to("visRating", 255, 200)
  }
  const hideVisElements = () => {
    if (!player.mediaOpen) return
    blend.to("visMeta", 0, 400)
    blend.to("visRating", 0, 400)
  }
  const showVisEffectsText = () => blend.to("visName", 255, 200)
  const hideVisEffectsText = () => blend.to("visName", 0, 500)

  // getVisMeta() / getVisRating()
  const cur = player.current
  const hasList = !!player.playlist
  const userRating = ratings.get(cur?.song.id)
  const userStars = starsOf(userRating)
  const rateText = !hasList ? "" : ratedSong && ratedSong === cur?.song.id ? "Rated" : userRating ? "Rating" : "Rate Song"
  const rateSong = (v: number) => {
    if (!cur) return
    ratings.rate(cur.song.id, v)
    setRatedSong(cur.song.id)
  }
  const hover = {
    onPointerMove: showVisElements,
    onPointerLeave: hideVisElements,
  }

  return (
    <Layer z={20} w={W} h={H} visible={visible}>
      <div
        onPointerMove={showVisEffectsText}
        onPointerLeave={hideVisEffectsText}
        onFocus={showVisEffectsText}
        onBlur={hideVisEffectsText}
      >
        <ButtonGroup
          x={49}
          y={84}
          img={I["vis_nav_no.png"]}
          hover={I["vis_nav_hov.gif"]}
          down={I["vis_nav_do.png"]}
          map={M["vis_nav_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Previous Visualization",
              onClick: () => {
                playSound("button.wav")
                vis.previous()
                showVisEffectsText()
              },
            },
            {
              color: "0033ff",
              tooltip: "Next Visualization",
              onClick: () => {
                playSound("button.wav")
                vis.next()
                showVisEffectsText()
              },
            },
          ]}
        />
      </div>
      <ShuffleRepeat x={83} y={84} playSound={playSound} />
      <ImageButton
        x={W - 126}
        y={84}
        img={I["m_music_no.png"]}
        hover={I["m_music_hov.gif"]}
        down={I["m_music_do.png"]}
        tooltip="Show Audio Mode"
        onClick={audioModeToggle}
      />
      <ModeStrip x={W - 114} y={84} elements={modeElements} />

      {/* visFrame */}
      <Layer x={45} y={106} z={22} w={VW} h={VH} style={{ background: "#000" }}>
        <div
          {...hover}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: VW,
            height: VH,
            zIndex: 20,
            pointerEvents: "auto",
          }}
        >
          {visible && (
            <Visualizer w={Math.max(1, VW)} h={Math.max(1, VH)} preset={vis.index} playing={player.playState === "playing"} />
          )}
        </div>
        <Layer x={-1} z={30} w={20} h={VH} img={I["vis_left_tile.png"]} tiled passThrough />
        <Layer x={VW - 19} z={30} w={20} h={VH} img={I["vis_right_tile.png"]} tiled passThrough />

        {/* visMeta: artist 12 pt, title 14 pt (its fontWeight="bold" isn't a WMP attribute) */}
        <Layer
          z={26}
          w={Math.max(0, VW - 110)}
          h={44}
          opacity={over.visMeta.a / 255}
          fadeMs={over.visMeta.ms}
          style={{ background: "#283514" }}
        >
          <SkinText
            x={12}
            w={Math.max(0, VW - 114)}
            value={hasList ? (cur?.artist.name ?? "") : "There are no items in playlist"}
            font="Tahoma"
            sizePt={12}
            color="#9ee250"
            passThrough
          />
          <SkinText
            x={12}
            y={19}
            w={Math.max(0, VW - 114)}
            value={hasList ? (cur?.song.title ?? "") : ""}
            font="Tahoma"
            sizePt={14}
            color="#9ee250"
            passThrough
          />
        </Layer>

        {/* visRating: five blank stars, your stars on top, a big empty star with no playlist */}
        <Layer
          x={VW - 110}
          z={28}
          w={110}
          h={44}
          opacity={over.visRating.a / 255}
          fadeMs={over.visRating.ms}
          style={{ background: "#283514" }}
        >
          <div {...hover} style={{ position: "absolute", inset: 0, pointerEvents: "auto" }}>
            {hasList ? (
              STAR_VALUES.map((v, i) => (
                <ImageButton
                  key={`b${i}`}
                  x={i * 20}
                  z={31}
                  img={I["vis_star_off.png"]}
                  hover={I["vis_star_on.png"]}
                  tooltip={i ? `${i + 1} Stars` : "1 Star"}
                  onClick={() => rateSong(v)}
                />
              ))
            ) : (
              <Layer x={10} img={I["vis_star_big.png"]} passThrough />
            )}
            {hasList &&
              STAR_VALUES.map(
                (v, i) =>
                  i < userStars && (
                    <ImageButton
                      key={`r${i}`}
                      x={i * 20}
                      z={33}
                      img={I["vis_star_on.png"]}
                      hover={I["vis_star_hov.png"]}
                      tooltip={i ? `${i + 1} Stars` : "1 Star"}
                      onClick={() => rateSong(v)}
                    />
                  ),
              )}
            <SkinText y={22} w={95} value={rateText} font="Tahoma" sizePt={12} color="#9ee250" align="right" passThrough />
          </div>
        </Layer>

        {/* visName: "<effect> - <preset>"; the text keeps its load-time left and only follows the frame's centre */}
        <Layer
          y={VH - 20}
          z={28}
          w={VW}
          h={20}
          opacity={over.visName.a / 255}
          fadeMs={over.visName.ms}
          style={{ background: "#222f0d" }}
        >
          <SkinText
            x={(VW - 195) / 2}
            value={`${vis.current.effect} - ${vis.current.preset}`}
            font="Tahoma"
            sizePt={12}
            color="#9ee250"
            passThrough
          />
        </Layer>
      </Layer>
    </Layer>
  )
}
