"use client"

// Melvin's one view (melvin.wms <view>, 440x336; 280x130 as Mini Melvin), with melvin.js ported
// function for function. Nothing slides between modes: flippers, boards and Mini Melvin are
// instant visibility swaps. Only the eyes move.

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer, type PlayState } from "@/contexts/player-context"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText, WrapText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { Board, EqBoard, PlaylistBoard, SLIDER } from "./boards"
import { PlayPause, SkipButton, StopButton } from "./buttons"
import { Eye, MiniEye, type Move } from "./eyes"

const I = assets.images

// res://wmploc.dll/RT_TEXT/#132 constants the script uses.
const psStopped = 1
const psPaused = 2
const psPlaying = 3

/**
 * player.PlayState as melvin.js sees it. A cued track that hasn't played reports "ready" here;
 * it's treated as stopped so Melvin dozes off while the player idles, as he did in WMP when
 * the skin opened on a stopped file.
 */
const PLAY_STATE: Record<PlayState, number> = {
  undefined: 0,
  stopped: psStopped,
  ready: psStopped,
  paused: psPaused,
  playing: psPlaying,
  buffering: 6,
}

type MoverId = "reye" | "leye" | "eyelid" | "eyelid2" | "eyeclose1" | "eyeclose2" | "lleye" | "rleye"

const LID_UP: Move = { x: 1, y: -28, ms: 0 }
const INITIAL_MOVES: Record<MoverId, Move> = {
  reye: { x: 6, y: 9, ms: 0 },
  leye: { x: 6, y: 9, ms: 0 },
  eyelid: LID_UP,
  eyelid2: LID_UP,
  eyeclose1: LID_UP,
  eyeclose2: LID_UP,
  lleye: { x: 1, y: 2, ms: 0 },
  rleye: { x: 1, y: 2, ms: 0 },
}

/** Subview visibility, as the .wms declares it. */
const INITIAL_SHOWN = {
  base: true,
  little: false,
  /** lefteye, righteye and their lid clips x / y. */
  eyes: true,
  /** lw / rw, Mini Melvin's pupil windows. */
  miniEyes: false,
  leftlo: true,
  lefthi: false,
  eqtr: false,
  eqtrs: false,
  rightllo: true,
  righthi: false,
  pltr: false,
  /** The belly visualization (effects viss). */
  viss: true,
  /** righteye / lefteye backgroundimage swapped to rfreak / lfreak. */
  freaked: false,
}
type Shown = typeof INITIAL_SHOWN

type MainViewProps = {
  win: WindowApi
  windowManager: SkinProps["windowManager"]
  /** The album window is open; clicking the song title on the belly toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ win, windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const [moves, setMoves] = useState(INITIAL_MOVES)
  const [shown, setShown] = useState(INITIAL_SHOWN)
  // melvin.js globals. `vis` / `vid` are pane ids; `hold` is toggled by Move2() and never read.
  const script = useRef({ vidIsRunning: false, temp: false, hold: false, currentPane: 0 })

  const show = (patch: Partial<Shown>) => setShown((s) => ({ ...s, ...patch }))

  // moveTo(left, top, ms). The blink lids' onendmove="eyelid.moveto(1,-28,1000)" runs on a
  // timer rather than transitionend, so a lid can't stay shut when the tab is in the background
  // and transitions are skipped. A new move replaces the old one, whose end never fires. WMP
  // also fired onendmove after the zero-distance return move, an endless no-op loop; that
  // re-issue is dropped.
  const targets = useRef<Partial<Record<MoverId, string>>>({})
  const endTimers = useRef<Partial<Record<MoverId, number>>>({})
  const moveto = (id: MoverId, x: number, y: number, ms: number) => {
    const target = `${x},${y}`
    const same = targets.current[id] === target
    targets.current[id] = target
    setMoves((m) => ({ ...m, [id]: { x, y, ms } }))
    if (id !== "eyelid" && id !== "eyelid2") return
    const idle = endTimers.current[id] === undefined
    window.clearTimeout(endTimers.current[id])
    endTimers.current[id] = undefined
    if (same && idle) return
    endTimers.current[id] = window.setTimeout(() => {
      endTimers.current[id] = undefined
      moveto(id, 1, -28, 1000)
    }, ms)
  }
  useEffect(() => {
    const timers = endTimers.current
    return () => Object.values(timers).forEach((t) => window.clearTimeout(t))
  }, [])

  // --- melvin.js, statement for statement ---------------------------------------------------

  // OnOpenStateChange(): on osMediaOpen, pick the belly pane. Music here never has video
  // (ImageSourceWidth 0), so it's always the visualization; the video pane, and its "a video
  // starting in mini mode calls shrink()" branch, are left out.
  const OnOpenStateChange = () => {
    if (!player.mediaOpen) return
    script.current.vidIsRunning = false
    SetVisibility()
  }

  // OnPlayStateChange(): eyes to the front, then sleep on stop/pause and wake (or blink) on play.
  const OnPlayStateChange = () => {
    reset()
    switch (PLAY_STATE[player.playState]) {
      case psStopped:
        show({ viss: false })
        eyeclosed()
        break
      case psPaused:
        show({ viss: false })
        eyeclosed()
        break
      case psPlaying:
        show({ viss: !script.current.vidIsRunning })
        eyes()
        break
    }
  }

  // SetVisibility(vis)
  const SetVisibility = () => {
    show({ viss: true })
    script.current.currentPane = 0
  }

  // shrink(): Melvin <-> Mini Melvin. The window shrinks to 280x130 around its top-left corner,
  // and Mini Melvin (at 163,0) stands where big Melvin's head was. Open boards are discarded.
  const shrink = () => {
    const v = { ...shown }
    win.setSize(v.base ? 280 : 440, v.base ? 130 : 336)
    v.little = !v.little
    v.base = !v.base
    v.miniEyes = !v.miniEyes
    v.eyes = !v.eyes
    if (v.little) {
      v.leftlo = v.lefthi = v.eqtr = v.eqtrs = false
      v.rightllo = v.righthi = v.pltr = false
    } else {
      v.leftlo = true
      v.rightllo = true
    }
    setShown(v)
  }

  // Move(): raise the right flipper with the playlist board, or lower it.
  const Move = () => setShown((s) => ({ ...s, righthi: !s.righthi, rightllo: !s.rightllo, pltr: !s.pltr }))

  // Move2(): the same for the left flipper and the equalizer board.
  const Move2 = () => {
    setShown((s) => ({ ...s, leftlo: !s.leftlo, lefthi: !s.lefthi, eqtr: !s.eqtr, eqtrs: !s.eqtrs }))
    script.current.hold = !script.current.hold
  }

  // freak(): hovering a way out (Return to Full mode, minimize, close) makes Melvin panic: the
  // pupils drop in 100 ms and his eyes turn bloodshot. Line 139 is
  //   onendmove(righteye.backgroundimage="rfreak.gif", lefteye.backgroundimage="lfreak.gif");
  // and onendmove is undefined. JScript evaluated the two assignments as arguments before it
  // failed on the call (WMP swallowed the error), so the eyes swapped at once. A modern engine
  // throws before the arguments, and the joke would never show; here they are two statements.
  const freak = () => {
    moveto("reye", 7, 19, 100)
    moveto("leye", 7, 19, 100)
    show({ freaked: true })
  }

  const minimove = () => {
    moveto("reye", 5, 19, 500)
    moveto("leye", 5, 19, 500)
  }

  // Mini Melvin's pupils (100 ms moves inside their 7x9 windows).
  const resetl = () => {
    moveto("lleye", 1, 2, 100)
    moveto("rleye", 1, 2, 100)
  }
  const lmini = () => {
    moveto("lleye", -2, 4, 100)
    moveto("rleye", -2, 4, 100)
  }
  const lclose = () => {
    moveto("lleye", 4, 4, 100)
    moveto("rleye", 4, 4, 100)
  }
  const downl = () => {
    moveto("lleye", 0, 5, 100)
    moveto("rleye", 0, 5, 100)
  }
  const downr = () => {
    moveto("lleye", 2, 5, 100)
    moveto("rleye", 2, 5, 100)
  }
  // crossem(): "cross 'em". The pupils pass each other.
  const crossem = () => {
    moveto("lleye", 4, 4, 100)
    moveto("rleye", -2, 4, 100)
  }

  // reset(): every onmouseout. Normal whites, pupils back to the middle.
  const reset = () => {
    show({ freaked: false })
    moveto("reye", 6, 9, 500)
    moveto("leye", 6, 9, 500)
  }

  // The gaze table: where Melvin looks for each control (reye, leye).
  const plstmove = () => {
    moveto("leye", 8, 19, 500)
    moveto("reye", 7, 19, 500)
  }
  const eqmove = () => {
    moveto("reye", 4, 19, 500)
    moveto("leye", 6, 19, 500)
  }
  // skmove(): cross-eyed at the asterisk under his beak.
  const skmove = () => {
    moveto("reye", -1, 19, 500)
    moveto("leye", 13, 19, 500)
  }
  const stmove = () => {
    moveto("reye", 13, 20, 500)
    moveto("leye", 13, 19, 500)
  }
  const plmove = () => {
    moveto("reye", 4, 19, 500)
    moveto("leye", 4, 20, 500)
  }
  const rhimove = () => {
    moveto("reye", 14, 13, 500)
    moveto("leye", 14, 12, 500)
  }
  const lhimove = () => {
    moveto("reye", -1, 12, 500)
    moveto("leye", -1, 13, 500)
  }
  const resmove = () => {
    moveto("reye", 2, 16, 500)
    moveto("leye", 2, 17, 500)
  }
  const lhimoves = () => {
    moveto("reye", -1, 14, 500)
    moveto("leye", -1, 15, 500)
  }
  const nxhimove = () => {
    moveto("reye", 14, 16, 500)
    moveto("leye", 14, 15, 500)
  }
  const plhimove = () => {
    moveto("reye", 14, 18, 500)
    moveto("leye", 14, 17, 500)
  }

  // eyes(): asleep -> the sleep lids lift over 1.5 s; awake -> a blink, 1 s down (and the
  // lid's onendmove lifts it back up over 1 s). Playback passes through "playing" at every
  // track start, so Melvin blinks at each new track.
  const eyes = () => {
    if (script.current.temp === true) {
      moveto("eyeclose1", 1, -28, 1500)
      moveto("eyeclose2", 1, -28, 1500)
    } else {
      moveto("eyelid", 1, 1, 1000)
      moveto("eyelid2", 1, 1, 1000)
    }
    script.current.temp = false
  }

  // eyeclosed(): the sleep lids close over 1.5 s.
  const eyeclosed = () => {
    moveto("eyeclose1", 1, 1, 1500)
    moveto("eyeclose2", 1, 1, 1500)
    script.current.temp = true
  }

  // --- player events -------------------------------------------------------------------------

  // OpenState_onchange / PlayState_onchange. On first display these two run in this order too,
  // which is Init() (the visualization itself is the app-wide preset, like mediacenter's).
  const handlers = useRef({ OnOpenStateChange, OnPlayStateChange })
  useEffect(() => {
    handlers.current = { OnOpenStateChange, OnPlayStateChange }
  })
  const songId = player.current?.song.id
  useEffect(() => handlers.current.OnOpenStateChange(), [songId])
  useEffect(() => handlers.current.OnPlayStateChange(), [player.playState])

  // --- built-in elements ---------------------------------------------------------------------

  const playing = player.playState === "playing"
  const position = player.mediaOpen && player.playState !== "stopped" && player.playState !== "ready"
  // The yellow-hover "x" on a raised flipper puts it back down.
  const closeText = { value: "x", sizePt: 10, bold: true, color: "#000000", hoverColor: "#ffff00", tooltip: "Close" }

  return (
    <div style={{ position: "relative", width: 440, height: 336 }}>
      {/* base: Melvin's body (trial1.gif, zindex -1) and everything on his chest and feet */}
      <Layer x={135} z={1} img={I["trial1.gif"]} shaped visible={shown.base}>
        {/* look (zindex -2): the belly screen, under trial1.gif's magenta belly hole. The
            visualization hides on pause/stop and leaves the belly white. */}
        {/* The white also fills the 1-px body outline around the rect, so scaling the stage
            never opens a hairline seam between the belly and trial1.gif's hole edge. */}
        <Layer x={11} y={131} z={-1} w={150} h={118} style={{ background: "#ffffff", pointerEvents: "auto" }} />
        <Layer x={12} y={132} z={-1} w={148} h={116} style={{ overflow: "hidden" }}>
          {shown.viss && (
            <div
              title={`${vis.current.effect}: ${vis.current.preset}`}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={vis.next}
              style={{ position: "absolute", inset: 0, cursor: "pointer" }}
            >
              <Visualizer w={148} h={116} preset={vis.index} playing={playing} />
            </div>
          )}
        </Layer>

        <ImageButton
          x={110}
          y={110}
          img={I["pl.gif"]}
          hover={I["pld.gif"]}
          down={I["plh.gif"]}
          tooltip="Playlist"
          onClick={Move}
          onHover={plstmove}
          onLeave={reset}
        />
        {/* Tooltip "next visualization", but it calls viss.previous(); the belly itself is next. */}
        <ImageButton
          x={72}
          y={107}
          img={I["sk.gif"]}
          hover={I["skh.gif"]}
          down={I["skd.gif"]}
          tooltip="next visualization"
          onClick={vis.previous}
          onHover={skmove}
          onLeave={reset}
        />
        <ImageButton
          x={45}
          y={110}
          img={I["eq.gif"]}
          hover={I["eqh.gif"]}
          down={I["eqd.gif"]}
          tooltip="Equalizer"
          onClick={Move2}
          onHover={eqmove}
          onLeave={reset}
        />
        <ImageButton
          x={56}
          y={296}
          img={I["ar.gif"]}
          hover={I["arh.gif"]}
          down={I["ard.gif"]}
          tooltip="minimelvin"
          onClick={shrink}
          onHover={minimove}
          onLeave={reset}
        />
        <ImageButton
          x={108}
          y={295}
          img={I["up1.gif"]}
          hover={I["up1h.gif"]}
          down={I["up1d.gif"]}
          tooltip="Return to Full mode"
          onClick={windowManager.openSkinChooser}
          onHover={freak}
          onLeave={reset}
        />
        <SkinText
          x={30}
          y={288}
          w={8}
          value="_"
          sizePt={14}
          bold
          color="#000000"
          hoverColor="#FF1501"
          tooltip="minimize"
          onClick={windowManager.minimize}
          onHover={freak}
          onLeave={reset}
        />
        <SkinText
          x={141}
          y={297}
          value="x"
          sizePt={10}
          bold
          color="#000000"
          hoverColor="#FF1501"
          tooltip="Close"
          onClick={windowManager.close}
          onHover={freak}
          onLeave={reset}
        />

        {/* Elapsed time on the bow-tie knot (currentPositionString), status above the feet,
            the song title on the lower belly. */}
        <WrapText x={72} y={80} w={60} value={position ? formatTime(player.position) : ""} sizePt={8} bold />
        <WrapText x={72} y={282} w={40} value={player.status} sizePt={7} />
        <WrapText x={34} y={247} w={108} h={32} value={player.current?.song.title ?? ""} sizePt={7} align="center" />
        {/* The song title shows and hides the album window (WrapText takes no clicks itself). */}
        <div
          role="button"
          tabIndex={0}
          className="wmp-focus"
          title={album ? "Hide Album Info" : "Show Album Info"}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onToggleAlbum}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              onToggleAlbum()
            }
          }}
          style={{ position: "absolute", left: 34, top: 247, width: 108, height: 32, cursor: "pointer", pointerEvents: "auto" }}
        />

        {/* The bow tie's neck straps: volume (left) and seek (right). Their yellow foreground
            fills the red strap from the left as the value grows; the 1-px thumbs are magenta. */}
        <WmpSlider
          {...SLIDER}
          x={33}
          y={76}
          w={20}
          h={20}
          foreground={I["track.gif"]}
          thumb={I["bar.gif"]}
          clip={I["track.gif"].region}
          min={0}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          tooltip="Volume"
        />
        <WmpSlider
          {...SLIDER}
          x={121}
          y={73}
          w={20}
          h={22}
          foreground={I["track2.gif"]}
          thumb={I["bar.gif"]}
          clip={I["track2.gif"].region}
          min={0}
          max={player.duration}
          value={player.position}
          onCommit={player.seek}
          enabled={player.mediaOpen && player.duration > 0}
          tooltip="seek"
        />
      </Layer>

      {/* rightllo: right flipper down, with stop and next */}
      <Layer x={272} y={66} z={3} img={I["rightlo.gif"]} shaped visible={shown.rightllo}>
        <StopButton x={61} y={95} onHover={stmove} onLeave={reset} />
        <SkipButton dir="next" x={38} y={68} onHover={stmove} onLeave={reset} />
      </Layer>

      {/* righthi: right flipper raised, holding the playlist board */}
      <Layer x={273} y={78} z={3} img={I["righthi.gif"]} shaped visible={shown.righthi}>
        <SkinText x={144} y={20} {...closeText} onClick={Move} onHover={rhimove} onLeave={reset} />
        <StopButton x={98} y={15} onHover={rhimove} onLeave={reset} />
        <SkipButton dir="next" x={68} y={15} onHover={nxhimove} onLeave={reset} />
        <Board x={36} y={36} w={124} h={138} color="#000000" visible={shown.pltr}>
          <PlaylistBoard onClick={plhimove} onLeave={reset} />
        </Board>
      </Layer>

      {/* leftlo: left flipper down, with play/pause and previous */}
      <Layer x={65} y={66} z={3} img={I["leftlo.gif"]} shaped visible={shown.leftlo}>
        <PlayPause x={30} y={95} onHover={plmove} onLeave={reset} />
        <SkipButton dir="prev" x={48} y={69} onHover={plmove} onLeave={reset} />
      </Layer>

      {/* lefthi: left flipper raised, holding the equalizer board. Neither flipper subview has
          a size of its own, so the boards hanging below the 64-px-tall flipper aren't clipped. */}
      <Layer x={0} y={78} z={3} img={I["lefthi.gif"]} shaped visible={shown.lefthi}>
        <SkinText x={18} y={21} {...closeText} onClick={Move2} onHover={lhimove} onLeave={reset} />
        <PlayPause x={90} y={15} onHover={lhimoves} onLeave={reset} />
        <SkipButton dir="prev" x={60} y={15} onHover={lhimove} onLeave={reset} />
        {/* eqtr (zindex -2) is the black frame behind the flipper; eqtrs (zindex 4) the face */}
        <Board x={10} y={36} z={-1} w={124} h={138} color="#000000" visible={shown.eqtr} />
        <Board x={12} y={38} z={4} w={120} h={134} color="#4848a8" visible={shown.eqtrs}>
          <EqBoard onHover={resmove} onLeave={reset} />
        </Board>
      </Layer>

      <Eye
        side="right"
        freaked={shown.freaked}
        pupil={moves.reye}
        blink={moves.eyelid}
        sleep={moves.eyeclose1}
        visible={shown.eyes}
      />
      <Eye
        side="left"
        freaked={shown.freaked}
        pupil={moves.leye}
        blink={moves.eyelid2}
        sleep={moves.eyeclose2}
        visible={shown.eyes}
      />

      {/* little: Mini Melvin ("minimelvin"), transport on his belly */}
      <Layer x={163} z={2} img={I["little3.gif"]} shaped visible={shown.little}>
        {shown.miniEyes && (
          <>
            <MiniEye x={46} pupil={moves.lleye} />
            <MiniEye x={65} pupil={moves.rleye} />
          </>
        )}
        <SkinText
          x={10}
          y={48}
          w={7}
          value="_"
          sizePt={13}
          bold
          color="#000000"
          hoverColor="#ffff00"
          tooltip="Minimize"
          onClick={windowManager.minimize}
          onHover={lmini}
          onLeave={resetl}
        />
        <SkinText
          x={102}
          y={58}
          value="x"
          sizePt={8}
          bold
          color="#000000"
          hoverColor="#ffff00"
          tooltip="Close"
          onClick={windowManager.close}
          onHover={lclose}
          onLeave={resetl}
        />
        <StopButton mini x={62} y={47} onHover={downr} onLeave={resetl} />
        <SkipButton mini dir="next" x={62} y={72} onHover={downr} onLeave={resetl} />
        <SkipButton mini dir="prev" x={40} y={72} onHover={downl} onLeave={resetl} />
        <PlayPause mini x={40} y={47} onHover={downl} onLeave={resetl} />
        <ImageButton
          x={52}
          y={90}
          img={I["artl.gif"]}
          hover={I["artlh.gif"]}
          down={I["art.gif"]}
          tooltip="melvin"
          onClick={shrink}
          onHover={crossem}
          onLeave={resetl}
        />
      </Layer>
    </div>
  )
}
