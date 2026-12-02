"use client"

// The Unit main window (unit.wms <view id="unit1">, 530x347).
//
// Layering: the transport pad, the volume arc and the oval screen sit at negative zIndex behind
// mainbody.png and show through its magenta holes; the time strip (timeback, z 10) draws over the
// body. The screen's children are clipped to screenbodymain.png's shape, as WMP masked windowless
// visualizations by the art behind them (the big one is a 231x124 rectangle that would otherwise
// poke out past the window's outline at the screen's right end).

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { I } from "./art"
import { assets } from "./assets.gen"

const P = assets.positions
const TEXT = "#95c8fb"

/** Who's visible on the screen, and the two tooltips the script rewrites. */
type Screen = {
  gears: boolean
  visback: boolean
  visBig: boolean
  metadata: boolean
  timeback: boolean
  progressbarBack: boolean
  emoneebanner: boolean
  eqlayer: boolean
  visnext: boolean
  visprev: boolean
  randomb: boolean
  repeatb: boolean
  eqnext: boolean
  eqprev: boolean
  /** infobutton.upToolTip: the .wms gives it none. */
  infoTip?: string
  /** eqbutton.upToolTip: none until showeq() first runs. */
  eqTip?: string
}

// The .wms visible= attributes.
const INITIAL: Screen = {
  gears: false,
  visback: false,
  visBig: false,
  metadata: true,
  timeback: true,
  progressbarBack: true,
  emoneebanner: true,
  eqlayer: false,
  visnext: true,
  visprev: true,
  randomb: true,
  repeatb: true,
  eqnext: false,
  eqprev: false,
}

type Machine = { starStatus: number; showeqisOpen: boolean; s: Screen }

// ---- unit.js, statement for statement -------------------------------------------------------

/** onPlayStateChange() (js:12-19), for audio: vidIsPlaying is false, so noshowVideo() runs. */
function onPlayStateChange(m: Machine, stopAvailable: boolean) {
  noshowVideo(m)
  if (!stopAvailable) noshowGears(m)
}

/** noshowVideo() (js:26-31). */
function noshowVideo(m: Machine) {
  gearStatusOn(m)
  m.starStatus = 3
}

/** noshowGears() (js:33-35). */
function noshowGears(m: Machine) {
  gearStatusOff(m)
}

/** showeq() (js:117-145): the III button. */
function showeq(m: Machine) {
  const s = m.s
  if (m.showeqisOpen) {
    returnLittleButtons(m)
    s.eqlayer = false
    m.showeqisOpen = false
    s.emoneebanner = true
    s.progressbarBack = true
    m.starStatus = 0
    s.eqTip = "Show Equalizer Settings"
  } else {
    s.eqlayer = true
    s.emoneebanner = false
    m.showeqisOpen = true
    s.visnext = false
    s.visprev = false
    s.eqnext = true
    s.eqprev = true
    s.progressbarBack = false
    s.metadata = true
    s.timeback = true
    s.gears = false
    s.visback = false
    s.visBig = false
    // Hidden behaviour: the next starfish click lands on case 4 and closes the EQ.
    m.starStatus = 3
    s.eqTip = "Hide Equalizer Settings"
  }
}

/** shutOffLittleButtons() (js:147-152): hidden while the gears or the big vis play. */
function shutOffLittleButtons(m: Machine) {
  m.s.visnext = false
  m.s.visprev = false
  m.s.randomb = false
  m.s.repeatb = false
}

/** returnLittleButtons() (js:154-161). */
function returnLittleButtons(m: Machine) {
  m.s.visnext = true
  m.s.visprev = true
  m.s.randomb = true
  m.s.repeatb = true
  m.s.eqnext = false
  m.s.eqprev = false
}

/** toggleStarfish() (js:163-199): the ✲ button cycles info → small vis → big vis → gears. */
function toggleStarfish(m: Machine) {
  const s = m.s
  m.starStatus++
  switch (m.starStatus) {
    case 1:
      s.gears = false
      s.visback = true
      s.visBig = false
      s.metadata = true
      s.timeback = true
      s.progressbarBack = true
      s.emoneebanner = false
      returnLittleButtons(m)
      s.eqlayer = false
      m.showeqisOpen = false
      s.infoTip = "Show Big Vis Effects"
      break
    case 2:
      s.gears = false
      s.visback = false
      s.visBig = true
      s.metadata = false
      s.timeback = false
      s.progressbarBack = false
      s.emoneebanner = false
      s.eqlayer = false
      m.showeqisOpen = false
      shutOffLittleButtons(m)
      s.infoTip = "Show Gears Vis Effect"
      break
    case 3:
      gearStatusOn(m)
      break
    case 4:
      gearStatusOff(m)
      break
  }
}

/** gearStatusOff() (js:201-214): the "info" screen with the E-monee banner. */
function gearStatusOff(m: Machine) {
  const s = m.s
  s.gears = false
  s.visback = false
  s.visBig = false
  s.metadata = true
  s.timeback = true
  s.progressbarBack = true
  s.eqlayer = false
  m.showeqisOpen = false
  s.emoneebanner = true
  returnLittleButtons(m)
  s.infoTip = "Select Visual Effects"
  m.starStatus = 0
}

/** gearStatusOn() (js:216-227): the looping gears animation. starStatus is left alone. */
function gearStatusOn(m: Machine) {
  const s = m.s
  s.gears = true
  s.visback = false
  s.visBig = false
  s.metadata = false
  s.timeback = false
  s.progressbarBack = false
  s.emoneebanner = false
  s.eqlayer = false
  m.showeqisOpen = false
  shutOffLittleButtons(m)
  s.infoTip = "Shut off Gears Vis Effect"
}

// ---------------------------------------------------------------------------------------------

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  openPlaylist: () => void
  openInfo: () => void
  /** The album window (not in the original): the scrolling title toggles it. */
  album: boolean
  toggleAlbum: () => void
}

export function MainView({ windowManager, openPlaylist, openInfo, album, toggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()
  const machine = useRef<Machine>({ starStatus: 0, showeqisOpen: false, s: { ...INITIAL } })
  const [screen, setScreen] = useState<Screen>(INITIAL)

  const run = (fn: (m: Machine) => void) => {
    fn(machine.current)
    setScreen({ ...machine.current.s })
  }

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"

  // <view onLoad="onPlayStateChange();"> plus PlayState_onchange / OpenState_onchange: every
  // play-state change throws the screen back to the gears (or, when stopped, the info screen).
  // Deferred a tick so the update happens outside the effect body.
  useEffect(() => {
    const id = window.setTimeout(() => {
      onPlayStateChange(machine.current, stopAvailable)
      setScreen({ ...machine.current.s })
    }, 0)
    return () => window.clearTimeout(id)
  }, [player.playState, stopAvailable])

  // Restored cut feature: the small vis's onClick="gotobig()" and the big vis's
  // onClick="gotogears()" name functions unit.js never defines (in WMP the click raised a script
  // error). Each is visible only at the matching starStatus (1 / 2), so the evident intent, the
  // next starfish step, is exactly what the ✲ button does there.
  const gotobig = () => run(toggleStarfish)
  const gotogears = () => run(toggleStarfish)

  const s = screen
  const time = stopAvailable ? formatTime(player.position) : "" // currentPositionString
  const title = player.current?.song.title ?? "" // currentMedia.name

  return (
    <div style={{ position: "relative", width: 530, height: 347 }}>
      {/* screenMain (z -7) and anim / gears (z -6), clipped to the screen art */}
      <Layer x={266} y={95} z={1} w={246} h={136} style={{ clipPath: `path('${I["screenbodymain.png"].region}')` }}>
        <Layer img={I["screenbodymain.png"]} />
        {/* The intro: "E-ntertainment!" zooms in once and stays, behind everything else. */}
        <Layer x={8} y={6} img={I["eanim2.gif"]} passThrough />
        {/* The gears loop opens on the intro's last frame, so it restarts each time it's shown. */}
        {s.gears && <Layer x={8} y={6} img={I["eanim4.gif"]} />}

        <Layer x={51} y={34} img={I["visback.png"]} visible={s.visback}>
          <div
            onClick={gotobig}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ position: "absolute", left: 1, top: 1, pointerEvents: "auto" }}
          >
            {s.visback && <Visualizer w={142} h={75} preset={vis.index} playing={playing} />}
          </div>
        </Layer>
        {s.visBig && (
          <div
            onClick={gotogears}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ position: "absolute", left: 8, top: 6, zIndex: 2, pointerEvents: "auto" }}
          >
            <Visualizer w={231} h={124} preset={vis.index} playing={playing} />
          </div>
        )}

        <Layer x={39} y={49} img={I["emonee.png"]} visible={s.emoneebanner} />

        <Layer x={65} y={26} img={I["eq_main.png"]} visible={s.eqlayer}>
          <SkinText x={30} y={2} w={50} value={eq.presetTitle} sizePt={8} bold color={TEXT} align="center" passThrough />
          {eq.gains.map((g, i) => (
            <WmpSlider
              key={i}
              thumbSize="base"
              slide={false}
              x={5 + i * 11}
              y={21}
              w={8}
              h={59}
              direction="vertical"
              foreground={I["eqslider_hover.png"]}
              thumb={I["thumb.png"]}
              thumbDown={I["thumb2.png"]}
              borderSize={4}
              min={-14}
              max={14}
              value={g}
              onChange={(v) => eq.setGain(i, v)}
              tooltip="Equaliser Adjustment"
            />
          ))}
        </Layer>

        <SkinText
          x={56}
          y={116}
          w={135}
          h={17}
          value={title}
          font="Verdana"
          sizePt={7}
          bold
          color={TEXT}
          align="center"
          scrolling
          scrollDelay={85}
          scrollAmount={1}
          visible={s.metadata}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          onClick={toggleAlbum}
        />

        <Layer x={47} y={25} img={I["progressbar_back.png"]} visible={s.progressbarBack}>
          <WmpSlider
            thumbSize="base"
            slide={false}
            x={10}
            y={1}
            w={130}
            h={8}
            thumb={I["progress1.png"]}
            thumbHover={I["progress2.png"]}
            borderSize={10}
            min={0}
            max={player.duration}
            value={player.position}
            onCommit={(v) => player.seek(v)}
            enabled={player.duration > 0}
            step={10}
            tooltip="Seek"
          />
        </Layer>

        <ImageButton
          x={212}
          y={38}
          img={I["vis_next_i.gif"]}
          hover={I["vis_next_h.gif"]}
          down={I["vis_next_d.gif"]}
          visible={s.visnext}
          tooltip="next visualization"
          onClick={vis.next}
        />
        <ImageButton
          x={212}
          y={74}
          img={I["vis_prev_i.gif"]}
          hover={I["vis_prev_h.gif"]}
          down={I["vis_prev_d.gif"]}
          visible={s.visprev}
          tooltip="previous visualization"
          onClick={vis.previous}
        />
        <ImageButton
          x={21}
          y={85}
          img={I["random_off.gif"]}
          hover={I["random_on.gif"]}
          down={I["random_on.gif"]}
          isDown={player.shuffle}
          visible={s.randomb}
          tooltip="Enable Shuffle"
          downTooltip="Disable Shuffle"
          onClick={() => player.setShuffle(!player.shuffle)}
        />
        <ImageButton
          x={19}
          y={38}
          img={I["repeat_off.gif"]}
          hover={I["repeat_on.gif"]}
          down={I["repeat_on.gif"]}
          isDown={player.repeat}
          visible={s.repeatb}
          tooltip="Enable Repeat"
          downTooltip="Disable Repeat"
          onClick={() => player.setRepeat(!player.repeat)}
        />
        <ImageButton
          x={212}
          y={38}
          img={I["vis_next_i.gif"]}
          hover={I["vis_next_h.gif"]}
          down={I["vis_next_d.gif"]}
          visible={s.eqnext}
          tooltip="Next EQ Preset"
          onClick={eq.nextPreset}
        />
        <ImageButton
          x={212}
          y={74}
          img={I["vis_prev_i.gif"]}
          hover={I["vis_prev_h.gif"]}
          down={I["vis_prev_d.gif"]}
          visible={s.eqprev}
          tooltip="Previous EQ Preset"
          onClick={eq.previousPreset}
        />
      </Layer>

      {/* Transport pad (z -5). Each wedge's normal image is a one-shot fade to dark; the same GIF is
          its down image, so a press replays the fade. */}
      <Layer x={28} y={52} z={2} img={I["buttonback.png"]}>
        <ImageButton
          x={23}
          y={77}
          img={I["stop_d.gif"]}
          hover={I["stop_h.gif"]}
          down={I["stop_d.gif"]}
          enabled={stopAvailable}
          tooltip="Stop"
          onClick={player.stop}
        />
        <ImageButton
          x={41}
          y={41}
          img={I["play_d.gif"]}
          hover={I["play_h.gif"]}
          down={I["play_d.gif"]}
          enabled={!playing}
          tooltip="Play"
          onClick={player.play}
        />
        <ImageButton
          x={41}
          y={41}
          img={I["pause_d.gif"]}
          hover={I["pause_h.gif"]}
          down={I["pause_d.gif"]}
          visible={playing}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ImageButton
          x={23}
          y={6}
          img={I["open_d.gif"]}
          hover={I["open_h.gif"]}
          down={I["open_d.gif"]}
          tooltip="Open Files"
          onClick={openPlaylist}
        />
        <ImageButton
          x={6}
          y={48}
          img={I["prev_d.gif"]}
          hover={I["prev_h.gif"]}
          down={I["prev_d.gif"]}
          enabled={!!player.playlist}
          tooltip="Previous"
          onClick={player.previous}
        />
        <ImageButton
          x={77}
          y={24}
          img={I["next_d.gif"]}
          hover={I["next_h.gif"]}
          down={I["next_d.gif"]}
          enabled={!!player.playlist}
          tooltip="Next"
          onClick={player.next}
        />
      </Layer>

      {/* Volume arc (z -3): 13 LED frames. value_onchange only sets the volume (no unmute). */}
      <Layer x={209} y={123} z={3} img={I["volback.png"]} shaped>
        <CustomSlider
          img={I["volstrip.png"]}
          pos={P["volmap.gif"]}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          tooltip="Volume"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume + 5)
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume - 5)
          }}
        />
      </Layer>

      {/* mainbody (z 1) and its buttons */}
      <Layer z={4} img={I["mainbody.png"]} shaped>
        <ImageButton
          x={101}
          y={15}
          img={I["min_n.gif"]}
          hover={I["min_h.gif"]}
          down={I["min_d.gif"]}
          tooltip="Minimize"
          onClick={windowManager.minimize}
        />
        <ImageButton
          x={128}
          y={25}
          img={I["fullmode_n.gif"]}
          hover={I["fullmode_h.gif"]}
          down={I["fullmode_d.gif"]}
          tooltip="Return to Full Mode"
          onClick={windowManager.openSkinChooser}
        />
        <ImageButton
          x={153}
          y={45}
          img={I["close_n.gif"]}
          hover={I["close_h.gif"]}
          down={I["close_d.gif"]}
          tooltip="Close"
          onClick={windowManager.close}
        />
        <ImageButton
          x={244}
          y={203}
          img={I["info_i.gif"]}
          hover={I["info_h.gif"]}
          down={I["info_d.gif"]}
          tooltip={s.infoTip}
          onClick={() => run(toggleStarfish)}
        />
        <ImageButton
          x={284}
          y={222}
          img={I["eq_i.gif"]}
          hover={I["eq_h.gif"]}
          down={I["eq_d.gif"]}
          tooltip={s.eqTip}
          onClick={() => run(showeq)}
        />
        <ImageButton
          x={323}
          y={233}
          img={I["pl_i.gif"]}
          hover={I["pl_h.gif"]}
          down={I["pl_d.gif"]}
          tooltip="Show Playlist"
          onClick={openPlaylist}
        />
        <ImageButton
          x={175}
          y={274}
          img={I["e_link_i.gif"]}
          hover={I["e_link_h.gif"]}
          down={I["e_link_d.gif"]}
          tooltip="E-moneeNtertainment Info"
          onClick={openInfo}
        />
      </Layer>

      {/* timeback (z 10): the time strip overlaps the screen's chrome rim. */}
      <Layer x={308} y={99} z={5} img={I["timeback.png"]} shaped visible={s.timeback}>
        <SkinText x={57} y={6} w={50} value={time} sizePt={7} bold color={TEXT} align="center" passThrough />
      </Layer>
    </div>
  )
}
