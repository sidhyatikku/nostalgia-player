"use client"

// The boards Melvin holds up on his raised flippers (melvin.wms subviews eqtrs and pltr): the
// tone-control "equalizer" under the left flipper and the playlist under the right one.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useEqualizer, writeGains } from "@/components/wmp/equalizer"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { assets } from "./assets.gen"

const I = assets.images

/**
 * This port's <slider>s: unrounded positions with the thumb's left edge rounded, centred by the
 * plain thumb image's size; background and foreground drawn once, the foreground revealed in
 * place from the left (slide="false").
 */
export const SLIDER = { snap: "edge", thumbSize: "base", tiled: false, slide: false } as const

type Gaze = { onHover: () => void; onLeave: () => void }

/**
 * eqtrs (120x134, #4848a8) at 12,38 in lefthi. Balance, Bass, Treble and Volume sliders over
 * eqbac.gif troughs, a label above each, and RESET. Every slider and label makes Melvin look
 * down at the board (resmove).
 */
export function EqBoard({ onHover, onLeave }: Gaze) {
  const player = usePlayer()
  const eq = useEqualizer()
  const band1 = eq.gains[0]
  const band10 = eq.gains[9]

  // treble: value="wmpprop:eq.gainLevel1", bass: value="wmpprop:eq.gainLevel10". The bindings
  // only push a value when that band changes; otherwise the sliders keep whatever they were
  // dragged to (RESET zeroes bands 2-9 but leaves the knobs where they were if bands 1 and 10
  // were already 0). Swapped on purpose or not, Bass shows band 10 (16 kHz) and Treble band 1.
  const [tone, setTone] = useState({ bass: band10, treble: band1, b10: band10, b1: band1 })
  if (tone.b10 !== band10 || tone.b1 !== band1) {
    setTone({
      bass: tone.b10 !== band10 ? band10 : tone.bass,
      treble: tone.b1 !== band1 ? band1 : tone.treble,
      b10: band10,
      b1: band1,
    })
  }

  // value_onchange="AdjustAudio();" on both: fires on every value change, user or binding (not
  // on first display). melvin.js AdjustAudio() blends bands 2-9 linearly from bass to treble.
  const applied = useRef({ bass: tone.bass, treble: tone.treble })
  useEffect(() => {
    const { bass, treble } = tone
    if (applied.current.bass === bass && applied.current.treble === treble) return
    applied.current = { bass, treble }
    writeGains({
      1: (8 * bass + treble) / 9,
      2: (7 * bass + 2 * treble) / 9,
      3: (6 * bass + 3 * treble) / 9,
      4: (5 * bass + 4 * treble) / 9,
      5: (4 * bass + 5 * treble) / 9,
      6: (3 * bass + 6 * treble) / 9,
      7: (2 * bass + 7 * treble) / 9,
      8: (bass + 8 * treble) / 9,
    })
  }, [tone])

  const slider = (y: number, borderSize: number) => ({
    ...SLIDER,
    x: 10,
    y,
    w: 100,
    h: 10,
    background: I["eqbac.gif"],
    thumb: I["eqlb.gif"],
    thumbHover: I["eqlbh.gif"],
    thumbDown: I["eqlbd.gif"],
    borderSize,
    onHover,
    onLeave,
  })
  const label = (y: number, value: string) => (
    <SkinText y={y} w={120} value={value} sizePt={7} bold color="#000000" align="center" onHover={onHover} onLeave={onLeave} />
  )

  return (
    <>
      {/* Bass has borderSize 10 where the others have 2, so its thumb travels less. */}
      <WmpSlider
        {...slider(72, 2)}
        min={-14}
        max={14}
        value={tone.treble}
        onChange={(v) => setTone((t) => ({ ...t, treble: v }))}
        tooltip="Treble"
      />
      {label(60, "Treble")}
      <WmpSlider {...slider(20, 2)} min={-100} max={100} value={eq.balance} onChange={eq.setBalance} tooltip="Balance" />
      {label(8, "Balance")}
      <WmpSlider
        {...slider(46, 10)}
        min={-14}
        max={14}
        value={tone.bass}
        onChange={(v) => setTone((t) => ({ ...t, bass: v }))}
        tooltip="Bass"
      />
      {label(34, "Bass")}
      <SkinText
        y={114}
        w={120}
        value="RESET"
        sizePt={7}
        bold
        color="#000000"
        hoverColor="#ffff00"
        align="center"
        tooltip="reset"
        onClick={eq.reset}
        onHover={onHover}
        onLeave={onLeave}
      />
      <WmpSlider {...slider(98, 2)} min={0} max={100} value={player.volume} onChange={player.setVolume} tooltip="Volume" />
      {label(86, "Volume")}
    </>
  )
}

/**
 * plst: a 120x136 playlist on the right board, blue, one "Name" column with the headers hidden
 * and the playlist drop-down shown (here: the album picker of the music library). Clicking in
 * it makes Melvin look at the board (onclick="plhimove();"). WMP never raised onclick for
 * PLAYLIST, so in 2000 this gaze probably never fired; it's ported as the skin meant it.
 */
export function PlaylistBoard({ onClick, onLeave }: { onClick: () => void; onLeave: () => void }) {
  return (
    <div onClickCapture={onClick} onPointerLeave={onLeave} style={{ position: "absolute", left: 2, top: 0 }}>
      <PlaylistControl
        w={120}
        h={136}
        columns={["title"]}
        look={{
          background: "#4848a4",
          color: "#ffffff",
          playingColor: "#00ff00",
          playingBackground: "#2e2e78",
          selectedBackground: "rgba(255,255,0,0.2)",
          border: "#000000",
          font: "Tahoma",
          sizePt: 7,
        }}
      />
    </div>
  )
}

/** The black frames and blue faces the boards are drawn on (backgroundColor subviews). */
export function Board({ x, y, z, w, h, color, visible, children }: {
  x: number
  y: number
  z?: number
  w: number
  h: number
  color: string
  visible: boolean
  children?: ReactNode
}) {
  return (
    <Layer x={x} y={y} z={z} w={w} h={h} visible={visible} style={{ background: color, pointerEvents: "auto" }}>
      {children}
    </Layer>
  )
}
