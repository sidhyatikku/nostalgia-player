"use client"

// Home is the skin-select screen; choosing a skin opens it on the stage (?skin=<id>, so the
// browser's Back button returns home and links can open a skin directly).

import { useCallback, useEffect, useRef, useState } from "react"
import { PlayerProvider } from "@/contexts/player-context"
import { installAudioUnlock } from "@/components/wmp/sounds"
import { usePref } from "@/components/wmp/prefs"
import { SKINS } from "@/components/skins/registry"
import { SkinPicker } from "@/components/skin-picker"
import { Stage } from "@/components/stage"
import { track, trackOutbound } from "@/lib/analytics"
import { liteForced } from "@/lib/device"

const urlSkin = () => {
  const id = new URLSearchParams(window.location.search).get("skin")
  return id && SKINS.some((s) => s.id === id) ? id : null
}
const skinUrl = (id: string | null) => `${window.location.pathname}${id ? `?skin=${encodeURIComponent(id)}` : ""}`

export function App() {
  useEffect(() => installAudioUnlock(), [])
  // The service worker (public/lite-sw.js) serves the skins' images as pixel-identical WebP and
  // keeps them, so skins open fast and reopen instantly. Every production visitor gets it (it
  // needs HTTPS); in development only with ?lite=1, and a worker left from that is removed.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    if (process.env.NODE_ENV === "production" || liteForced()) {
      navigator.serviceWorker.register("/lite-sw.js").catch(() => {})
      return
    }
    navigator.serviceWorker
      .getRegistrations()
      .then((all) => all.filter((r) => (r.active ?? r.waiting ?? r.installing)?.scriptURL.endsWith("/lite-sw.js")).forEach((r) => r.unregister()))
      .catch(() => {})
  }, [])
  // Links to other sites always open in a new tab, so the music keeps playing here.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!a) return
      const url = new URL(a.href, window.location.href)
      if (url.origin === window.location.origin || !/^https?:$/.test(url.protocol)) return
      trackOutbound(url.href)
      if (a.target === "_blank") return
      a.target = "_blank"
      a.rel = "noopener noreferrer"
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  return (
    <PlayerProvider>
      <Shell />
    </PlayerProvider>
  )
}

function Shell() {
  const [savedSkinId, setSavedSkinId] = usePref("_app", "skin", SKINS[0].id)
  // undefined until mounted: the URL decides, and nothing renders before that (hydration-safe).
  const [skinId, setSkinId] = useState<string | null | undefined>(undefined)
  // The skin on screen, for telling back / forward apart in analytics.
  const shown = useRef<string | null>(null)
  useEffect(() => {
    shown.current = skinId ?? null
  }, [skinId])

  useEffect(() => {
    const titleOf = (id: string) => SKINS.find((s) => s.id === id)?.title ?? id
    // method: "link" for the page's own address (a shared link, a reload), "back_forward" after.
    const sync = (method: "link" | "back_forward") => {
      const next = urlSkin()
      const current = shown.current
      if (next && next !== current) track("skin_open", { skin_id: next, skin_title: titleOf(next), method })
      else if (!next && current && method === "back_forward") track("return_home", { via: "back_forward", skin_id: current })
      shown.current = next
      setSkinId(next)
    }
    sync("link")
    const onPop = () => sync("back_forward")
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  const enter = useCallback(
    (id: string) => {
      window.history.pushState({ fromHome: true }, "", skinUrl(id))
      setSavedSkinId(id)
      setSkinId(id)
    },
    [setSavedSkinId],
  )
  const switchSkin = useCallback(
    (id: string) => {
      window.history.replaceState(window.history.state, "", skinUrl(id))
      setSavedSkinId(id)
      setSkinId(id)
    },
    [setSavedSkinId],
  )
  const home = useCallback(() => {
    // Came from the home screen: step back in history; opened by link: add home on top.
    if (window.history.state?.fromHome) window.history.back()
    else {
      window.history.pushState(null, "", skinUrl(null))
      setSkinId(null)
    }
  }, [])

  if (skinId === undefined) return null
  return skinId ? (
    <Stage skinId={skinId} onSwitch={switchSkin} onHome={home} />
  ) : (
    <SkinPicker initialId={savedSkinId} onEnter={enter} />
  )
}
