"use client"

// DaftPlayer's one view (daftskin.wms <view title="DaftPlayer">, 346x346): a Daft Punk helmet
// whose visor is an LED matrix (a Bars visualization seen through mask.bmp's grid of holes),
// with five coloured buttons along the chin.
//
// The view's scriptFile, simple.js, isn't in the archive: OnOpenStateChange() (onLoad and
// OpenState_onchange) and DrawTimeNormalView() (the seek slider's value_onchange) don't exist,
// so every call threw and WMP swallowed it. Nothing else depends on them.

import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, WmpSlider } from "@/components/wmp/sliders"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { LedBars } from "./extras"

const I = assets.images
const ORANGE = "#FF5901"

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (not in the original): open, and the track name's toggle. */
  album: { open: boolean; toggle: () => void }
}

export function MainView({ windowManager, album }: MainViewProps) {
  const player = usePlayer()
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const canSkip = !!player.playlist

  return (
    <div style={{ position: "relative", width: 346, height: 346 }}>
      <Layer img={I["background.bmp"]} shaped />

      {/* The five chin buttons, lit by hover.bmp only (no image or downImage). The STOPELEMENT
          (#FF0000) and PAUSEELEMENT (#FFFF00) have no pixels in map.bmp, so there is no Stop at
          all, and Pause is the separate button below. */}
      <ButtonGroup
        hover={I["hover.bmp"]}
        map={assets.maps["map.bmp"]}
        elements={[
          { color: "0000ff", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "ff22ff", tooltip: "Close", onClick: windowManager.close },
          { color: "00ff00", tooltip: "Play", onClick: player.play, enabled: !playing },
          { color: "ff0000", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
          { color: "ffff00", tooltip: "Pause", onClick: player.pause, enabled: playing },
          { color: "00ffff", tooltip: "Next", onClick: player.next, enabled: canSkip },
          { color: "ff00ff", tooltip: "Previous", onClick: player.previous, enabled: canSkip },
        ]}
      />
      {/* PAUSEBUTTON, visible="wmpenabled:player.controls.pause": a blue pause dot over the blue
          play dot while something plays. No hover art. */}
      <ImageButton x={165} y={313} z={5} img={I["pause.bmp"]} visible={playing} tooltip="Pause" onClick={player.pause} />

      {/* The volume customSlider (13-frame orange LED meter) and the two texts have no zIndex, so
          they sit under the mask (zIndex 4) and show through its big hole under the visor. */}
      <CustomSlider
        x={135}
        y={192}
        img={I["dial.bmp"]}
        pos={assets.positions["dialmap.bmp"]}
        max={100}
        value={player.volume}
        onChange={player.setVolume}
        tooltip="Volume"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") player.setVolume(player.volume + 5)
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") player.setVolume(player.volume - 5)
        }}
      />
      <SkinText
        x={155}
        y={210}
        w={100}
        value={stopAvailable ? formatTime(player.position) : ""}
        font="Verdana"
        sizePt={7}
        color={ORANGE}
      />
      {/* scrollingDelay="20" is below WMP's 30 ms minimum, so it fell back to the default 85 ms:
          a slow one-pixel crawl. */}
      <SkinText
        x={145}
        y={222}
        w={60}
        value={player.current?.song.title ?? ""}
        font="Verdana"
        sizePt={8}
        color={ORANGE}
        scrolling
        scrollDelay={85}
        scrollAmount={1}
        tooltip={album.open ? "Hide Album Info" : "Show Album Info"}
        onClick={album.toggle}
      />

      {/* Subview "bars" (zIndex 3, no background): the effects at 128,25, 90x150, with the
          <bars> settings. How WMP laid its bars out is unknown; here they line up with the mask's
          LED columns (x 9 + 4n in the effects box), so each column lights whole cells, and the
          peaks are 4 px tall so they always land on a row of cells. */}
      <Layer x={128} y={25} z={3} w={90} h={150}>
        <LedBars w={90} h={150} playing={playing} levelColor={ORANGE} peakColor="#F0D70D" levelWidth={3} offset={9} peakHeight={4} />
      </Layer>
      {/* The second subview also called "bars" (zIndex 4): mask.bmp, keyed #FF2828, a 19x16 grid
          of LED cells over the bars and a big hole for the controls. */}
      <Layer x={130} y={24} z={4} img={I["mask.bmp"]} shaped />

      {/* The seek slider (zIndex 5) sits above the mask. A WMP <slider> without thumbDownImage:
          positions rounded from the left edge, centred by the thumb's size, the track drawn
          once; disabled, it still shows its tooltip. */}
      <WmpSlider
      snap="start"
      thumbSize="base"
      tiled={false}
      disabledPointer="bubble"
        x={135}
        y={179}
        z={5}
        background={I["seek_slider.bmp"]}
        thumb={I["seek_thumb.bmp"]}
        borderSize={2}
        min={0}
        max={player.duration}
        value={player.position}
        onCommit={player.seek}
        step={10}
        enabled={player.mediaOpen && player.duration > 0}
        tabStop={player.duration > 0}
        tooltip="Seek"
      />
    </div>
  )
}
