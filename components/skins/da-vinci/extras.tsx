"use client"

// Kit gaps for the Microsoft Plus! for Windows XP skins (da-vinci, and aquarium, which uses the
// same script template), worked around locally (candidates for components/wmp):
//
// - AlbumArt: a WMP <button image="WMPImage_AlbumArtSmall|Large">, WMP's pseudo images for the
//   current album's cover (75x75 and 200x200 in its album-art cache), drawn at natural size from
//   the button's top-left. Here the cover comes from the music library.
// - FullScreenVis / useFullScreen: the skins' "Full Screen" button sets Video.fullScreen, which
//   only meant something for video. Music plays as audio here, so the button puts the
//   visualization in browser full screen instead (Esc or a double click leaves it).
//
// Everything else comes from the kit: useMover (components/wmp/motion), writeGains
// (components/wmp/equalizer), WmpSlider (components/wmp/sliders), WmpText
// (components/wmp/skin-text) and ButtonGroup (components/wmp/button-group).

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"

/** The Cover Art Archive serves 250 px thumbnails next to the full "front" image. */
const thumbnail = (url: string) => (/coverartarchive\.org\/.+\/front$/.test(url) ? `${url}-250` : url)

/** btnAlbumArt: an enabled button with no action, as big as the display, the cover at its top-left. */
export function AlbumArt({ w, h, size }: { w: number; h: number; size: 75 | 200 }) {
  const player = usePlayer()
  const url = player.current?.album.coverUrl ?? player.playlist?.album.coverUrl
  return (
    <div
      aria-label="Album art"
      onPointerDown={(e) => e.stopPropagation()}
      style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "auto" }}
    >
      {url && (
        <div
          style={{
            width: size,
            height: size,
            backgroundImage: `url("${thumbnail(url)}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      )}
    </div>
  )
}

/** A browser full-screen host for the visualization. */
export function useFullScreen() {
  const [host, setHost] = useState<HTMLDivElement | null>(null)
  const [active, setActive] = useState(false)
  useEffect(() => {
    if (!host) return
    const onChange = () => setActive(document.fullscreenElement === host)
    document.addEventListener("fullscreenchange", onChange)
    return () => document.removeEventListener("fullscreenchange", onChange)
  }, [host])
  return {
    setHost,
    active,
    /** Video.fullScreen = true (must run inside the click). */
    enter: () => {
      host?.requestFullscreen?.().catch(() => {})
    },
  }
}

/** The element that goes full screen: empty until then, then the visualization at screen size. */
export function FullScreenVis({ host, active }: { host: (el: HTMLDivElement | null) => void; active: boolean }) {
  const player = usePlayer()
  const vis = useVisPreset()
  return (
    <div
      ref={host}
      title={active ? `${vis.current.effect}: ${vis.current.preset}` : undefined}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={() => {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      }}
      style={{ position: "fixed", left: 0, top: 0, width: 0, height: 0, overflow: "hidden", background: "#000" }}
    >
      {active && (
        <Visualizer
          w={window.screen.width}
          h={window.screen.height}
          preset={vis.index}
          playing={player.playState === "playing"}
        />
      )}
    </div>
  )
}
