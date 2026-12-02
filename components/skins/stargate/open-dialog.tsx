"use client"

// Stand-in for WMP's `theme.openDialog('FILE_OPEN', 'FILES_ALLMEDIA')` in skins that have no
// playlist area of their own: a small Windows 2000-style "Open" dialog whose file list is the
// music library (the kit's PlaylistControl). Double-click a track to play it, as the skins'
// `player.URL = …; player.controls.play();` did. Kit gap: a candidate for components/wmp.

import { PlaylistControl } from "@/components/wmp/playlist"
import { SkinWindow } from "@/components/wmp/window"

const W = 320
const H = 250
const TITLE_H = 18

/** The dialog window. `x` / `y` are desk coordinates. */
export function OpenDialog({ x, y, onClose }: { x: number; y: number; onClose: () => void }) {
  return (
    <SkinWindow x={x} y={y} w={W} h={H} label="Open">
      {() => (
        <div
          style={{
            position: "relative",
            width: W,
            height: H,
            boxSizing: "border-box",
            background: "#D4D0C8",
            border: "1px solid #404040",
            boxShadow: "inset 1px 1px 0 #FFFFFF, inset -1px -1px 0 #808080",
            fontFamily: "Tahoma, Verdana, sans-serif",
            pointerEvents: "auto",
            userSelect: "none",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 3,
              top: 3,
              right: 3,
              height: TITLE_H,
              background: "linear-gradient(90deg, #0A246A, #A6CAF0)",
              color: "#FFFFFF",
              fontSize: 11,
              fontWeight: 700,
              lineHeight: `${TITLE_H}px`,
              paddingLeft: 4,
            }}
          >
            Open
            <button
              type="button"
              aria-label="Cancel"
              title="Cancel"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={onClose}
              style={{
                position: "absolute",
                right: 2,
                top: 2,
                width: 16,
                height: 14,
                padding: 0,
                background: "#D4D0C8",
                color: "#000000",
                border: "none",
                boxShadow: "inset 1px 1px 0 #FFFFFF, inset -1px -1px 0 #404040",
                fontSize: 10,
                fontWeight: 700,
                lineHeight: "14px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>
          <div
            style={{
              position: "absolute",
              left: 8,
              top: TITLE_H + 9,
              boxShadow: "inset 1px 1px 0 #808080, inset -1px -1px 0 #FFFFFF",
              padding: 2,
            }}
          >
            <PlaylistControl
              w={W - 20}
              h={H - TITLE_H - 22}
              columns={["number", "title", "length"]}
              look={{
                background: "#FFFFFF",
                color: "#000000",
                playingColor: "#FFFFFF",
                playingBackground: "#0A246A",
                selectedBackground: "rgba(10,36,106,0.18)",
                headerBackground: "#D4D0C8",
                border: "#808080",
                font: "Tahoma",
                sizePt: 8,
              }}
            />
          </div>
        </div>
      )}
    </SkinWindow>
  )
}
