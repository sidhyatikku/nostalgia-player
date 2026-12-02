"use client"

// Ocean's three drawers (ocean.wms vPlist, vEq, vVideo). Their bottom halves are the aquarium
// "ears" that peek out from behind the porthole; opened, they slide out to the left (playlist),
// right (equalizer) and down (visualization) in 500 ms.

import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { Layer } from "@/components/wmp/layer"
import type { MovePos } from "@/components/wmp/motion"
import { MiniPlaylist } from "@/components/wmp/playlist"
import { WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import { assets } from "./assets.gen"
import { STEEL_SLIDER } from "./extras"

const I = assets.images
const M = assets.maps
const GREEN = "#00FF00"
/** The playlist's playing track and selected row. */
const PL_PLAYING = "#FFFFFF"
const PL_SELECTED = "rgba(0,255,0,0.22)"

/** Which label/value pair of the stats bar is visible (txtTime, txtBandWidth or txtRate). */
export type Stats = "time" | "bandwidth" | "rate"

type PlaylistDrawerProps = {
  pos: MovePos
  /** pl.visible: only once the drawer has finished opening. */
  list: boolean
  shuffleTip: string
  onShuffle: () => void
  onRotate: (direction: "up" | "down") => void
  stats: Stats
  /** metadataBandWidth2.value, refreshed by OnTimerTick(). */
  bandwidth: string
  /** player.network.bufferingProgress. */
  bufferingProgress: number
}

/** vPlist (zIndex -2): Shuffle / Eject, the seek track, the playlist and the stats bar. */
export function PlaylistDrawer({ pos, list, shuffleTip, onShuffle, onRotate, stats, bandwidth, bufferingProgress }: PlaylistDrawerProps) {
  const player = usePlayer()
  const stopAvailable = player.playState === "playing" || player.playState === "paused" || player.playState === "buffering"
  const position = stopAvailable ? formatTime(player.position) : ""
  return (
    <Layer x={pos.x} y={pos.y} z={1} moveMs={pos.ms} img={I["background_pl.bmp"]} shaped>
      {/* btngrpShuffleEject: z-index="-1" isn't a WMP attribute, so it draws above the drawer. */}
      <ButtonGroup
        x={61}
        y={12}
        img={I["shuffleeject_up.bmp"]}
        down={I["shuffleeject_down.bmp"]}
        map={M["shuffleeject_map.bmp"]}
        elements={[
          { color: "00ff00", tooltip: shuffleTip, onClick: onShuffle },
          // player.cdromcollection.item(0).eject(): there is no CD drive here, and WMP swallowed
          // the error when there wasn't one either.
          { color: "00cc00", tooltip: "Eject", onClick: () => {} },
        ]}
      />
      <ButtonGroup
        x={245}
        y={131}
        img={I["trackselect_up.bmp"]}
        down={I["trackselect_down.bmp"]}
        map={M["trackselect_map.bmp"]}
        elements={[
          { color: "32ff32", tooltip: "up", onClick: () => onRotate("up") },
          { color: "32cc32", tooltip: "down", onClick: () => onRotate("down") },
        ]}
      />
      {/* The seek slider borrows the balance art (the progress_* set it was drawn for is unused). */}
      <WmpSlider
        {...STEEL_SLIDER}
        x={127}
        y={8}
        z={5}
        background={I["bal_background.bmp"]}
        thumb={I["bal_thumb_up.bmp"]}
        thumbDown={I["bal_thumb_down.bmp"]}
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

      {/* PLAYLIST was a windowed control drawn over everything, hence the script only shows it
          once the drawer is out. */}
      {list && (
        <div style={{ position: "absolute", left: 70, top: 46, zIndex: 6 }}>
          {/* <playlist columnsVisible="false" columns="name=Name;Duration=Time;">: album
              drop-down and bare Name / Time rows. The row overrides keep the old compact list's
              look: no minimum heights, white for the playing track, a green tint (not the
              playing colour) for the selected one. */}
          <MiniPlaylist
            w={190}
            h={82}
            duration="always"
            look={{ background: "#666666", color: GREEN, playingColor: PL_PLAYING, font: "Tahoma", sizePt: 7 }}
            selectStyle={{ margin: "1px 1px 2px", minHeight: undefined, minWidth: undefined }}
            rowStyle={({ playing, selected }) => ({
              minHeight: undefined,
              color: playing ? PL_PLAYING : undefined,
              background: selected ? PL_SELECTED : undefined,
            })}
          />
        </div>
      )}

      <WmpText x={74} y={140} w={60} value="Time" sizePt={8} color={GREEN} visible={stats === "time"} />
      <WmpText x={163} y={140} w={75} value={position} sizePt={8} color={GREEN} align="right" visible={stats === "time"} />
      <WmpText x={74} y={140} w={75} value="Bandwidth" sizePt={8} color={GREEN} visible={stats === "bandwidth"} />
      <WmpText x={163} y={140} w={75} value={bandwidth} sizePt={8} color={GREEN} align="right" visible={stats === "bandwidth"} />
      <WmpText x={74} y={140} w={105} value="Buffering Progress" sizePt={8} color={GREEN} visible={stats === "rate"} />
      <WmpText x={163} y={140} w={75} value={String(bufferingProgress)} sizePt={8} color={GREEN} align="right" visible={stats === "rate"} />
    </Layer>
  )
}

/** eqToolTips (js:91): Winamp's band frequencies, spelled as in the script. */
const EQ_TOOLTIPS = ["60 Hz", "170 Hz", "310 Hz", "600 Hz", "1 khz", "3kHz", "6kHz", "12 kHz", "14 kHz", "16 kHz"]
const EQ_LEFT = [17, 36, 56, 76, 95, 114, 134, 155, 176, 196]

type EqDrawerProps = {
  pos: MovePos
  /** toggleEqView() sets the band tooltips on open and clears them on close. */
  tooltips: boolean
  /** eq9's own value after a drag (its handler writes the non-existent eq.gainLevel19). */
  band9: { value: number; bound: number } | null
  setBand9: (v: { value: number; bound: number }) => void
}

/** vEq (zIndex -1): the Left/Right balance track and ten vertical band sliders. */
export function EqDrawer({ pos, tooltips, band9, setBand9 }: EqDrawerProps) {
  const eq = useEqualizer()
  const eqSlider = {
    ...STEEL_SLIDER,
    background: I["eqslide_background.bmp"],
    thumb: I["eqslide_thumb_up.bmp"],
    thumbDown: I["eqslide_thumb_down.bmp"],
    direction: "vertical",
    borderSize: 5,
    min: -20,
    max: 20,
    step: 1,
  } as const
  return (
    <Layer x={pos.x} y={pos.y} z={2} moveMs={pos.ms} img={I["background_eq.bmp"]} shaped>
      {EQ_LEFT.map((left, i) => {
        // value="wmpprop:eq.gainLevel9" still binds, so the dead slider shows its own value
        // until band 9 next changes (a preset, or another skin), then snaps to it.
        const own = i === 8 && band9 && band9.bound === eq.gains[8] ? band9.value : null
        return (
          <WmpSlider
            key={i}
            x={left}
            y={45}
            z={3}
            {...eqSlider}
            value={own ?? eq.gains[i]}
            onChange={(v) => (i === 8 ? setBand9({ value: v, bound: eq.gains[8] }) : eq.setGain(i, v))}
            tooltip={tooltips ? EQ_TOOLTIPS[i] : undefined}
          />
        )
      })}
      <WmpSlider
        {...STEEL_SLIDER}
        x={77}
        y={9}
        z={5}
        background={I["bal_background.bmp"]}
        thumb={I["bal_thumb_up.bmp"]}
        thumbDown={I["bal_thumb_down.bmp"]}
        borderSize={10}
        min={-100}
        max={100}
        value={eq.balance}
        onChange={eq.setBalance}
        step={10}
        tooltip="Balance"
      />
    </Layer>
  )
}

/** vVideo (zIndex -1): a black steel-rimmed screen under the control bar. */
export function VisDrawer({ pos, effects }: { pos: MovePos; effects: boolean }) {
  const player = usePlayer()
  const vis = useVisPreset()
  return (
    <Layer x={pos.x} y={pos.y} z={3} moveMs={pos.ms} img={I["background_vis.bmp"]} shaped>
      {/* visEffects: windowed, so it draws over the black screen despite zIndex -4. It has no
          click action and the skin has no preset buttons: it shows the app-wide preset. The
          <visualization> element (not a WMP element) and the video are left out. */}
      {effects && (
        <div style={{ position: "absolute", left: 10, top: 9, zIndex: 1 }}>
          <Visualizer w={177} h={119} preset={vis.index} playing={player.playState === "playing"} />
        </div>
      )}
      {/* id="metadataArtist", but it shows the media name. */}
      <WmpText x={21} y={133} z={2} w={90} value={player.current?.song.title ?? ""} sizePt={7} color={GREEN} align="center" />
    </Layer>
  )
}
