"use client"

// WALL-E album window (docs/album-window.md). WALL-E has only one window, so this one is built
// from its frame: the main window's sixteen slices (sub1_* / sub2_*) at this window's size, in
// the colour theme the main window last saved (WALL-E rust, EVE white or BnL), with mainView's
// title bar (the metadata marker between its caps, btnClose in its place) and the album in the
// display. btnZoom's "+" (video zoom in the original) sits where it does on the main window and
// zooms the cover: it flips between the info page and the art. The painted grip resizes it.

import { useState } from "react"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ImageButton } from "@/components/wmp/image-button"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { ALBUM_LOOK, buttonImages, contentBox, ThemedFrame, TitleBar, useAlbumTitle, useColorState, type ColorState } from "./frame"

export const ALBUM_W = 344
/** The window height that makes the display square at width `w` in theme `c`. */
export const albumHeight = (c: ColorState, w: number) => {
  const box = contentBox(c, w, 0)
  // box.h is the display's height at a window height of 0 (negative): square when H + box.h = box.w.
  return box.w - box.h
}

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const c = useColorState()
  const [page, setPage] = useState<AlbumPage>("info")
  const title = useAlbumTitle()
  const box = contentBox(c, win.w, win.h)
  // bottomSub's left in this theme (W-88, or W-94 for EVE / BnL); btnZoom's images by theme (_1, _2, _3).
  const zoomX = c === 0 ? win.w - 88 : win.w - 94
  return (
    <div style={{ position: "relative", width: win.w, height: win.h }}>
      <ThemedFrame c={c} w={win.w} h={win.h} />
      <TitleBar c={c} w={win.w} title={title} onClose={onClose} />
      <div style={{ position: "absolute", left: box.x, top: box.y, zIndex: 30 }}>
        <AlbumInfoPanel w={box.w} h={box.h} page={page} onPage={setPage} look={ALBUM_LOOK[c]} />
      </div>
      <ImageButton
        x={zoomX}
        y={win.h - 39}
        z={20}
        {...buttonImages("m_zoom_", c + 1)}
        tooltip={page === "art" ? "Show Album Info" : "Show Album Art"}
        onClick={() => setPage(page === "art" ? "info" : "art")}
      />
      <ResizeGrip win={win} x={win.w - 25} y={win.h - 25} z={100} w={25} h={25} />
    </div>
  )
}
