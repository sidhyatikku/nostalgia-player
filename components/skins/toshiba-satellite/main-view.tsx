"use client"

// Toshiba Satellite's one view (satellite.wms <VIEW title="Media Player">, 451x447): a photo of
// an open Satellite notebook. The LCD is the visualization (or the playlist), the palm rest's
// embossed icons are the transport, and two real-looking laptop buttons hide extra actions.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps
const TOSHIBA = "https://web.archive.org/web/2000/http://www.toshiba.com/worldwide/"

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** The album window (an addition) is open; clicking the title toggles it. */
  album: boolean
  onToggleAlbum: () => void
}

export function MainView({ windowManager, album, onToggleAlbum }: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  // plb: sticky, and `down="false; jscript:pl.visible='true';"` isn't a Boolean, so WMP rejected
  // it: the button starts up and the playlist hidden.
  const [plDown, setPlDown] = useState(false)

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const canSkip = !!player.playlist

  // UpdateMetadata() (on load and at every MediaOpen): getiteminfo("#author") is always "", so
  // getiteminfo("author"), then " -- " and the name if there was an author: "Artist -- Title".
  let metadata = player.mediaOpen ? (player.current?.artist.name ?? "") : ""
  const temp = player.mediaOpen ? (player.current?.song.title ?? "") : ""
  if (temp !== "") {
    if (metadata !== "") metadata += " -- "
    metadata += temp
  }

  return (
    <div style={{ position: "relative", width: 451, height: 447 }}>
      <Layer img={I["background.bmp"]} shaped />

      {/* scrollingDelay / scrollingAmount without scrolling="true": long text is just cut off,
          and tooltip="" suppressed the usual full-text tooltip. Clicking it toggles the album
          window (an addition), which takes over the tooltip. */}
      <WmpText
        x={90}
        y={241}
        w={280}
        h={15}
        value={metadata}
        sizePt={10}
        color="#cccccc"
        tooltip={album ? "Hide Album Info" : "Show Album Info"}
        cursor="pointer"
        onClick={onToggleAlbum}
      />

      {/* The group has only a hoverimage: buttons are the background art, pressed ones too, and
          disabled ones (no disabledImage) just stay embossed. */}
      <ButtonGroup
        hover={I["buttonshover.bmp"]}
        map={M["satellitemap.bmp"]}
        elements={[
          { color: "00ffff", tooltip: "Next", onClick: player.next, enabled: canSkip },
          { color: "ffff00", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
          { color: "ff0000", tooltip: "Previous", onClick: player.previous, enabled: canSkip },
          // #000000 is both the × icon and the laptop's power button above the keyboard.
          { color: "000000", tooltip: "Close", onClick: windowManager.close },
          { color: "800000", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "000080", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          // #0000FF is both the ♫ icon and the front latch. sticky; onclick="pl.visible=down;"
          {
            color: "0000ff",
            tooltip: plDown ? "Hide Playlist" : "Show Playlist",
            down: plDown,
            onClick: () => setPlDown(!plDown),
          },
          // A 9x5 status button at the top right of the keyboard.
          { color: "008000", tooltip: "Visit Toshiba online", onClick: () => openExternal(TOSHIBA) },
        ]}
      />

      {/* playButton's downToolTip="Pause" never shows (not sticky). pauseButton's
          visible="wmpenabled:player.controls.pause" puts it over the triangle while playing. */}
      <ImageButton
        x={94}
        y={366}
        z={1}
        img={I["play.bmp"]}
        hover={I["playhover.bmp"]}
        down={I["play.bmp"]}
        enabled={!playing}
        tooltip="Play"
        onClick={player.play}
      />
      <ImageButton
        x={94}
        y={366}
        z={1}
        img={I["pause.bmp"]}
        hover={I["pausehover.bmp"]}
        down={I["pause.bmp"]}
        visible={playing}
        tooltip="Pause"
        onClick={player.pause}
      />

      {/* visEffects: currentEffectType="smokey lines" names no WMP visualization, so it shows the
          current one. onClick="visEffects.previous();" */}
      <div
        title=""
        onPointerDown={(e) => e.stopPropagation()}
        onClick={vis.previous}
        style={{ position: "absolute", left: 78, top: 34, zIndex: 1, cursor: "pointer", pointerEvents: "auto" }}
      >
        <Visualizer w={302} h={208} preset={vis.index} playing={playing} />
      </div>

      {/* WMP <slider>s (no thumbDownImage): positions rounded from the left edge, centred by the
          thumb's size, the track drawn once; disabled, they still show their tooltip.
          value_onchange="player.settings.volume=value;" (no un-mute). */}
      <WmpSlider
      snap="start"
      thumbSize="base"
      tiled={false}
      disabledPointer="bubble"
        x={126}
        y={267}
        background={I["voltrack.bmp"]}
        thumb={I["volthumb.bmp"]}
        borderSize={6}
        min={0}
        max={100}
        value={player.volume}
        onChange={player.setVolume}
        step={5}
        tooltip="Volume"
      />
      {/* The foreground (the same image as the track) shows the download progress: full. */}
      <WmpSlider
      snap="start"
      thumbSize="base"
      tiled={false}
      disabledPointer="bubble"
        x={108}
        y={16}
        background={I["seektrack.bmp"]}
        thumb={I["seekthumb.bmp"]}
        borderSize={6}
        min={0}
        max={player.duration}
        value={player.position}
        onCommit={player.seek}
        step={10}
        enabled={player.mediaOpen && player.duration > 0}
        tabStop={player.duration > 0}
        tooltip="Seek"
      />

      {/* Subview pl (zIndex -1): PLAYLIST was a windowed control, so it covers the visualization. */}
      {plDown && (
        <div style={{ position: "absolute", left: 78, top: 34, zIndex: 2 }}>
          <PlaylistControl
            w={302}
            h={208}
            columns={["title", "artist", "length"]}
            look={{
              background: "#000000",
              color: "#cccccc",
              playingColor: "#00aaff",
              playingBackground: "#373A48",
              selectedBackground: "rgba(204,204,204,0.15)",
              border: "#373A48",
              font: "Tahoma",
              sizePt: 8,
            }}
          />
        </div>
      )}
    </div>
  )
}
