"use client"

// Melvin's album window: one of the boards Melvin holds up (boards.tsx Board, the playlist's
// black-framed blue board, backgroundColor subviews in the original) as a window of its own,
// with the album title along its top in white and the bold "x" the flippers close their boards
// with. Clicking the cover flips between the album info and the cover; the window resizes from
// its bottom-right corner.

import { useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { SkinText, WmpText } from "@/components/wmp/skin-text"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { Board } from "./boards"

export const ALBUM_SIZE = { w: 290, h: 300, minW: 200, minH: 200 }

export function AlbumView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const player = usePlayer()
  const [page, setPage] = useState<AlbumPage>("info")
  const { w, h } = win
  const album = player.current?.album ?? player.playlist?.album
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      {/* eqtr / eqtrs: the black frame and, 2 px in, the blue face */}
      <Board x={0} y={0} w={w} h={h} color="#000000" visible />
      <Board x={2} y={2} w={w - 4} h={h - 4} color="#4848a8" visible>
        <WmpText x={6} y={2} w={w - 30} value={album?.name ?? ""} sizePt={8} bold color="#FFFFFF" />
        {/* The flippers' close: bold black "x", yellow under the mouse */}
        <SkinText x={w - 16} y={-1} value="x" sizePt={10} bold color="#000000" hoverColor="#ffff00" tooltip="Close" onClick={onClose} />
        <div style={{ position: "absolute", left: 2, top: 18 }}>
          {/* The playlist board's look: white on blue, yellow highlights. */}
          <AlbumInfoPanel
            w={w - 8}
            h={h - 24}
            page={page}
            onPage={setPage}
            look={{
              background: "#4848a4",
              color: "#FFFFFF",
              accent: "#FFFF00",
              muted: "#C4C4F0",
              border: "#2e2e78",
              font: "Tahoma",
              sizePt: 8,
            }}
          />
        </div>
      </Board>
      <ResizeGrip win={win} x={w - 14} y={h - 14} w={14} h={14} />
    </div>
  )
}
