"use client"

// Main Street's slim view (main street.wms <view id="slim">, wms:137-167; 292x36): one 18-px
// strip of 14-px buttons and a 30-px seek slot, with a second strip (tb) for the track name
// behind the sticky "Show Track Display" button.
//
// PlayState_onchange runs mst.js VidSwitch() (back to normal for a video: never, for music) and
// OpenState_onchange runs VidOpen(), which records vidIsRunning for VidSwitchII(), which nothing
// calls.

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Layer } from "@/components/wmp/layer"
import { WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import type { WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { transportElements, type Transport } from "./transport"

const I = assets.images
const M = assets.maps

/** The strip alone; the track display makes it 36 tall. */
export const SLIM = { w: 292, h: 18 }

type SlimViewProps = {
  win: WindowApi
  t: Transport
  windowManager: SkinProps["windowManager"]
  album: boolean
  setAlbum: (open: boolean) => void
  onView: (id: "normal" | "mini") => void
  /** Load: the library is the normal view's playlist drawer. */
  onLoad: () => void
}

export function SlimView({ win, t, windowManager, album, setAlbum, onView, onLoad }: SlimViewProps) {
  const player = usePlayer()
  // tb starts hidden (`down="false; jscript:tb.visible='true'"` is rejected).
  const [tb, setTb] = useState(false)

  const H = tb ? 36 : SLIM.h
  const { setSize } = win
  useEffect(() => setSize(SLIM.w, H), [setSize, H])

  return (
    <div style={{ position: "relative", width: 292, height: 36 }}>
      <Layer x={0} y={0} img={I["smmainbg.bmp"]}>
        <ButtonGroup
          img={I["smmainbutup.bmp"]}
          down={I["smmainbutdown.bmp"]}
          disabledImg={I["smmainbutoff.bmp"]}
          map={M["smmainbutmap.bmp"]}
          elements={[
            ...transportElements(
              t,
              player,
              {
                play: "000000",
                pause: "000001",
                stop: "000002",
                prev: "000003",
                rew: "000004",
                ffwd: "000005",
                next: "000006",
                load: "000007",
                shuffle: "000008",
                loop: "000009",
              },
              onLoad,
            ),
            { color: "00000a", tooltip: "Close", onClick: windowManager.close },
            { color: "00000d", tooltip: "Switch to Full Mode", onClick: windowManager.openSkinChooser },
            { color: "00000e", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00000b", tooltip: "Switch to Normal Mode", onClick: () => onView("normal") },
            { color: "00000c", tooltip: "Switch to Mini Mode", onClick: () => onView("mini") },
            {
              color: "00000f",
              down: tb,
              tooltip: tb ? "Hide Track Display" : "Show Track Display",
              onClick: () => setTb(!tb),
            },
          ]}
        />
        {/* A 30-px slot with a 2-px thumb. */}
        <WmpSlider
          x={176}
          y={3}
          w={30}
          h={12}
          thumb={I["smslide.bmp"]}
          borderSize={1}
          min={0}
          max={player.duration}
          value={player.position}
          onCommit={(v) => player.seek(v)}
          tooltip="Seek"
        />
      </Layer>

      {/* tb: the track name, clicked to show / hide the album window (an addition). */}
      <Layer x={0} y={18} img={I["smtrackbg.bmp"]} visible={tb}>
        <WmpText
          x={5}
          y={3}
          w={286}
          h={12}
          value={player.current?.song.title ?? ""}
          sizePt={7}
          bold
          color="#FFFFFF"
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          cursor="pointer"
          onClick={() => setAlbum(!album)}
          focusable
        />
      </Layer>
    </div>
  )
}
