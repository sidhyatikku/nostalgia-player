"use client"

// Stargate Windows Media Player skin (Fireball, 2004), hand-ported from
// skins-src/stargate/source/stargate.wms. The window is the Stargate itself: the chevrons are the
// buttons and the visualization plays in the event horizon.
//
// The skin has no playlist, so "Open" (theme.openDialog) shows a stand-in Open dialog with the
// music library beside the gate (under it on phones). No sounds, hotkeys, timers or preferences.
//
// Added: the album window (the playing album's info and cover), framed with the gate's stone and
// buttons. The event horizon shows or hides it.

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_H, ALBUM_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { OpenDialog } from "./open-dialog"

export default function Stargate({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  const [dialog, setDialog] = useState(false)
  // The album window (not in the original): one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  if (!ready) return null
  const at = compact ? { x: origin.x + (512 - 320) / 2, y: origin.y + 410 + 6 } : { x: origin.x + 520, y: origin.y + 80 }
  // Left of the ring (its stone starts 51 px into the window; the Open dialog opens on the right),
  // centred on it. Phones: under the gate, where the dialog also opens, so one closes the other.
  const albumAt = compact
    ? { x: origin.x + (512 - ALBUM_W) / 2, y: origin.y + 410 + 6 }
    : { x: origin.x + 45 - ALBUM_W, y: origin.y + (410 - ALBUM_H) / 2 }
  const openDialog = () => {
    if (compact) setAlbum(false)
    setDialog(true)
  }
  const toggleAlbum = () => {
    if (compact && !album) setDialog(false)
    setAlbum(!album)
  }
  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={512} h={410} label="Stargate player">
        {() => <MainView windowManager={windowManager} openDialog={openDialog} album={{ open: album, toggle: toggleAlbum }} />}
      </SkinWindow>
      {album && (
        <SkinWindow {...albumAt} w={ALBUM_W} h={ALBUM_H} label="Album">
          {() => <AlbumView onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {dialog && <OpenDialog {...at} onClose={() => setDialog(false)} />}
    </>
  )
}
