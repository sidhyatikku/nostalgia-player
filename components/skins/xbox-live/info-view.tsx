"use client"

// Xbox: Live Remix info window (xlive.wms infoView, forced to 415x409 on load), opened from the
// XBOX LIVE badge: an orange Xbox Live page with three links and a Next arrow, leading to a
// two-page Windows Media 9 Series slideshow (xlive.js showInfo / infoNavNext / infoNavPrev /
// navCheck).

import { useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { assets } from "./assets.gen"
import { CloseButton, Frame } from "./frame"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const M = assets.maps

/** The 2003 links, sent to the Internet Archive. */
const LINKS = {
  live: "https://web.archive.org/web/2003/http://www.xbox.com/live/",
  retailers: "https://web.archive.org/web/2003/http://www.xbox.com/live/xboxlive-retailers.htm",
  games: "https://web.archive.org/web/2003/http://www.xbox.com/LIVE/xboxlive-games.htm",
  wm9: "https://web.archive.org/web/2003/http://go.microsoft.com/fwlink/?linkid=10561",
  windowsMedia: "https://web.archive.org/web/2003/http://www.windowsmedia.com/",
}
const launch = (url: string) => () => openExternal(url)

type Page = "c_sub_1_1.jpg" | "c_sub_1_2.jpg"

/** menuBack's position; the nav and links are placed from it. */
const MX = 37
const MY = 38

export function InfoView({ w, h, onClose }: { w: number; h: number; onClose: () => void }) {
  // Script globals: infoMode, navGo, navLimit.
  const nav = useRef({ infoMode: 0, navGo: 1, navLimit: 2 })
  const [menuNext, setMenuNext] = useState(true)
  const [navVisible, setNavVisible] = useState(false)
  const [navState, setNavState] = useState({ prev: true, next: true })
  /** infoSub.backgroundImage ("" until a page is shown; c_sub_1_0.jpg doesn't exist) */
  const [page, setPage] = useState<Page | null>(null)
  const [links, setLinks] = useState({ link1: false, link2: false })

  // showInfo(menu, nav, infoGo). The script passes 'true' / 'false' as strings; WMP coerced them.
  const showInfo = (menu: boolean, navOn: boolean, infoGo: 0 | 1) => {
    setMenuNext(menu)
    setNavVisible(navOn)
    if (infoGo === 0) {
      setPage(null)
      setMenuNext(true)
      return
    }
    nav.current = { infoMode: 1, navGo: 1, navLimit: 2 }
    infoNav()
  }

  /** infoNavNext() / infoNavPrev(): the same body, after navGo++ / navGo--. */
  const infoNav = () => {
    const { infoMode, navGo } = nav.current
    const img = `c_sub_${infoMode}_${navGo}.jpg`
    setPage(img in I ? (img as Page) : null)
    navCheck()
  }

  // navCheck(). Note page 1's Previous stays enabled: pressing it asks for c_sub_1_0.jpg
  // (missing) and then falls back to the menu.
  const navCheck = () => {
    const { infoMode, navGo, navLimit } = nav.current
    if (navGo === 0) {
      setNavState({ prev: false, next: true })
      showInfo(true, false, 0)
    } else if (navGo === navLimit) {
      setNavState({ prev: true, next: false })
    } else {
      setNavState({ prev: true, next: true })
    }
    if (infoMode === 1 && navGo === 1) setLinks({ link1: true, link2: false })
    else if (infoMode === 1 && navGo === 2) setLinks({ link1: false, link2: true })
    else setLinks({ link1: false, link2: false })
  }

  return (
    <Frame w={w} h={h}>
      <CloseButton w={w} onClick={onClose} />

      <Layer x={MX} y={MY} z={20} img={I["c_back.jpg"]}>
        <ButtonGroup
          x={6}
          y={250}
          img={I["c_web_no.png"]}
          hover={I["c_web_hov.png"]}
          down={I["c_web_do.png"]}
          map={M["c_web_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Xbox Live Information", onClick: launch(LINKS.live) },
            { color: "0033ff", tooltip: "Get Xbox Live", onClick: launch(LINKS.retailers) },
            { color: "0066ff", tooltip: "Xbox Live Games", onClick: launch(LINKS.games) },
          ]}
        />
        <ImageButton
          x={307}
          y={309}
          img={I["c_next_no.png"]}
          hover={I["c_next_hov.png"]}
          down={I["c_next_do.png"]}
          visible={menuNext}
          tooltip="Next"
          onClick={() => showInfo(false, true, 1)}
        />
      </Layer>

      {/* infoSub: covers the menu while a page shows (an empty one lets the menu's clicks through) */}
      <Layer x={MX} y={MY} z={20} img={page ? I[page] : null} />

      <ButtonGroup
        x={MX + 278}
        y={MY + 307}
        z={20}
        img={I["c_nav_no.png"]}
        hover={I["c_nav_hov.png"]}
        down={I["c_nav_do.png"]}
        disabledImg={I["c_nav_dis.png"]}
        map={M["c_nav_map.png"]}
        visible={navVisible}
        elements={[
          {
            color: "0000ff",
            tooltip: "Previous",
            enabled: navState.prev,
            onClick: () => {
              nav.current.navGo--
              infoNav()
            },
          },
          {
            color: "0066ff",
            tooltip: "Next",
            enabled: navState.next,
            onClick: () => {
              nav.current.navGo++
              infoNav()
            },
          },
        ]}
      />

      <Layer x={MX + 19} y={MY + 240} z={20} w={271} h={17}>
        <ImageButton
          img={I["c_link_1_no.png"]}
          hover={I["c_link_1_hov.png"]}
          down={I["c_link_1_no.png"]}
          visible={links.link1}
          tooltip="Visit The WindowsMedia 9 Series Homepage"
          onClick={launch(LINKS.wm9)}
        />
        <ImageButton
          img={I["c_link_2_no.png"]}
          hover={I["c_link_2_hov.png"]}
          down={I["c_link_2_no.png"]}
          visible={links.link2}
          tooltip="Visit WindowsMedia.com"
          onClick={launch(LINKS.windowsMedia)}
        />
      </Layer>
    </Frame>
  )
}
