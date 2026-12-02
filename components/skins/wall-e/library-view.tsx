"use client"

// The music library, in place of btnOpen's file dialog (openMediaFile('file'):
// theme.openDialog('FILE_OPEN', 'FILES_ALLMEDIA'), then player.URL = media and play). WALL-E
// has no playlist view, so this window is new: the main window's own frame (sub1_* / sub2_* in
// the saved colour theme) at the window's size, its title bar reading the skin's own
// "Media Library" string (locPlMl), the library in the display, and the frame's painted grip
// resizing it like btnVidResize resized mainView (an invisible 25 x 25 corner).

import { PlaylistControl } from "@/components/wmp/playlist"
import { useSaveViewSize } from "@/components/wmp/tsf"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { contentBox, ID, LIBRARY_LOOK, ThemedFrame, TitleBar, useColorState } from "./frame"

export const LIB_SIZE = { w: 392, h: 360 }

export function LibraryView({ win, onClose }: { win: WindowApi; onClose: () => void }) {
  const c = useColorState()
  // saveViewSize(): the size is remembered.
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  const box = contentBox(c, win.w, win.h)
  return (
    <div style={{ position: "relative", width: win.w, height: win.h }}>
      <ThemedFrame c={c} w={win.w} h={win.h} />
      <TitleBar c={c} w={win.w} title="Media Library" onClose={onClose} />
      <div style={{ position: "absolute", left: box.x, top: box.y, zIndex: 30 }}>
        <PlaylistControl
          w={box.w}
          h={box.h}
          look={LIBRARY_LOOK[c]}
          columns={box.w >= 480 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "length"]}
        />
      </div>
      <ResizeGrip win={win} x={win.w - 25} y={win.h - 25} z={100} w={25} h={25} />
    </div>
  )
}
