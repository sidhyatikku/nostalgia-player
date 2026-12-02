"use client"

// Main Street's mini view (main street.wms <view id="mini">, wms:105-136; 214x49): the deck at
// x 27, a volume drawer (vol) on its left and a 39x39 visualization (vis) on its right, each
// behind a sticky arrow button at the deck's ends. No title or time display at all.
//
// onLoad / PlayState_onchange run mst.js VidSwitch(), which jumps back to the normal view when a
// video plays; music never does.

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { Layer } from "@/components/wmp/layer"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { psPlaying, transportElements, type Transport } from "./transport"

const I = assets.images
const M = assets.maps

/** With both drawers in: the deck ends at 27 + 138. */
export const MINI = { w: 165, h: 49 }

type MiniViewProps = {
  win: WindowApi
  t: Transport
  windowManager: SkinProps["windowManager"]
  onView: (id: "normal" | "slim") => void
  /** Load: the library is the normal view's playlist drawer. */
  onLoad: () => void
}

export function MiniView({ win, t, windowManager, onView, onLoad }: MiniViewProps) {
  const player = usePlayer()
  const vis = useVisPreset()
  // vol / vis start hidden (their `down="false; jscript:…"` is rejected, as in the normal view).
  const [vol, setVol] = useState(false)
  const [visOpen, setVisOpen] = useState(false)

  const W = visOpen ? 214 : MINI.w
  const { setSize } = win
  useEffect(() => setSize(W, MINI.h), [setSize, W])

  return (
    <div style={{ position: "relative", width: 214, height: 49 }}>
      <Layer x={27} y={0} img={I["mmmainbg.bmp"]}>
        <ButtonGroup
          img={I["mmmainbutup.bmp"]}
          down={I["mmmainbutdown.bmp"]}
          disabledImg={I["mmmainbutoff.bmp"]}
          map={M["mmmainbutmap.bmp"]}
          elements={[
            ...transportElements(
              t,
              player,
              { play: "000000", pause: "000001", stop: "000002", prev: "000003", next: "000004", load: "000005", shuffle: "000006", loop: "000007" },
              onLoad,
            ),
            { color: "000008", tooltip: "Close", onClick: windowManager.close },
            { color: "000009", tooltip: "Switch to Full Mode", onClick: windowManager.openSkinChooser },
            { color: "00000a", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00000b", tooltip: "Switch to Slim Mode", onClick: () => onView("slim") },
            { color: "00000c", tooltip: "Switch to Normal Mode", onClick: () => onView("normal") },
            {
              color: "00000d",
              down: vol,
              tooltip: vol ? "Hide Volume Adjust" : "Show Volume Adjust",
              onClick: () => setVol(!vol),
            },
            {
              color: "00000e",
              down: visOpen,
              tooltip: visOpen ? "Hide Visualization" : "Show Visualization",
              onClick: () => setVisOpen(!visOpen),
            },
          ]}
        />
      </Layer>

      <Layer x={0} y={0} img={I["mmvolbg.bmp"]} visible={vol}>
        <WmpSlider
          x={7}
          y={14}
          w={13}
          h={28}
          direction="vertical"
          thumb={I["mmslide1.bmp"]}
          thumbDown={I["mmslide2.bmp"]}
          borderSize={3}
          min={0}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          tooltip="Volume"
        />
      </Layer>

      {/* litvis: always drawn while the drawer is out (no play-state logic here); a click
          moves to the next visualization, app-wide (mediacenter.effectPreset). */}
      <Layer x={165} y={0} img={I["mmvisbg.bmp"]} visible={visOpen}>
        {visOpen && (
          <div
            role="button"
            aria-label="Next Visualization"
            onClick={vis.next}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ position: "absolute", left: 5, top: 5, pointerEvents: "auto" }}
          >
            <Visualizer w={39} h={39} preset={vis.index} playing={t.playState === psPlaying} />
          </div>
        )}
      </Layer>
    </div>
  )
}
