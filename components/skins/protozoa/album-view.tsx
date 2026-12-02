"use client"

// The album window (not in the original: the playing album's art and info): the video mode's
// console (video-view.tsx Console) grown to a bigger, resizable screen. Its controls work as they
// do in the console, except that its ✕ closes the album window, its small "player" button flips
// between the info page and the art, and the title display names the album.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import type { WindowApi } from "@/components/wmp/window"
import { Console } from "./video-view"

export const ALBUM = { w: 360, h: 300, minW: 258, minH: 200 }

type AlbumViewProps = {
  win: WindowApi
  zoom: number
  onClose: () => void
  /** "Load Item": the playlist drawer (the library), as in the console. */
  onLoadItem: () => void
}

export function AlbumView({ win, zoom, onClose, onLoadItem }: AlbumViewProps) {
  const player = usePlayer()
  const [page, setPage] = useState<AlbumPage>("info")
  const album = player.current?.album ?? player.playlist?.album
  const artist = player.current?.artist ?? player.playlist?.artist
  return (
    <Console
      w={win.w}
      h={win.h}
      win={win}
      title={album && artist ? `${artist.name} - ${album.name}` : ""}
      closeTip="Close"
      onClose={onClose}
      playerTip={page === "art" ? "Album Info" : "Album Art"}
      onPlayer={() => setPage(page === "art" ? "info" : "art")}
      onLoadItem={onLoadItem}
    >
      <AlbumInfoPanel
        w={win.w - 37}
        h={win.h - 42}
        page={page}
        onPage={setPage}
        look={{
          background: "#000000",
          color: "#CCCCCC",
          accent: "#D0BF89",
          muted: "#808080",
          border: "#666666",
          font: "Tahoma",
          titleFont: "Verdana",
          sizePt: 8 * zoom,
        }}
      />
    </Console>
  )
}
