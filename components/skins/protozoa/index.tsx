"use client"

// Protozoa Windows Media Player skin (Dan Mauch / Infinil, 2001), hand-ported from
// skins-src/protozoa/source/protozoa.wms + protozoa.js + video.js. A brass nucleus in a chrome
// pod: its drawer halves slide apart to reveal the playlist and the equalizer, and a hidden
// "video mode" swaps it for a small console with a screen.
//
// Not ported: video itself (music plays here as audio, so the console's screen shows the
// visualization; its click-to-zoom and double-click full screen were video-only) and the
// file-open dialog ("Load Item" opens the playlist drawer instead). The skin has no sounds,
// hotkeys or preferences, and each view is one window, so the compact layout needs nothing
// special.
//
// Added: the album window (the playing album's art and info), the video console grown to a
// bigger screen, right of the pod (under it on phones). Clicking the nucleus (or, in video mode,
// the console's title) toggles it.

import { useContext, useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { SkinWindow, StageContext } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { AudioView } from "./audio-view"
import { VIDEO_H, VIDEO_W, VideoView } from "./video-view"

export default function Protozoa({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images)
  // theme.currentViewID. `startupView` was assigned on every switch but never saved, so the skin
  // always starts in the audio view. Each switch opens the other view fresh.
  const [view, setView] = useState<{ id: "audio" | "video"; n: number; openPlaylist?: boolean }>({ id: "audio", n: 0 })
  // The album window: one setting for every skin, open by default; the stage's album button
  // toggles it too. `playlistRequests` counts its "Load Item" presses for the audio view.
  const [album, setAlbum] = useAlbumWindow()
  const [playlistRequests, setPlaylistRequests] = useState(0)
  const { scale, desk } = useContext(StageContext)
  if (!ready) return null

  const toggleAlbum = () => setAlbum(!album)
  // "Load Item" in the album window: the playlist drawer, switching back from video mode if need be.
  const loadItem = () => (view.id === "video" ? setView((v) => ({ id: "audio", n: v.n + 1, openPlaylist: true })) : setPlaylistRequests((n) => n + 1))
  // Phones: the album window and its text grow a little with the stage's smaller scale.
  const zoom = compact ? Math.min(2.5, Math.max(1, 1 / scale)) : 1
  const albumW = Math.round(ALBUM.w * zoom)
  // Under the player on phones, stopping short of the stage's buttons (70 px, as SkinWindow keeps).
  const roomH = Math.floor(desk.h - 70 - (origin.y + 417 + 6))
  const albumH = compact ? Math.max(ALBUM.minH, Math.min(Math.round(ALBUM.h * zoom), roomH)) : ALBUM.h
  // Right of the pod (under it on phones), in either view.
  const albumPos = compact
    ? { x: origin.x + (405 - albumW) / 2, y: origin.y + 417 + 6 }
    : { x: origin.x + 405 + 6, y: origin.y + Math.round((417 - albumH) / 2) }
  const albumWindow = album && (
    <SkinWindow {...albumPos} w={albumW} h={albumH} minW={ALBUM.minW} minH={ALBUM.minH} label="Album">
      {(win) => <AlbumView win={win} zoom={zoom} onClose={() => setAlbum(false)} onLoadItem={loadItem} />}
    </SkinWindow>
  )

  if (view.id === "video") {
    return (
      <>
        <SkinWindow
          key={view.n}
          x={origin.x + Math.round((405 - VIDEO_W) / 2)}
          y={origin.y + Math.round((417 - VIDEO_H) / 2)}
          w={VIDEO_W}
          h={VIDEO_H}
          label="Protozoa video mode"
        >
          {() => (
            <VideoView
              windowManager={windowManager}
              onAudioMode={() => setView((v) => ({ id: "audio", n: v.n + 1 }))}
              onLoadItem={() => setView((v) => ({ id: "audio", n: v.n + 1, openPlaylist: true }))}
              album={album}
              onToggleAlbum={toggleAlbum}
            />
          )}
        </SkinWindow>
        {albumWindow}
      </>
    )
  }
  return (
    <>
      <SkinWindow key={view.n} x={origin.x} y={origin.y} w={405} h={417} label="Protozoa player">
        {() => (
          <AudioView
            windowManager={windowManager}
            openPlaylist={view.openPlaylist}
            playlistRequests={playlistRequests}
            onVideoMode={() => setView((v) => ({ id: "video", n: v.n + 1 }))}
            album={album}
            onToggleAlbum={toggleAlbum}
          />
        )}
      </SkinWindow>
      {albumWindow}
    </>
  )
}
