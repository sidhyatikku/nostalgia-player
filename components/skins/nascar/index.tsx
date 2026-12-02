"use client"

// NASCARPC Windows Media Player skin (TheSkinsFactory for Cisnet, 2005), hand-ported from
// skins-src/nascar/source/nascar.wms + nascar.js. One resizable main window whose screen
// switches between audio, visualization and media-library modes, plus the EQ window.
//
// Not ported: video mode, its remote window and zoom (music plays as audio), CD ripping (the
// rip screen shows its "no CD" state) and the file-open dialog ("Open" shows the library).
//
// Added: the album window (the playing album's info and cover) in the equalizer window's art.

import { useCallback, useEffect, useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, useBoolPref } from "@/components/wmp/prefs"
import { useSkinSounds } from "@/components/wmp/sounds"
import { SkinWindow } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { ALBUM_H, ALBUM_W, AlbumView } from "./album-view"
import { assets } from "./assets.gen"
import { EqView } from "./eq-view"
import { MainView, MODE_MIN, type Mode } from "./main-view"

const ID = assets.id
// The intro and shutter frames load in the background (the intro waits for them, see
// MainView); only the closed-shutter poster is needed up front.
const skipPreload = (name: string) => (name.startsWith("frames/") && name !== "frames/1.png") || name.startsWith("shutter/")
const MAIN_W = 354
const MAIN_H = 302

/** Reports the main window's size (it changes with the mode and the grip) to the skin. */
function SizeReport({ w, h, onSize }: { w: number; h: number; onSize: (size: { w: number; h: number }) => void }) {
  useEffect(() => onSize({ w, h }), [w, h, onSize])
  return null
}

export default function Nascar({ origin, powered, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  // The screen mode isn't remembered: the skin always loads in audio mode (setMusicMode()).
  const [mode, setMode] = useState<Mode>("audio")
  // eqViewer: the EQ window reopens on load if it was open (onLoadMain, js:128-131).
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [soundFx, setSoundFx] = useBoolPref(ID, "soundFX", true)
  // The album window (not in the original): one setting for every skin, open by default.
  const [album, setAlbum] = useAlbumWindow()
  const [mainSize, setMainSize] = useState({ w: MAIN_W, h: MAIN_H })
  const play = useSkinSounds(assets.sounds)
  // checkSoundPref(): reads the preference at call time, so the EQ's switch takes effect at once.
  const playSound = useCallback(
    (name: keyof typeof assets.sounds) => {
      if (loadPref(ID, "soundFX", "true") === "true") play(name)
    },
    [play],
  )

  if (!ready) return null

  const min = MODE_MIN[mode]
  const eqPlace = compact ? { x: origin.x + (354 - 286) / 2, y: origin.y + 302 + 6 } : { x: origin.x + 362, y: origin.y }
  // Compact (phone) layout: one side window at a time under the main window, the album first.
  const showAlbum = album
  const showEq = eq && !(compact && album)
  const toggleEq = () => {
    if (compact && !showEq) setAlbum(false)
    setEq(!showEq)
  }
  const toggleAlbum = () => {
    if (compact && !showAlbum) setEq(false)
    setAlbum(!showAlbum)
  }
  // Left of the main window (the EQ opens on its right), placed by the main window's current
  // size: the window stays centred while its modes resize it. Phones: under it.
  const centre = { x: origin.x + MAIN_W / 2, y: origin.y + MAIN_H / 2 }
  const albumPlace = compact
    ? { x: origin.x + (MAIN_W - ALBUM_W) / 2, y: centre.y + mainSize.h / 2 + 6 }
    : { x: centre.x - mainSize.w / 2 - 8 - ALBUM_W, y: centre.y - mainSize.h / 2 }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={354} h={302} minW={min.w} minH={min.h} label="NASCARPC player">
        {(win) => (
          <>
            <SizeReport w={win.w} h={win.h} onSize={setMainSize} />
            <MainView
              win={win}
              mode={mode}
              setMode={setMode}
              windowManager={windowManager}
              powered={powered}
              playSound={playSound}
              soundFx={soundFx}
              eqOpen={showEq}
              toggleEq={toggleEq}
              albumOpen={showAlbum}
              toggleAlbum={toggleAlbum}
            />
          </>
        )}
      </SkinWindow>

      {showAlbum && (
        <SkinWindow {...albumPlace} w={ALBUM_W} h={ALBUM_H} label="Album">
          {() => <AlbumView onClose={() => setAlbum(false)} playSound={playSound} />}
        </SkinWindow>
      )}

      {showEq && (
        <SkinWindow {...eqPlace} w={286} h={305} label="Equalizer">
          {() => <EqView onClose={() => setEq(false)} playSound={playSound} skinSounds={soundFx} setSkinSounds={setSoundFx} />}
        </SkinWindow>
      )}
    </>
  )
}
