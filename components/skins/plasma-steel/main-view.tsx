"use client"

// Plasma Steel's main view (player.wms mainView / subview mainBack, art 350x467) with
// scriptfile.js: a gun-metal visor around a cyan plasma screen. Every control is painted into
// bg.png; the buttons are brighter copies laid over it almost invisibly (alphaBlend 0-15) that
// glow up over 400 ms on hover and fade back on mouse-out.
//
// Left out because nothing can reach them: the mini mode (subview miniBack), the Media Menu
// automenu, the Playlist and Visualisations views, the website link and the metadata text. Their
// buttons sit at 400-600 px, outside the window, and their art isn't in the archive.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { Layer } from "@/components/wmp/layer"
import { Picture } from "@/components/wmp/picture"
import { SkinText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import type { StaticImage } from "@/components/wmp/types"
import { LedBars } from "../daft-player/extras"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images

type ButtonId = "play" | "pause" | "stop" | "prev" | "next" | "min" | "close" | "ret"

/** Each button's alphaBlend attribute (0..255). */
const INITIAL_ALPHA: Record<ButtonId, number> = { play: 1, pause: 0, stop: 0, prev: 0, next: 0, min: 15, close: 6, ret: 15 }

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (not in the original): open, and the screen's bars box toggles it. */
  album: { open: boolean; toggle: () => void }
}

export function MainView({ windowManager, album }: MainViewProps) {
  const player = usePlayer()
  const [alpha, setAlpha] = useState(INITIAL_ALPHA)
  /** btnX.alphablendto(a, 400) */
  const blend = (id: ButtonId, a: number) => setAlpha((s) => (s[id] === a ? s : { ...s, [id]: a }))

  const playing = player.playState === "playing"
  const buffering = player.playState === "buffering"
  const stopAvailable = playing || buffering || player.playState === "paused"
  const canSkip = !!player.playlist

  // updateMetaData() (onLoad and both <player playStateChange>): the metadata string goes to two
  // texts nobody can see (txtMetaData at x 600 with fontSize 0, and the mini mode's), then the
  // fades. Together with disabled buttons ignoring the mouse, the last pressed transport button
  // stays lit: see FadeButton.
  const updateMetaData = () => {
    switch (player.playState) {
      case "playing":
        blend("pause", 0)
        blend("stop", 0)
        break
      case "paused":
        blend("play", 0)
        break
      case "stopped":
        blend("pause", 0)
        blend("play", 0)
        break
    }
  }
  const handler = useRef(updateMetaData)
  useEffect(() => {
    handler.current = updateMetaData
  })
  useEffect(() => handler.current(), [player.playState])

  const button = (id: ButtonId, x: number, y: number, img: StaticImage, tooltip: string, onClick: () => void, enabled = true) => (
    <FadeButton
      x={x}
      y={y}
      img={img}
      alpha={alpha[id]}
      enabled={enabled}
      tooltip={tooltip}
      onClick={onClick}
      onFade={(a) => blend(id, a)}
    />
  )

  return (
    <div style={{ position: "relative", width: 350, height: 467 }}>
      <Layer img={I["bg.png"]} shaped />

      {/* Built-in sliders with only a thumb: the tracks are painted on the screen. Positions
          rounded from the left edge, centred by the thumb's size; disabled, they still show
          their tooltip. */}
      <WmpSlider
      snap="start"
      thumbSize="base"
      tiled={false}
      disabledPointer="bubble"
        x={102}
        y={194}
        w={148}
        h={20}
        thumb={I["sldvol.png"]}
        borderSize={10}
        min={0}
        max={100}
        value={player.volume}
        onChange={(v) => {
          player.setVolume(v)
          player.setMute(false)
        }}
        step={5}
        tooltip="Volume"
      />
      <WmpSlider
      snap="start"
      thumbSize="base"
      tiled={false}
      disabledPointer="bubble"
        x={83}
        y={275}
        w={187}
        h={20}
        thumb={I["sldseek.png"]}
        borderSize={10}
        min={0}
        max={player.duration}
        value={player.position}
        onCommit={player.seek}
        step={10}
        enabled={player.mediaOpen && player.duration > 0}
        tabStop={player.duration > 0}
        tooltip="Seek"
      />
      {/* <currentpositiontext id="txtPos">: fontStyle="Regular" isn't a WMP style, so plain. */}
      <SkinText
        x={80}
        y={226}
        z={1}
        w={70}
        h={30}
        value={stopAvailable ? formatTime(player.position) : ""}
        font="Tahoma"
        sizePt={19}
        color="#FFFFFF"
        align="center"
      />

      {button("play", 128, 331, I["btnplay.png"], "Play", player.play, !(playing || buffering))}
      {button("pause", 82, 312, I["btnpause.png"], "Pause", player.pause, playing)}
      {button("stop", 241, 313, I["btnstop.png"], "Stop", player.stop, stopAvailable)}
      {button("prev", 56, 65, I["btnprev.png"], "Previous Track", player.previous, canSkip)}
      {button("next", 225, 66, I["btnnext.png"], "Next Track", player.next, canSkip)}
      {button("min", 171, 25, I["btnmin.png"], "Minimize", windowManager.minimize)}
      {button("close", 148, 58, I["btnclose.png"], "Exit", windowManager.close)}
      {button("ret", 172, 11, I["btnreturn.png"], "Return To Full Mode (Media Centre)", windowManager.openSkinChooser)}

      {/* <effects id="eBars"> (windowless) with its <bars> settings: white levels and peaks,
          4 px bars 3 px apart, 70 % tall, on a transparent background over the cyan box. */}
      <Layer x={160} y={210} w={110} h={55}>
        <LedBars w={110} h={55} playing={playing} levelColor="#FFFFFF" peakColor="#FFFFFF" levelWidth={4} spacing={3} levelScale={0.7} />
      </Layer>
      {/* Not in the original: the skin shows no track name, so the bars box (below the volume
          slider's reach) shows or hides the album window. */}
      <div
        title={album.open ? "Hide Album Info" : "Show Album Info"}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={album.toggle}
        style={{ position: "absolute", left: 160, top: 215, width: 110, height: 50, cursor: "pointer", pointerEvents: "auto" }}
      />
    </div>
  )
}

type FadeButtonProps = {
  x: number
  y: number
  img: StaticImage
  /** 0..255; changes fade over 400 ms like alphablendto(a, 400). */
  alpha: number
  enabled: boolean
  tooltip: string
  onClick: () => void
  onFade: (alpha: number) => void
}

/**
 * A predefined WMP button whose onMouseOver / onMouseOut run alphablendto(255 / 0, 400). A
 * disabled control gets no mouse events, so a button that becomes unavailable under the pointer
 * (Play once it's clicked) never hears its mouse-out and keeps glowing until the script fades it.
 */
export function FadeButton({ x, y, img, alpha, enabled, tooltip, onClick, onFade }: FadeButtonProps) {
  const [pressed, setPressed] = useState(false)
  return (
    <div
      role="button"
      tabIndex={enabled ? 0 : -1}
      aria-label={tooltip}
      aria-disabled={!enabled || undefined}
      title={tooltip}
      className="wmp-focus"
      onPointerEnter={() => {
        if (enabled) onFade(255)
      }}
      onPointerLeave={() => {
        setPressed(false)
        if (enabled) onFade(0)
      }}
      onPointerDown={(e) => {
        if (!enabled) return
        e.stopPropagation()
        setPressed(true)
      }}
      onPointerUp={() => {
        if (pressed && enabled) onClick()
        setPressed(false)
      }}
      onKeyDown={(e) => {
        if (enabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          onClick()
        }
      }}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: img.w,
        height: img.h,
        opacity: alpha / 255,
        transition: "opacity 400ms linear",
        cursor: enabled ? "pointer" : undefined,
        pointerEvents: enabled ? "auto" : "none",
      }}
    >
      <Picture img={img} />
    </div>
  )
}
