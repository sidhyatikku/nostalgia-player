"use client"

// Biomechanical main window (BIOMECHANICAL.wms <View id="theMain">, 400x400, wms:13-99; the art is
// 322x320 in the top-left corner): the dark shell that lights up, the eye that opens into the
// display, the sheath over the transport row, and the column of eyelid buttons.

import { useState, type ReactNode } from "react"
import { usePlayer } from "@/contexts/player-context"
import { seekDigits } from "@/components/wmp/digits"
import { ptToPx } from "@/components/wmp/geometry"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { fadeStyle, useAlphaBlends } from "@/components/wmp/motion"
import { Picture } from "@/components/wmp/picture"
import { CustomSlider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import { useVisPreset, VIS_PRESETS, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets, type ImageName, type SoundName } from "./assets.gen"
import { G } from "./extras"

const P = assets.positions

/** Button art: Name_1 (up), Name_2 (down), Name_3 (disabled). */
const tri = (base: string) => ({
  img: G[`${base}_1.png` as ImageName],
  down: G[`${base}_2.png` as ImageName],
  disabledImg: G[`${base}_3.png` as ImageName],
})

/**
 * An eyelid button: the up image is a GIF that plays once (icon showing, then the lid closes
 * over it) and the hover image the reverse, so the eye opens under the mouse and shuts when it
 * leaves.
 */
const lid = (img: ImageName, hover: ImageName, down?: ImageName, disabled?: ImageName) => ({
  img: G[img],
  hover: G[hover],
  down: down ? G[down] : undefined,
  disabledImg: disabled ? G[disabled] : undefined,
})

type Visual = {
  /** Controles0.backgroundImage: the eye. */
  eye: "controles_0.png" | "open.gif" | "close.gif"
  /** Controles1.backgroundImage: the sheath over the transport row. */
  sheath: "controles1.png" | "controles1_open.gif" | "controles1_close.gif"
  /** Bumped on every assignment, so the GIF restarts (WMP restarts it too). */
  key: number
  /** ControlesEstaticos / ControlesEstaticos1.visible: the closed eye and sheath, under the GIFs. */
  statics: boolean
  /** Controles0Button.down */
  buttonDown: boolean
}

export type MainViews = {
  pl: boolean
  eq: boolean
  /** The album window (not in the original); the orb toggles it. */
  album: boolean
  togglePl: () => void
  toggleEq: () => void
  toggleAlbum: () => void
  openLibrary: () => void
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  powered: boolean
  playSound: (name: SoundName) => void
  views: MainViews
}

export function MainView({ windowManager, powered, playSound, views }: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const [visual, setVisual] = useState<Visual>({
    eye: "controles_0.png",
    sheath: "controles1.png",
    key: 0,
    statics: false,
    buttonDown: false,
  })
  // theMain timerInterval="100" onTimer="introTimer()"
  const [timer, setTimer] = useState(100)
  /** ControlesEstado (js:42): the controls are shut. */
  const [estado, setEstado] = useState(false)

  /** Viss.visible, and which of the two show / hide visualization buttons is visible. */
  const [viss, setViss] = useState({ visible: false, hideButton: false })
  const [blends, blend] = useAlphaBlends(
    { main0: 255, viss: 255, vissText: 255 },
    {
      read: "target",
      onEnd: (k, a) => {
        // EndViss() (js:188-192)
        if (k === "viss" && a === 0) setViss((v) => ({ ...v, visible: false }))
      },
    },
  )

  // introTimer() (js:34-40): the shell's dark overlay fades out over 3.5 s while the eye and the
  // sheath open. It has sound, so it waits for the first click.
  useViewTimer(powered ? timer : 0, () => {
    blend.to("main0", 0, 3500)
    setVisual((v) => ({ ...v, eye: "open.gif", sheath: "controles1_open.gif", key: v.key + 1 }))
    playSound("a-1.wav")
    setTimer(0)
  })

  // toggleControless() (js:44-62). The button is sticky, but both branches overwrite its `down`,
  // and the wrong way round: closing leaves it up ("CLOSE CONTROLS"), opening leaves it down
  // ("OPEN CONTROLS"). So from the first click on, its tooltip names the opposite action.
  const toggleControless = () => {
    if (!estado) {
      setVisual((v) => ({ eye: "close.gif", sheath: "controles1_close.gif", key: v.key + 1, statics: true, buttonDown: false }))
      setEstado(true)
      playSound("a-3.wav")
    } else {
      setVisual((v) => ({ eye: "open.gif", sheath: "controles1_open.gif", key: v.key + 1, statics: false, buttonDown: true }))
      setEstado(false)
      playSound("a-1.wav")
    }
  }

  // ---- The clock (js:108-171) ----------------------------------------------------------------
  // vwPlayer_OnLoad() runs onPlayStateChange() first, which ends in an undefined `none()`, so
  // MainLoad() never runs: the saved 'seekStatus' is never read and the clock starts in elapsed
  // mode. mostrarEstado() then throws too: it flips the mode and the "-" but dies on the
  // nonexistent `timeElapsed` / `timeRemaining` elements before redrawing, so the digits only
  // catch up at the next seek-value change (immediately while playing, not at all when paused).
  const [seekStatus, setSeekStatus] = useState(true)
  const [minus, setMinus] = useState(false)
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const seekValue = seekDrag ?? player.position
  // DigitosSeek(value) (the kit's seekDigits) runs on seek value_onchange, with the mode of that moment.
  const [drawn, setDrawn] = useState({ value: seekValue, mode: seekStatus })
  if (drawn.value !== seekValue) setDrawn({ value: seekValue, mode: seekStatus })

  const digits = seekDigits(drawn.mode ? seekValue : player.duration - seekValue)

  const mostrarEstado = () => {
    const next = !seekStatus
    setSeekStatus(next)
    setMinus(!next)
  }

  // ---- Viss: the visualization inside the eye (js:173-205) -----------------------------------
  const [vissText, setVissText] = useState<string | null>(null)
  const vissTo1 = () => {
    setViss({ visible: true, hideButton: true })
    blend.to("viss", 255, 600, 0)
  }
  const vissTo2 = () => {
    setViss((v) => ({ ...v, hideButton: false }))
    // `Viss.alphaBlend = 255, Viss.alphaBlendTo(0,600);` (a comma, not a semicolon: same thing)
    blend.to("viss", 0, 600, 255)
  }
  const cambioViss = (index: number) => {
    blend.to("vissText", 255, 700)
    const p = VIS_PRESETS[index]
    setVissText(`${p.effect}: ${p.preset}`)
  }
  const step = (d: number) => (vis.index + d + VIS_PRESETS.length) % VIS_PRESETS.length

  const click = (fn: () => void) => () => {
    fn()
    playSound("a-2.wav")
  }

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const eyeImg = G[visual.eye]
  const sheathImg = G[visual.sheath]

  return (
    <div style={{ position: "relative", width: 400, height: 400 }}>
      {/* Main (z2): the shell and every control */}
      <Layer z={2} img={G["principal.png"]} shaped>
        <ImageButton
          x={207}
          y={200}
          img={G["open_controls_1.png"]}
          down={G["open_controls_2.png"]}
          isDown={visual.buttonDown}
          tooltip="CLOSE CONTROLS"
          downTooltip="OPEN CONTROLS"
          onClick={toggleControless}
        />
        <ImageButton
          x={116}
          y={249}
          {...tri("playbutton")}
          visible={!playing}
          enabled={!playing}
          tooltip="PLAY"
          onClick={click(player.play)}
        />
        <ImageButton
          x={116}
          y={249}
          {...tri("pausebutton")}
          visible={playing}
          enabled={playing}
          tooltip="PAUSE"
          onClick={click(player.pause)}
        />
        <ImageButton
          x={90}
          y={244}
          {...tri("previous_track")}
          enabled={!!player.playlist}
          tooltip="PREVIOUS TRACK"
          onClick={click(player.previous)}
        />
        <ImageButton
          x={149}
          y={253}
          {...tri("next_track")}
          enabled={!!player.playlist}
          tooltip="NEXT TRACK"
          onClick={click(player.next)}
        />
        <ImageButton x={67} y={231} {...tri("stop")} enabled={stopAvailable} tooltip="STOP" onClick={click(player.stop)} />
        <ImageButton x={51} y={216} {...tri("open_media")} tooltip="OPEN MEDIA FILE" onClick={click(views.openLibrary)} />
        <ImageButton
          x={176}
          y={250}
          {...tri("mute")}
          isDown={player.mute}
          tooltip="MUTE ON"
          downTooltip="MUTE OFF"
          onClick={click(() => player.setMute(!player.mute))}
        />
        <ImageButton
          x={197}
          y={242}
          {...tri("repeat")}
          isDown={player.repeat}
          tooltip="REPEAT ON"
          downTooltip="REPEAT OFF"
          onClick={click(() => player.setRepeat(!player.repeat))}
        />

        {/* The album window's toggle (the skin has no now-playing text): the orb, the eyeball's
            shape at the eye's place. Under the brackets, the clock digits and the eye's
            visualization, which keep their clicks. */}
        <div
          role="button"
          aria-label={views.album ? "Hide Album Info" : "Show Album Info"}
          title={views.album ? "Hide Album Info" : "Show Album Info"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={views.toggleAlbum}
          style={{
            position: "absolute",
            left: 94,
            top: 104,
            width: G["controles_vis.png"].w,
            height: G["controles_vis.png"].h,
            clipPath: `path('${G["controles_vis.png"].region}')`,
            cursor: "pointer",
            pointerEvents: "auto",
          }}
        />

        {/* The yellow brackets either side of the orb: seek (left) and volume (right) */}
        <CustomSlider
          x={98}
          y={133}
          img={G["seek.png"]}
          pos={P["seek_map.png"]}
          max={player.duration}
          value={player.position}
          enabled={player.mediaOpen && player.duration > 0}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          tooltip="SEEK"
        />
        <CustomSlider
          x={172}
          y={133}
          img={G["volume.png"]}
          pos={P["volumemap.png"]}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          tooltip="VOLUME"
        />

        {/* The eyelids. "OPEN/CLOSE EQUALIZER" and "OPEN/CLOSE PLAYLIST" have down tooltips but
            aren't sticky, so they always say OPEN. The EQ's disabledImage "Equalizer_4.png" is
            shipped misnamed as Equalize_4.png (it's never disabled anyway). */}
        <ImageButton
          x={257}
          y={68}
          {...lid("equalizer_1.gif", "equalizer_2.gif", "equalizer_3.png")}
          tooltip="OPEN EQUALIZER"
          onClick={click(views.toggleEq)}
        />
        <ImageButton
          x={266}
          y={91}
          {...lid("minimize_1.gif", "minimize_2.gif", "minimize_3.png", "minimize_4.png")}
          tooltip="MINIMIZE PLAYER"
          onClick={click(windowManager.minimize)}
        />
        <ImageButton
          x={271}
          y={110}
          {...lid("close_1.gif", "close_2.gif", "close_3.png", "close_4.png")}
          tooltip="CLOSE PLAYER"
          onClick={windowManager.close}
        />
        <ImageButton
          x={274}
          y={130}
          {...lid("maximize_1.gif", "maximize_2.gif", undefined, "maximize_3.png")}
          tooltip="RETURN TO FULL MODE"
          onClick={click(windowManager.openSkinChooser)}
        />
        <ImageButton
          x={272}
          y={150}
          {...lid("button7normal.gif", "button7pressed.gif", undefined, "button7disabled.png")}
          tooltip="OPEN PLAYLIST"
          onClick={click(views.togglePl)}
        />
        <ImageButton
          x={271}
          y={175}
          {...lid("show_vis_a_1.gif", "show_vis_a_2.gif", "show_vis_a_3.png")}
          visible={!viss.hideButton}
          tooltip="SHOW VISUALIZATION EFFECT"
          onClick={click(vissTo1)}
        />
        <ImageButton
          x={271}
          y={175}
          img={G["show_vis_b_1.png"]}
          down={G["show_vis_b_1.gif"]}
          visible={viss.hideButton}
          tooltip="HIDE VISUALIZATION EFFECT"
          onClick={click(vissTo2)}
        />
      </Layer>

      {/* The clock (z4) in the orb: "-", tens of minutes, minutes, ":", tens of seconds, seconds */}
      <Layer x={111} y={147} z={4}>
        <Layer x={30} img={G["tiempo_sig.png"]} />
        <Cell x={0} w={7} visible={minus} onClick={mostrarEstado}>
          <Picture img={G["tiempo_restante.png"]} />
        </Cell>
        {digits.map((d, i) => (
          <Cell key={i} x={[6, 18, 37, 49][i]} w={11} visible onClick={mostrarEstado}>
            <Picture img={G["numeros.png"]} style={{ position: "absolute", left: -d * 11, top: 0 }} />
          </Cell>
        ))}
      </Layer>

      {/* Viss (z7): a visualization in the eye, clipped to the eyeball, fading in and out */}
      <Layer
        x={94}
        y={104}
        z={7}
        img={G["controles_vis.png"]}
        shaped
        style={{ ...fadeStyle(blends.viss, viss.visible), clipPath: `path('${G["controles_vis.png"].region}')` }}
      >
        {viss.visible && (
          <div style={{ position: "absolute", left: -1, top: -1 }}>
            <Visualizer w={104} h={106} preset={vis.index} playing={playing} />
          </div>
        )}
        {/* Visualization0Text: fades in on mouseover, out on mouseout (700 ms) */}
        <div
          onPointerEnter={() => blend.to("vissText", 255, 700)}
          onPointerLeave={() => blend.to("vissText", 0, 700)}
          style={{
            position: "absolute",
            left: 5,
            top: 50,
            width: "max-content",
            whiteSpace: "pre",
            fontFamily: '"Arial Black", Arial, sans-serif',
            fontSize: ptToPx(6),
            fontWeight: 900,
            lineHeight: 1.15,
            color: "#00FF00",
            background: blends.vissText.a < 255 ? "#000" : undefined,
            pointerEvents: "auto",
            ...fadeStyle(blends.vissText, true),
          }}
        >
          {vissText ?? vis.current.effect}
        </div>
        <ImageButton
          x={70}
          y={80}
          img={G["vissnxt_1.png"]}
          tooltip="NEXT VISUALIZATION EFFECT"
          onClick={() => {
            vis.next()
            cambioViss(step(1))
          }}
        />
        <ImageButton
          x={20}
          y={80}
          img={G["visspre_1.png"]}
          tooltip="PREVIOUS VISUALIZATION EFFECT"
          onClick={() => {
            vis.previous()
            cambioViss(step(-1))
          }}
        />
      </Layer>

      {/* Controles0 / Controles1 (z9, click-through): the eye and the sheath. The closed stills sit
          under the GIFs, which end on a transparent frame. */}
      <Layer x={95} y={104} z={9} w={198} h={199} passThrough>
        {visual.statics && <Picture img={G["controles_0.png"]} style={{ position: "absolute" }} />}
        <Picture key={visual.key} img={eyeImg} style={{ position: "absolute" }} />
      </Layer>
      <Layer x={34} y={191} z={9} w={188} h={92} passThrough>
        {visual.statics && <Picture img={G["controles1.png"]} style={{ position: "absolute" }} />}
        <Picture key={visual.key} img={sheathImg} style={{ position: "absolute" }} />
      </Layer>

      {/* Main0 (z50, click-through): the unlit shell, fading out at start-up */}
      <Layer z={50} img={G["principal_0.png"]} passThrough style={fadeStyle(blends.main0, true)} />
    </div>
  )
}

/** One clock glyph slot: a clipped subview holding a clickable button (tabstop="false"). */
function Cell({ x, w, visible, onClick, children }: { x: number; w: number; visible: boolean; onClick: () => void; children: ReactNode }) {
  if (!visible) return null
  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      style={{ position: "absolute", left: x, top: 0, width: w, height: 17, overflow: "hidden", pointerEvents: "auto" }}
    >
      {children}
    </div>
  )
}
