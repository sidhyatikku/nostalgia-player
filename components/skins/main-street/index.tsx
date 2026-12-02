"use client"

// Main Street Windows Media Player skin (ess-vid of SkinWerkz, 2000), hand-ported from
// skins-src/main-street/source/main street.wms + mst.js. Research notes:
// docs/skin-specs/main-street.md.
//
// Three views share the one main window, which stays where it opens and resizes from its
// top-left as the view (theme.currentViewID) changes: normal (the screen over a control deck,
// with playlist and equalizer drawers and a street-sign about box), mini (a 138x49 deck with
// volume and visualization drawers) and slim (a 292x18 strip with a track-name strip). Each
// switch reloads the view, so its drawers start closed again, as in WMP.
//
// Not ported: the video (mst.js shows it, and pulls mini / slim back to normal, only for items
// with a picture; music plays here as audio, so the screen shows the visualization) and the
// file-open dialog ("Load" shows the library, the normal view's playlist drawer, instead).
//
// Added: the album window (the playing album's info and cover), framed in the splash screen's
// art, left of the player (under it on phones); the title in the normal and slim views toggles it.

import { useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { ALBUM_WINDOW_LABEL, SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { MainView, NORMAL } from "./main-view"
import { meta } from "./meta"
import { MINI, MiniView } from "./mini-view"
import { SLIM, SlimView } from "./slim-view"
import { useTransport } from "./transport"

type ViewId = "normal" | "mini" | "slim"
const OPENS_AT: Record<ViewId, { w: number; h: number }> = { normal: NORMAL, mini: MINI, slim: SLIM }

export default function MainStreet({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // The album window: one setting for every skin, open by default; the library's View Album
  // button flips it too.
  const [album, setAlbum] = useAlbumWindow()
  // Fast forward / rewind outlive a view switch (they are the player's state).
  const transport = useTransport()
  // theme.currentViewID. Not remembered: the skin always opens in its first view, normal. `n`
  // reloads the view on every switch; `library` opens it with the playlist out (Load).
  const [view, setView] = useState<{ id: ViewId; n: number; library: boolean }>({ id: "normal", n: 0, library: false })

  if (!ready) return null

  const switchTo = (id: ViewId, library = false) => setView((v) => ({ id, n: v.n + 1, library }))
  // "Load" in mini / slim: the music library is the normal view's playlist drawer.
  const showLibrary = () => {
    if (compact) setAlbum(false)
    switchTo("normal", true)
  }

  // Left of the player, top-aligned: the drawers open to the right and below. Phones: under it.
  const size = OPENS_AT[view.id]
  const albumPlace = compact
    ? { x: origin.x + Math.round((size.w - ALBUM.w) / 2), y: origin.y + size.h + 6 }
    : { x: origin.x - ALBUM.w - 6, y: origin.y }

  return (
    <>
      {/* The main window opens at the stage's origin, so the stage keeps it centred. */}
      <SkinWindow x={origin.x} y={origin.y} w={meta.main.w} h={meta.main.h} label="Main Street player">
        {(win) =>
          view.id === "normal" ? (
            <MainView
              key={view.n}
              win={win}
              t={transport}
              compact={compact}
              windowManager={windowManager}
              album={album}
              setAlbum={setAlbum}
              onView={switchTo}
              library={view.library}
            />
          ) : view.id === "mini" ? (
            <MiniView key={view.n} win={win} t={transport} windowManager={windowManager} onView={switchTo} onLoad={showLibrary} />
          ) : (
            <SlimView
              key={view.n}
              win={win}
              t={transport}
              windowManager={windowManager}
              album={album}
              setAlbum={setAlbum}
              onView={switchTo}
              onLoad={showLibrary}
            />
          )
        }
      </SkinWindow>

      {album && (
        <SkinWindow {...albumPlace} w={ALBUM.w} h={ALBUM.h} minW={ALBUM.minW} minH={ALBUM.minH} label={ALBUM_WINDOW_LABEL}>
          {(win) => <AlbumView win={win} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
    </>
  )
}
