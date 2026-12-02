"use client"

// NVIDIA Reactor Windows Media Player 10 skin (TheSkinsFactory for NVIDIA, 2004), hand-ported
// from skins-src/nvidia-reactor/source/nvidia.wms + nvidia.js.
//
// Not ported: video mode and the video-remote window (nvidia.js switches to them only when the
// current item has a picture; music plays here as audio), CD ripping, and the file-open dialog
// ("Open" and L show the media library in playlist mode instead).
//
// Added: the album window (the playing album's info and cover) in the equalizer window's art.

import { useEffect, useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLoadedPrefix } from "@/components/wmp/frames"
import { useImagesReady } from "@/components/wmp/picture"
import { useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_H, ALBUM_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { EqView } from "./eq-view"
import { MainView, type Mode } from "./main-view"

const ID = assets.id
const MIN: Record<Mode, { w: number; h: number }> = {
  audio: { w: 285, h: 301 },
  vis: { w: 285, h: 301 },
  pl: { w: 700, h: 480 },
}

/** Images nothing on screen uses: video mode, the cut alternate intro, unused art. */
const UNUSED =
  /^(preview\.png|m_intro_static\.png|pl_vid_back\.png|pl_background\.png|pl_background3\.png|m_mode_cover\.png|m_vis_|m_playlist_|pl_scroll_|pl_search_dis|pl_copy_|vid_|frames\/intro_f129)/
/** Intro frames 2..128 stream in separately (frame 1 is the still shown until the first click). */
const isFrame = (name: string) => name.startsWith("frames/") && name !== "frames/intro_f1.jpg"
const skipPreload = (name: string) => isFrame(name) || UNUSED.test(name)
const FRAME_SRCS = Array.from({ length: 128 }, (_, i) => assets.images[`frames/intro_f${i + 1}.jpg` as "frames/intro_f1.jpg"].src)

export default function NvidiaReactor({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // The intro frames load in order, a few at a time; the intro may play up to the last loaded one.
  const framesLoaded = useLoadedPrefix(FRAME_SRCS)
  const [waited, setWaited] = useState(false)
  // The mode only lives for the session: every load ends its intro in audio mode.
  const [mode, setMode] = useState<Mode>("audio")
  const [mainSize, setMainSize] = useState({ w: 285, h: 301 })
  const [eqOpen, setEqOpen] = useBoolPref(ID, "eqViewer", false)
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  // The album window (not in the original): one setting for every skin, open by default.
  const [albumOpen, setAlbumOpen] = useAlbumWindow()
  const playSound = useSkinSounds(assets.sounds, soundFx)

  // Don't hold the intro hostage to a slow connection: after 6 s it starts with what it has.
  useEffect(() => {
    if (!powered) return
    const id = window.setTimeout(() => setWaited(true), 6000)
    return () => window.clearTimeout(id)
  }, [powered])

  if (!ready) return null

  const introReady = powered && (framesLoaded >= FRAME_SRCS.length || waited)
  // Compact (phone) layout: one side window at a time under the main window, the album first.
  const eqShown = eqOpen && !(compact && albumOpen)
  const eq = {
    open: eqShown,
    toggle: () => {
      if (compact && !eqShown) setAlbumOpen(false)
      setEqOpen(!eqShown)
    },
  }
  const album = {
    open: albumOpen,
    toggle: () => {
      if (compact && !albumOpen) setEqOpen(false)
      setAlbumOpen(!albumOpen)
    },
  }
  const eqPlace = compact ? { x: origin.x, y: origin.y + mainSize.h + 6 } : { x: origin.x - 291, y: origin.y + 12 }
  // The album window opens right of the main window (the EQ opens on its left), by the main
  // window's current size: the window stays centred as its modes resize it. Phones: under it.
  const centre = { x: origin.x + MIN.audio.w / 2, y: origin.y + MIN.audio.h / 2 }
  const albumPlace = compact
    ? { x: centre.x - ALBUM_W / 2, y: centre.y + mainSize.h / 2 + 6 }
    : { x: centre.x + mainSize.w / 2 + 6, y: centre.y - mainSize.h / 2 }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={285} h={301} minW={MIN[mode].w} minH={MIN[mode].h} label="NVIDIA Reactor player">
        {(win) => (
          <MainView
            win={win}
            mode={mode}
            setMode={setMode}
            onSize={setMainSize}
            introReady={introReady}
            framesLoaded={Math.max(1, framesLoaded)}
            windowManager={windowManager}
            playSound={playSound}
            eq={eq}
            album={album}
          />
        )}
      </SkinWindow>

      {albumOpen && (
        <SkinWindow {...albumPlace} w={ALBUM_W} h={ALBUM_H} label="Album">
          {() => <AlbumView onClose={() => setAlbumOpen(false)} playSound={playSound} />}
        </SkinWindow>
      )}

      {eqShown && (
        <SkinWindow {...eqPlace} w={285} h={277} label="Equalizer">
          {() => <EqView onClose={() => setEqOpen(false)} playSound={playSound} soundFx={soundFx} setSoundFx={setSoundFx} />}
        </SkinWindow>
      )}
    </>
  )
}
