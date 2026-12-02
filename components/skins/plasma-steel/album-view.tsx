"use client"

// The album window (not in the original: the playing album's info and cover). The skin has one
// window, so the frame is cut from bg.png: the plasma screen's dark bezel and cyan glow, stretched
// around the album details, with the yellow ▲▼ capsule from the visor's top on its top edge. Its
// glyphs glow up on hover like every button of the skin: ▲ flips between the info page and the
// cover, ▼ closes.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { Cut } from "@/components/wmp/cut"
import { assets } from "./assets.gen"
import { FadeButton } from "./main-view"

const I = assets.images
const BG = I["bg.png"]

/** The capsule (bg.png 164,8, 25x32) overhangs the bezel's top by this much. */
const CAP = 12
/** The album details' inset in the bezel: 20 at the top and sides, 16 at the bottom. */
const INSET = { side: 20, top: 20, bottom: 16 }

export const ALBUM_W = 320
/** Tall enough that the album details are square (280 x 280). */
export const ALBUM_H = CAP + INSET.top + (ALBUM_W - 2 * INSET.side) + INSET.bottom

export function AlbumView({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<AlbumPage>("info")
  // alphaBlend 15 at rest, like the visor's ▲ / ▼, fading to 255 under the mouse.
  const [alpha, setAlpha] = useState({ flip: 15, close: 15 })
  const w = ALBUM_W
  const h = ALBUM_H
  const cap = Math.round(w / 2 - 12)
  const panel = { w: w - 2 * INSET.side, h: h - CAP - INSET.top - INSET.bottom }
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* The screen (bg.png 58-295 x 165-302): 22-px corners, the bezel and glow stretched from
          one column / row between them, the cyan of the glass (#b0ebf4) filling the middle. */}
      <Cut img={BG} s={[58, 165, 22, 22]} x={0} y={CAP} />
      <Cut img={BG} s={[175, 165, 1, 22]} x={22} y={CAP} w={w - 44} />
      <Cut img={BG} s={[274, 165, 22, 22]} x={w - 22} y={CAP} />
      <Cut img={BG} s={[58, 205, 22, 1]} x={0} y={CAP + 22} h={h - CAP - 40} />
      <Cut img={BG} s={[175, 240, 1, 1]} x={22} y={CAP + 22} w={w - 44} h={h - CAP - 40} />
      <Cut img={BG} s={[274, 205, 22, 1]} x={w - 22} y={CAP + 22} h={h - CAP - 40} />
      <Cut img={BG} s={[58, 285, 22, 18]} x={0} y={h - 18} />
      <Cut img={BG} s={[175, 285, 1, 18]} x={22} y={h - 18} w={w - 44} />
      <Cut img={BG} s={[274, 285, 22, 18]} x={w - 22} y={h - 18} />

      <div style={{ position: "absolute", left: INSET.side, top: CAP + INSET.top, width: panel.w, height: panel.h, pointerEvents: "auto" }}>
        <AlbumInfoPanel
          w={panel.w}
          h={panel.h}
          page={page}
          onPage={setPage}
          look={{
            // The glass, the − glyph's dark teal, the + glyph's blue and its rim.
            background: "#b0ebf4",
            color: "#133946",
            accent: "#1d7490",
            border: "#5c98ac",
            font: "Tahoma",
            sizePt: 8,
          }}
        />
      </div>

      <Cut img={BG} s={[164, 8, 25, 32]} x={cap} y={0} />
      <FadeButton
        x={cap + 8}
        y={3}
        img={I["btnreturn.png"]}
        alpha={alpha.flip}
        enabled
        tooltip={page === "art" ? "Show Album Info" : "Show Album Art"}
        onClick={() => setPage(page === "art" ? "info" : "art")}
        onFade={(a) => setAlpha((s) => ({ ...s, flip: a }))}
      />
      <FadeButton
        x={cap + 7}
        y={17}
        img={I["btnmin.png"]}
        alpha={alpha.close}
        enabled
        tooltip="Close"
        onClick={onClose}
        onFade={(a) => setAlpha((s) => ({ ...s, close: a }))}
      />
    </div>
  )
}
