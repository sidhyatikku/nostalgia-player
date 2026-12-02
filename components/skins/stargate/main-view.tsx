"use client"

// The gate (stargate.wms <VIEW>, 512x410, shaped by clippingColor #00FF33): a stone ring whose
// chevrons are the buttons, with the visualization in the event horizon. No script file: every
// action is inline in the .wms.

import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Clipped } from "@/components/wmp/clip"
import { Layer } from "@/components/wmp/layer"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"

const I = assets.images
const M = assets.maps

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  /** theme.openDialog('FILE_OPEN', 'FILES_ALLMEDIA'): the library dialog here. */
  openDialog: () => void
  /** The album window (not in the original): open, and the event horizon's toggle. */
  album: { open: boolean; toggle: () => void }
}

export function MainView({ windowManager, openDialog, album }: MainViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const canSkip = !!player.playlist
  const disc = I["visback.bmp"]

  return (
    <div style={{ position: "relative", width: 512, height: 410 }}>
      <Layer img={I["backgroundimage.bmp"]} shaped />

      {/* The event horizon: a subview (zIndex 1) whose visback.bmp is both its background and its
          clippingImage, so the windowless 512x410 effects only show inside the disc. The effects
          have no click action; here (not in the original) a click shows or hides the album
          window, as the skin has no title to click. */}
      <Layer z={1} img={disc} shaped>
        <Clipped clip={disc} interactive>
          <Visualizer w={512} h={410} preset={vis.index} playing={playing} />
          <div
            title={album.open ? "Hide Album Info" : "Show Album Info"}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={album.toggle}
            style={{ position: "absolute", inset: 0, cursor: "pointer" }}
          />
        </Clipped>
      </Layer>

      {/* No image: the chevrons are the background; a disabled predefined element (no
          disabledImage) just doesn't light up. Nine anti-aliased pixels around the Play chevron
          are exactly #FF99FF, so they belong to Next Visualization (the region carries them). */}
      <ButtonGroup
        z={2}
        hover={I["hoverimage.bmp"]}
        down={I["downimage.bmp"]}
        map={M["mappingimage.bmp"]}
        elements={[
          { color: "ff00ff", tooltip: "Play", onClick: player.play, enabled: !playing },
          { color: "ff0000", tooltip: "Stop", onClick: player.stop, enabled: stopAvailable },
          // onClick="jscripts:view.close();": not the JScript: prefix, but a statement label, so
          // view.close() still runs.
          { color: "9900ff", tooltip: "Close", onClick: windowManager.close },
          { color: "ffff00", tooltip: "Next Track", onClick: player.next, enabled: canSkip },
          { color: "009933", tooltip: "Previous Track", onClick: player.previous, enabled: canSkip },
          { color: "990066", tooltip: "Minimize", onClick: windowManager.minimize },
          { color: "990000", tooltip: "Return to Full Mode", onClick: windowManager.openSkinChooser },
          // player.URL = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA'); player.controls.play();
          { color: "0000ff", tooltip: "Open", onClick: openDialog },
          // A plain buttonelement: always enabled.
          { color: "00ffff", tooltip: "Pause", onClick: player.pause },
          // enabled="wmpprop:vis.visible": the effects are always visible.
          { color: "ff99ff", tooltip: "Next Visualization", onClick: vis.next },
          { color: "ff0099", tooltip: "Previous Visualization", onClick: vis.previous },
        ]}
      />
    </div>
  )
}
