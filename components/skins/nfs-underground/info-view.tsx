"use client"

// Need For Speed Underground information window (nfs.wms infoView, 413x354), TSF's "Marketing
// i-Mode": About The Game, a 4-page story, 9 screenshots and Web Destinations, cross-faded
// page to page (nfs.js showInfo / infoNavNext / navCheck / endAlphaBlend, js:1778-1866).
// Opening it plays imode.wav, an 18-second music clip (loadInfoPrefs, js:1768-1776).

import { useEffect, useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { blend, fadeStyle, type Blend } from "@/components/wmp/motion"
import { useLater } from "@/components/wmp/timers"
import type { WindowApi } from "@/components/wmp/window"
import { assets } from "./assets.gen"
import { Frame, useHtcpFollower, type PlaySound } from "./side-views"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

type ImageName = keyof typeof I

/** The skin's 2003 links, sent to the Internet Archive since the originals are gone. */
const LINKS = {
  nfs: "https://web.archive.org/web/2004/http://www.needforspeed.com/",
  xpExtras: "https://web.archive.org/web/2004/http://www.microsoft.com/windowsxp/games/downloads/xpextras.asp",
}

/** menuBack's position; infoSub, link1 and the nav buttons are placed relative to it. */
const MX = 37
const MY = 35

/** navLimit per section (showInfo, js:1788-1822). */
const LIMIT: Record<number, number> = { 1: 1, 2: 4, 3: 9, 4: 1 }

export function InfoView({
  win,
  onClose,
  powered,
  playSound,
}: {
  win: WindowApi
  onClose: () => void
  powered: boolean
  playSound: PlaySound
}) {
  const htcp = useHtcpFollower()
  const later = useLater()
  const [infoMode, setInfoMode] = useState(0)
  const [navGo, setNavGo] = useState(1)
  const [menuBg, setMenuBg] = useState<ImageName>("c_back.jpg")
  const [sub, setSub] = useState<{ img: ImageName | null; alpha: Blend }>({ img: null, alpha: blend(0) })
  const [menuButtons, setMenuButtons] = useState(true)
  const [returnVisible, setReturnVisible] = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [linkVisible, setLinkVisible] = useState(false)
  // Latest values for the fade-end callback.
  const live = useRef({ infoMode: 0, navGo: 1, sub: sub as typeof sub })

  // loadInfoPrefs(): checkSoundPref('imode.wav') each time the window opens (once audio is allowed).
  const played = useRef(false)
  useEffect(() => {
    if (!powered || played.current) return
    played.current = true
    playSound("imode.wav")
  }, [powered, playSound])

  // Gallery pages aren't preloaded with the skin; fetch them once this window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  const setSubState = (s: typeof sub) => {
    live.current.sub = s
    setSub(s)
  }

  /** endAlphaBlend() (js:1858-1866). */
  const endAlphaBlend = () => {
    const { infoMode: mode, navGo: go, sub: s } = live.current
    if (mode === 4 && go === 1 && s.alpha.a / 255 === 1) setLinkVisible(true)
    if (s.alpha.a / 255 === 0 || !s.img) return
    setMenuBg(s.img)
  }

  /** infoSub.alphaBlendTo(a, ms): onEndAlphaBlend fires after ms. */
  const alphaBlendTo = (img: ImageName | null, a: number, ms: number) => {
    setSubState({ img, alpha: blend(a, ms) })
    later(endAlphaBlend, ms)
  }

  /** infoNavNext() / infoNavPrev() + navCheck(): alphaBlend = 50, new page, fade to 255 in 400 ms. */
  const showPage = (mode: number, go: number) => {
    const img = `c_sub_${mode}_${go}.jpg` as ImageName
    live.current.navGo = go
    setNavGo(go)
    setSubState({ img, alpha: blend(50) })
    setLinkVisible(false)
    requestAnimationFrame(() => requestAnimationFrame(() => alphaBlendTo(img, 255, 400)))
  }

  /** showInfo(menu, nav, infoGo) */
  const showInfo = (menu: boolean, nav: boolean, go: number) => {
    setReturnVisible(menu)
    setNavVisible(nav)
    setMenuButtons(false)
    setMenuBg("c_back.jpg")
    if (go === 0) {
      setMenuButtons(true)
      alphaBlendTo(live.current.sub.img, 0, 500)
      setLinkVisible(false)
      return
    }
    live.current.infoMode = go
    setInfoMode(go)
    showPage(go, 1)
  }

  // navCheck(): first page disables Previous; the last one disables Next.
  const navLimit = LIMIT[infoMode] ?? 1
  const prevEnabled = navGo !== 1
  const nextEnabled = navGo === 1 || navGo !== navLimit

  return (
    <Frame win={win} htcp={htcp} topRight="f_top_right" botRight="info_bot_right">
      <ImageButton
        x={win.w - 68}
        y={6}
        z={20}
        img={I["m_close_no.png"]}
        hover={I["m_close_hov.png"]}
        down={I["m_close_do.png"]}
        tooltip="Close"
        onClick={onClose}
      />

      {/* c_back.png: the panel, with the Skyline's bumper poking out past the frame */}
      <Layer x={14} y={34} z={19} img={I["c_back.png"]} shaped />

      <Layer x={MX} y={MY} z={20} img={I[menuBg]}>
        <ButtonGroup
          x={134}
          y={68}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={menuButtons}
          elements={[
            { color: "0000ff", tooltip: "About The Game", onClick: () => showInfo(true, false, 1) },
            { color: "0033ff", tooltip: "Story", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "Screenshots", onClick: () => showInfo(true, true, 3) },
            { color: "0099ff", tooltip: "Web Destinations", onClick: () => showInfo(true, false, 4) },
          ]}
        />
      </Layer>

      <Layer
        x={MX}
        y={MY}
        z={21}
        w={338}
        h={219}
        img={sub.img ? I[sub.img] : null}
        passThrough
        style={fadeStyle(sub.alpha)}
      />

      {/* link1: only after the Web Destinations page has fully faded in */}
      <Layer x={MX + 90} y={MY + 83} z={24} w={163} h={49} visible={linkVisible}>
        <ButtonGroup
          img={I["c_link_no.jpg"]}
          hover={I["c_link_hov.jpg"]}
          down={I["c_link_no.jpg"]}
          map={M["c_link_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Visit The Need For Speed Website",
              onClick: () => openExternal(LINKS.nfs),
            },
            {
              color: "0066ff",
              tooltip: "Windows XP Extras",
              onClick: () => openExternal(LINKS.xpExtras),
            },
          ]}
        />
      </Layer>

      <ImageButton
        x={MX + 10}
        y={MY + 191}
        z={25}
        img={I["c_menu_return_no.png"]}
        hover={I["c_menu_return_hov.png"]}
        down={I["c_menu_return_do.png"]}
        visible={returnVisible}
        tooltip="Return To Menu"
        onClick={() => showInfo(false, false, 0)}
      />
      {navVisible && (
        <>
          <ImageButton
            x={MX + 286}
            y={MY + 191}
            z={23}
            img={I["c_nav_prev_no.png"]}
            hover={I["c_nav_prev_hov.png"]}
            down={I["c_nav_prev_do.png"]}
            disabledImg={I["c_nav_prev_dis.png"]}
            enabled={prevEnabled}
            tooltip="Previous"
            onClick={() => showPage(infoMode, navGo - 1)}
          />
          <ImageButton
            x={MX + 311}
            y={MY + 191}
            z={23}
            img={I["c_nav_next_no.png"]}
            hover={I["c_nav_next_hov.png"]}
            down={I["c_nav_next_do.png"]}
            disabledImg={I["c_nav_next_dis.png"]}
            enabled={nextEnabled}
            tooltip="Next"
            onClick={() => showPage(infoMode, navGo + 1)}
          />
        </>
      )}
    </Frame>
  )
}
