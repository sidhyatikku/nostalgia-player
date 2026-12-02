"use client"

// Robbie Windows Media Player skin (Hypnosis: art Dave Wild, programming Rob Curle, 2000),
// hand-ported from skins-src/robbie/source/robbie.wms + robbie.js. A shouting face painted with
// the St George's cross: click an eye and the head splits open on a control panel; the ears
// slide out with the equalizer and playlist (left) and the screen (right).
//
// Not ported: the video element (music plays here as audio). The skin has no sounds, hotkeys or
// timers, and its drawers live inside the one view, so the compact layout needs nothing special.
//
// Added: the album window (album-view.tsx), a screen bezel of its own, right of the view (under
// it on phones). Clicking the track name on the screen toggles it.

import { useContext } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { ALBUM_WINDOW_LABEL, SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_MIN, albumSize, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { meta } from "./meta"

export default function Robbie({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default (docs/album-window.md).
  const [album, setAlbum] = useAlbumWindow()
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null
  const { w, h } = meta.main
  // Desktop: right of the view, which the screen drawer fills out to x 667. The stage gives a
  // 673-px skin about a third of its width on each side (224 px), so the panel is as big as
  // that room allows, at least 221 px (the window then only overlaps the open screen's ear tip)
  // and at most 300. Phones: under the view, bigger and with bigger text, as the skin is small.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const below = Math.floor(desk.h - 70 - (origin.y + h + 6)) - albumSize(0).h
  const panel = compact
    ? Math.max(200, Math.min(w - albumSize(0).w, Math.round(300 * zoom), below))
    : Math.max(221, Math.min(300, Math.floor(desk.w - (origin.x + w) - 10) - albumSize(0).w))
  const a = albumSize(panel)
  const albumAt = compact
    ? { x: origin.x + Math.round((w - a.w) / 2), y: origin.y + h + 6 }
    : { x: origin.x + w + 6, y: origin.y + Math.round((h - a.h) / 2) }
  return (
    <>
      {/* The main window opens at the stage's origin, so the stage keeps it centred. */}
      <SkinWindow x={origin.x} y={origin.y} w={w} h={h} label="Robbie player">
        {() => <MainView windowManager={windowManager} album={album} onToggleAlbum={() => setAlbum(!album)} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={a.w} h={a.h} minW={ALBUM_MIN.w} minH={ALBUM_MIN.h} label={ALBUM_WINDOW_LABEL}>
          {(win) => <AlbumView win={win} zoom={zoom} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
