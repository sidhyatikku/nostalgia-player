"use client"

// Headspace's ears (headspace.wms sEqEar / sPlEar): speaker ears that slide out from behind the
// head, pulling a dark-green drawer with them: the equalizer on the left, the playlist on the
// right. Both ear subviews have an explicit size, so they clip what they hold.

import { usePlayer } from "@/contexts/player-context"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import type { MovePos } from "@/components/wmp/motion"
import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinText } from "@/components/wmp/skin-text"
import { Slider } from "@/components/wmp/sliders"
import { assets } from "./assets.gen"

const I = assets.images
const GREEN = "#285F03"

type EarProps = {
  pos: MovePos
  /** The handle shows the "open" arrows (pointing out) or the "close" ones (pointing in). */
  handle: "open" | "close"
  tooltip: string
  /** The drawer's contents (sEqView / pl) and its little X, shown only while open. */
  contents: boolean
  closeButton: boolean
  onToggle: () => void
}

/** The drawer's inner bevel: drawer_bkgrnd_left / top / bottom / right on the green face. */
function Bevel({ w }: { w: number }) {
  return (
    <>
      <Layer img={I["drawer_bkgrnd_left.bmp"]} />
      <Layer x={10} img={I["drawer_bkgrnd_top.bmp"]} />
      <Layer x={10} y={137} img={I["drawer_bkgrnd_bottom.bmp"]} />
      <Layer x={w - 5} img={I["drawer_bkgrnd_right.bmp"]} />
    </>
  )
}

/** sEqEar (269x170): left ear at 0,0, drawer frame, and sEqView (171x140) with the EQ. */
export function EqEar({ pos, handle, tooltip, contents, closeButton, onToggle }: EarProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const h = handle === "open" ? "l_drwr_open" : "l_drwr_close"
  return (
    <Layer x={pos.x} y={pos.y} z={1} w={269} h={170} moveMs={pos.ms} style={{ overflow: "hidden" }}>
      <Layer img={I["left_ear.bmp"]} shaped>
        <ImageButton
          x={8}
          y={66}
          z={1}
          img={I[`${h}_01_default.bmp`]}
          hover={I[`${h}_02_rollover.bmp`]}
          down={I[`${h}_03_down.bmp`]}
          tooltip={tooltip}
          onClick={onToggle}
        />
        <ImageButton
          x={72}
          y={7}
          z={1}
          img={I["left_x_01_default.bmp"]}
          hover={I["left_x_02_rollover.bmp"]}
          disabledImg={I["left_x_04_disabled.bmp"]}
          visible={closeButton}
          tooltip="Close graphic equalizer controls"
          onClick={onToggle}
        />
      </Layer>
      <Layer x={84} img={I["left_drawer_top.bmp"]} />
      <Layer x={84} y={150} img={I["left_drawer_bottom.bmp"]} />
      <Layer x={251} img={I["left_drawer_right.bmp"]} shaped />

      {/* sEqView (zIndex -1): positions come from the .wms jscript: expressions, e.g.
          volume.left = balance.left + balance.width + 10, eqN.left = eq(N-1).left + 15. */}
      <Layer x={84} y={10} z={-1} w={171} h={140} visible={contents} style={{ background: GREEN, pointerEvents: "auto" }}>
        <Bevel w={171} />
        <Slider
          x={8}
          y={11}
          z={1}
          w={71}
          h={11}
          track={I["horizontal_slider.bmp"]}
          thumb={I["horizontal_thumb.bmp"]}
          borderSize={7}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          tooltip="Balance"
        />
        {/* fontType="Verdana" isn't a TEXT attribute, so this label is in the default face too. */}
        <SkinText x={25} y={22} z={1} value="Balance" sizePt={7} color="#77CE07" />
        {/* value_onchange="player.settings.volume=value;player.settings.mute='false';". COM
            turned the string 'false' into false, so moving the volume un-mutes; a JS port that
            assigns the truthy string would mute the player instead. */}
        <Slider
          x={89}
          y={11}
          z={1}
          w={71}
          h={11}
          track={I["horizontal_slider.bmp"]}
          thumb={I["horizontal_thumb.bmp"]}
          borderSize={7}
          min={0}
          max={100}
          value={player.volume}
          onChange={(v) => {
            player.setVolume(v)
            player.setMute(false)
          }}
          tooltip="Volume"
        />
        <SkinText x={108} y={22} z={1} value="Volume" sizePt={7} color="#77CE07" />
        {eq.gains.map((g, i) => (
          <Slider
            key={i}
            x={11 + i * 15}
            y={44}
            w={11}
            h={76}
            direction="vertical"
            track={I["vertical_slider.bmp"]}
            thumb={I["vertical_thumb.bmp"]}
            borderSize={7}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip="Graphic equalizer control"
          />
        ))}
        <ResetText onClick={eq.reset} />
      </Layer>
    </Layer>
  )
}

/** The underlined "reset" (jscript: eq10.left - 6, eq1.top + 83), cursor="hand". */
function ResetText({ onClick }: { onClick: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      title="Reset graphic equalizer controls"
      className="wmp-focus"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onClick()
      }}
      style={{
        position: "absolute",
        left: 140,
        top: 127,
        zIndex: 1,
        color: "#DDDDDD",
        fontFamily: "Tahoma, Verdana, sans-serif",
        fontSize: (7 * 96) / 72,
        lineHeight: 1.15,
        textDecoration: "underline",
        cursor: "pointer",
        pointerEvents: "auto",
      }}
    >
      reset
    </div>
  )
}

/**
 * sPlEar (272x170): drawer frame, the right ear at 185,0, and the playlist (172x140). The list
 * only appears once the drawer has finished opening, and goes before it starts closing: in WMP
 * it was a real child window that would otherwise have slid over the head.
 */
export function PlEar({ pos, handle, tooltip, contents, closeButton, onToggle }: EarProps) {
  const h = handle === "open" ? "r_drwr_open" : "r_drwr_close"
  return (
    <Layer x={pos.x} y={pos.y} z={1} w={272} h={170} moveMs={pos.ms} style={{ overflow: "hidden" }}>
      <Layer img={I["right_drawer_left.bmp"]} shaped />
      <Layer x={13} img={I["right_drawer_top.bmp"]} />
      <Layer x={13} y={150} img={I["right_drawer_bottom.bmp"]} />
      <Layer x={185} img={I["right_ear.bmp"]} shaped>
        <ImageButton
          x={61}
          y={65}
          z={1}
          img={I[`${h}_01_default.bmp`]}
          hover={I[`${h}_02_rollover.bmp`]}
          down={I[`${h}_03_down.bmp`]}
          tooltip={tooltip}
          onClick={onToggle}
        />
        <ImageButton
          x={4}
          y={7}
          z={1}
          img={I["right_x_01_default.bmp"]}
          hover={I["right_x_02_rollover.bmp"]}
          disabledImg={I["right_x_04_disabled.bmp"]}
          visible={closeButton}
          tooltip="Close playlist"
          onClick={onToggle}
        />
      </Layer>
      <Layer x={13} y={10} z={-1} w={172} h={140} style={{ background: GREEN, pointerEvents: "auto" }}>
        <Bevel w={172} />
        {contents && (
          <div style={{ position: "absolute", left: 0, top: 0 }}>
            <PlaylistControl
              w={172}
              h={140}
              columns={["title", "length"]}
              look={{
                background: GREEN,
                color: "#ffffff",
                playingColor: "#285F03",
                playingBackground: "#A4EB0C",
                selectedBackground: "rgba(164,235,12,0.25)",
                border: "#77CE07",
                font: "Tahoma",
                sizePt: 7,
              }}
            />
          </div>
        )}
      </Layer>
    </Layer>
  )
}
