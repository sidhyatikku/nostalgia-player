"use client"

// XSN Sports (TheSkinsFactory, 2003), the skin for Microsoft's Xbox sports label, hand-ported
// from skins-src/xsn-sports/source/xsn.wms + xsn.js.
//
// Not ported: versionView / upgradeView (the "you need Windows Media Player 9" notice for WMP 7
// and 8), the video window (it only opens for video media; music plays here as audio) and the
// file-open dialog ("Open File" shows the library instead).

import { useEffect, useState } from "react"
import { useAlbumWindow } from "@/components/wmp/album-info"
import { useLibraryWindow } from "@/components/wmp/library-browser"
import { useImagesReady } from "@/components/wmp/picture"
import { loadPref, savePref, useBoolPref } from "@/components/wmp/prefs"
import { useHotkeys } from "@/components/wmp/timers"
import { SkinWindow } from "@/components/wmp/window"
import { usePlayer } from "@/contexts/player-context"
import { loadViewSize } from "@/components/wmp/tsf"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { MainView } from "./main-view"
import { AlbumView, EqView, MsgView, PlaylistView, VisView } from "./side-views"

const ID = assets.id
// The ad wipes and d-pad spins only play from the first colour change on (11.5 s in): they load
// in the background once the skin is up.
const skipPreload = (name: string) => name.startsWith("m_wipe_") || name.startsWith("spinner_spin_")

type SideView = "msg" | "pl" | "eq" | "vis" | "album"

export default function XsnSports({ origin, compact, windowManager }: SkinProps) {
  const ready = useImagesReady(assets.images, skipPreload)
  useEffect(() => {
    if (!ready) return
    Object.entries(assets.images)
      .filter(([name]) => skipPreload(name))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [ready])
  const player = usePlayer()
  // loadMainPrefs(): windows whose xxxViewer preference is "true" reopen with the skin. The
  // playlist doubles as the music library; whether it shows is one setting for every skin
  // (useLibraryWindow), hidden until the user shows it.
  const [pl, setPl] = useLibraryWindow()
  const [eq, setEq] = useBoolPref(ID, "eqViewer", false)
  const [vis, setVis] = useBoolPref(ID, "visViewer", false)
  // The album window (the playing album's info and art, not in the original): one setting for
  // every skin, open by default, also flipped by the stage's album button.
  const [album, setAlbum] = useAlbumWindow()
  // htcpSetMsg() + loadMainPrefs(): the HTCP notice opens at start-up until it is switched off.
  const [msg, setMsg] = useState(() => loadPref(ID, "htcpMsg", "--") !== "false")
  // sampleAlpha() at start-up: the copy htcpStartup() raised is opaque (or, for white, clear).
  const [winAlpha, setWinAlpha] = useState(() => (loadPref(ID, "htcpID", "8") === "8" ? 0 : 255))

  const open: Record<SideView, boolean> = { msg, pl, eq, vis, album }
  const setOpen: Record<SideView, (b: boolean) => void> = { msg: setMsg, pl: setPl, eq: setEq, vis: setVis, album: setAlbum }
  // Compact (phone) layout: one side window at a time, under the main window.
  const shown = compact ? (["album", "msg", "pl", "eq", "vis"] as const).find((v) => open[v]) : undefined
  const isShown = (v: SideView) => (compact ? shown === v : open[v])
  const place = (x: number, y: number, w: number) =>
    compact ? { x: origin.x + (409 - w) / 2, y: origin.y + 277 + 6 } : { x: origin.x + x, y: origin.y + y }

  const views = {
    pl: isShown("pl"),
    eq: isShown("eq"),
    vis: isShown("vis"),
    album: isShown("album"),
    /** toggleView(name, id): close if open, else open at the sampled colour. */
    toggle: (v: "pl" | "eq" | "vis" | "album", alpha: number) => {
      const next = !isShown(v)
      if (next) setWinAlpha(alpha)
      if (compact && next) (Object.keys(setOpen) as SideView[]).forEach((k) => k !== v && setOpen[k](false))
      setOpen[v](next)
    },
    openLibrary: (alpha: number) => views.pl || views.toggle("pl", alpha),
  }

  // viewHotKeys() on every view: Z/X/C/V/B, and L for "open file".
  useHotkeys(true, (e) => {
    switch (e.key.toLowerCase()) {
      case "z":
        player.previous()
        break
      case "x":
        player.play()
        break
      case "c":
        player.pause()
        break
      case "v":
        player.stop()
        break
      case "b":
        player.next()
        break
      case "l":
        views.openLibrary(Number(loadPref(ID, "winAlpha", String(winAlpha))))
        break
    }
  })

  if (!ready) return null

  // autoSizeView('plWidth', 'plHeight') / ('visWidth', 'visHeight'): saved size, else the minimum.
  const plSize = loadViewSize(ID, "plWidth", "plHeight", 379, 288)
  const visSize = loadViewSize(ID, "visWidth", "visHeight", 379, 338)
  // closeView(id): saves "false" and closes.
  const closeView = (v: "pl" | "eq" | "vis") => {
    savePref(ID, `${v}Viewer`, "false")
    setOpen[v](false)
  }

  return (
    <>
      <SkinWindow x={origin.x} y={origin.y} w={409} h={277} label="XSN Sports player">
        {() => <MainView windowManager={windowManager} views={views} />}
      </SkinWindow>

      {isShown("msg") && (
        <SkinWindow {...place(-385, -10, 379)} w={379} h={304} label="Hyper-Transient Color Phasing">
          {() => <MsgView winAlpha={winAlpha} onClose={() => setMsg(false)} />}
        </SkinWindow>
      )}
      {isShown("pl") && (
        <SkinWindow {...place(412, -10, plSize.w)} w={plSize.w} h={plSize.h} minW={379} minH={288} label="Playlist">
          {(win) => <PlaylistView win={win} winAlpha={winAlpha} onClose={() => closeView("pl")} />}
        </SkinWindow>
      )}
      {isShown("album") && (
        <SkinWindow {...place(412, 284, 379)} w={379} h={310} minW={379} minH={288} label="Album">
          {(win) => <AlbumView win={win} winAlpha={winAlpha} onClose={() => setAlbum(false)} />}
        </SkinWindow>
      )}
      {isShown("eq") && (
        <SkinWindow {...place(15, 280, 379)} w={379} h={288} label="Equalizer">
          {() => <EqView winAlpha={winAlpha} onClose={() => closeView("eq")} />}
        </SkinWindow>
      )}
      {isShown("vis") && (
        <SkinWindow {...place(412, 280, visSize.w)} w={visSize.w} h={visSize.h} minW={379} minH={338} label="Visualizations">
          {(win) => <VisView win={win} winAlpha={winAlpha} onClose={() => closeView("vis")} />}
        </SkinWindow>
      )}
    </>
  )
}
