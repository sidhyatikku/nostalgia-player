"use client"

// World of Warcraft information window (warcraft.wms infoView, forced to 401x360 on load):
// a 16-page content browser. About the Game (2 pages), Awards and Honors (3), Screenshots (10)
// and Web Destinations (1), each page fading in over the previous one (showInfo / infoNavNext /
// infoNavPrev / navCheck / endAlphaBlend, js:2495-2600). The link hotspots only appear once a
// page has finished fading in.

import { useEffect, useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { useAlphaBlend } from "@/components/wmp/motion"
import { assets, type ImageName, type MapName } from "./assets.gen"
import { ThemedFrame, themed, useThemeFollower } from "./theme"

const I = assets.images
const M = assets.maps

/** The skin's 2004-05 links, opened as Internet Archive snapshots (the affiliate shop links and
 *  the session-id awards URL go to the nearest archived page). Each pins an exact 14-digit
 *  snapshot timestamp, which openArchived puts in the URL as it would a year. */
const wayback = (stamp: number, url: string) => () => openArchived(stamp, url)
const LINK = {
  wow: wayback(20051231233807, "http://www.worldofwarcraft.com/"),
  shop: wayback(20051219030713, "http://shop.blizzard.com/"),
  gamespot: wayback(20051229052403, "http://www.gamespot.com/gamespot/features/all/bestof2004/day6w_2.html"),
  gamespy: wayback(20051224201337, "http://goty.gamespy.com/2004/pc/index12.html"),
  ign: wayback(20051231124711, "http://bestof.ign.com/2004/pc/7.html"),
  actiontrip: wayback(20051227192141, "http://www.actiontrip.com/features/bestof2004.phtml"),
  gamerevolution: wayback(20050405125343, "http://gr.bolt.com/articles/awards/2004/overall2.htm"),
  oneup: wayback(20051228194643, "http://www.1up.com/do/feature?cId=3137663"),
  awards: wayback(20060104084519, "http://www.worldofwarcraft.com/misc/awards.html"),
  trailer: wayback(20060101195853, "http://www.worldofwarcraft.com/trailer/"),
  winxp: wayback(20051231082100, "http://www.microsoft.com/windowsxp/using/games/default.mspx"),
}

type LinkSpot = { x: number; y: number; elements: { color: string; tooltip: string; onClick: () => void }[] }

/** link1..link5 (wms:486-518), positioned relative to menuBack. */
const LINKS: LinkSpot[] = [
  {
    x: 13,
    y: 163,
    elements: [
      { color: "0000ff", tooltip: "Click to learn more about World of Warcraft", onClick: LINK.wow },
      { color: "0033ff", tooltip: "Order your copy of World of Warcraft", onClick: LINK.shop },
    ],
  },
  { x: 19, y: 175, elements: [{ color: "0000ff", tooltip: "Gamespot: Game of the Year", onClick: LINK.gamespot }] },
  {
    x: 14,
    y: 61,
    elements: [
      { color: "0000ff", tooltip: "GameSpy: RPG or MMORPG Game of the Year", onClick: LINK.gamespy },
      { color: "0033ff", tooltip: "IGN: Best Persistent World Game", onClick: LINK.ign },
      { color: "0066ff", tooltip: "Action Trip: Game of the Year", onClick: LINK.actiontrip },
    ],
  },
  {
    x: 14,
    y: 61,
    elements: [
      { color: "0000ff", tooltip: "Game Revolution: Best Overall Game", onClick: LINK.gamerevolution },
      { color: "0033ff", tooltip: "1UP: Best MMO, 2004", onClick: LINK.oneup },
      {
        color: "0066ff",
        tooltip: "Click here for a complete list of World of Warcraft's Awards and Honors",
        onClick: LINK.awards,
      },
    ],
  },
  {
    x: 51,
    y: 95,
    elements: [
      { color: "0000ff", tooltip: "World of Warcraft homepage", onClick: LINK.wow },
      { color: "0033ff", tooltip: "World of Warcraft trailer", onClick: LINK.trailer },
      { color: "0066ff", tooltip: "Buy World of Warcraft Now!", onClick: LINK.shop },
      { color: "0099ff", tooltip: "Game with Windows XP", onClick: LINK.winxp },
    ],
  },
]

const MENU_X = 40
const MENU_Y = 44
const W = 401
const H = 360

export function InfoView({ onClose }: { onClose: () => void }) {
  const theme = useThemeFollower(500) // timerInterval="500" onTimer="htcpInfo()"
  const c = theme.color
  // The script's globals: infoMode, navGo, navLimit.
  const g = useRef({ infoMode: 0, navGo: 1, navLimit: 1 })
  const [menuBg, setMenuBg] = useState<ImageName>("c_back.jpg")
  const [subImg, setSubImg] = useState<ImageName | null>(null)
  const subImgRef = useRef<ImageName | null>(null)
  const [menuButtons, setMenuButtons] = useState(true)
  const [returnVisible, setReturnVisible] = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [nav, setNav] = useState({ prev: true, next: true })
  const [links, setLinks] = useState([false, false, false, false, false])

  // endAlphaBlend(): a fully faded-in page shows its hotspots, then becomes menuBack's
  // background so the next page cross-fades over it. A finished fade-out returns early.
  const endAlphaBlend = (alpha: number) => {
    const { infoMode, navGo } = g.current
    const full = alpha === 255
    const show = (n: number) => setLinks((l) => l.map((v, i) => (i === n - 1 ? true : v)))
    if (infoMode === 1 && navGo === 2 && full) show(1)
    if (infoMode === 2 && navGo === 1 && full) show(2)
    if (infoMode === 2 && navGo === 2 && full) show(3)
    if (infoMode === 2 && navGo === 3 && full) show(4)
    if (infoMode === 4 && navGo === 1 && full) show(5)
    if (alpha === 0) return
    if (subImgRef.current) setMenuBg(subImgRef.current)
  }
  const infoSub = useAlphaBlend(0, endAlphaBlend)

  // The pages aren't preloaded with the skin; fetch them once this window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  // navCheck(): bounds for the arrows, then the page fades in from 50 to 255 over 400 ms.
  const navCheck = () => {
    const { navGo, navLimit } = g.current
    if (navGo === 1) setNav({ prev: false, next: true })
    else if (navGo === navLimit) setNav({ prev: true, next: false })
    else setNav({ prev: true, next: true })
    infoSub.alphaBlendTo(255, 400)
  }

  // infoNavNext() / infoNavPrev() (identical bodies). link5 is never hidden here.
  const infoNav = () => {
    const { infoMode, navGo } = g.current
    infoSub.setAlpha(50)
    const img = `c_sub_${infoMode}_${navGo}.jpg` as ImageName
    subImgRef.current = img
    setSubImg(img)
    navCheck()
    setLinks((l) => [false, false, false, false, l[4]])
  }

  // showInfo(menu, nav, infoGo)
  const showInfo = (menu: boolean, navOn: boolean, infoGo: 0 | 1 | 2 | 3 | 4) => {
    setReturnVisible(menu)
    setNavVisible(navOn)
    setMenuButtons(false)
    setMenuBg("c_back.jpg")
    const m = g.current
    switch (infoGo) {
      case 0:
        setMenuButtons(true)
        infoSub.alphaBlendTo(0, 500)
        setLinks([false, false, false, false, false])
        break
      case 1: // story
        m.infoMode = 1
        m.navGo = 1
        m.navLimit = 2
        infoNav()
        break
      case 2: // awards
        m.infoMode = 2
        m.navGo = 1
        m.navLimit = 3
        infoNav()
        break
      case 3: // screenshots
        m.infoMode = 3
        m.navGo = 1
        m.navLimit = 10
        infoNav()
        break
      case 4: // links
        m.infoMode = 4
        m.navGo = 1
        m.navLimit = 1
        infoNav()
        break
    }
  }

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      <ThemedFrame kind="i" w={W} h={H} gold={theme} />

      <ImageButton
        x={W - 79}
        y={20}
        z={20}
        img={themed("pl_close_no", c)}
        hover={themed("pl_close_hov", c)}
        down={themed("pl_close_do", c)}
        tooltip="Close"
        onClick={onClose}
      />

      {/* menuBack */}
      <Layer x={MENU_X} y={MENU_Y} z={20} img={I[menuBg]}>
        <ButtonGroup
          x={17}
          y={144}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={menuButtons}
          elements={[
            { color: "0000ff", tooltip: "About the Game", onClick: () => showInfo(true, true, 1) },
            { color: "0033ff", tooltip: "Awards and Honors", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "Screenshots", onClick: () => showInfo(true, true, 3) },
            { color: "0099ff", tooltip: "Web Destinations", onClick: () => showInfo(true, false, 4) },
          ]}
        />
      </Layer>

      {/* infoSub */}
      <Layer
        x={MENU_X}
        y={MENU_Y}
        z={22}
        w={320}
        h={287}
        img={subImg ? I[subImg] : null}
        opacity={infoSub.opacity}
        fadeMs={infoSub.fadeMs}
        passThrough
      />

      {/* link1..link5: invisible until their page has faded in */}
      {LINKS.map((spot, i) => {
        const n = i + 1
        return (
          <ButtonGroup
            key={n}
            x={MENU_X + spot.x}
            y={MENU_Y + spot.y}
            z={25}
            img={I[`c_link_${n}_no.jpg` as ImageName]}
            hover={I[`c_link_${n}_hov.jpg` as ImageName]}
            down={I[`c_link_${n}_no.jpg` as ImageName]}
            map={M[`c_link_${n}_map.png` as MapName]}
            visible={links[i]}
            elements={spot.elements}
          />
        )
      })}

      {/* Prev / Return To Menu / Next. The arrows run infoNavPrev(navGo--) / infoNavNext(navGo++):
          the argument expression moves the global page number before the page is built. */}
      <ImageButton
        x={MENU_X + 10}
        y={MENU_Y + 246}
        z={23}
        img={I["c_nav_prev_no.png"]}
        hover={I["c_nav_prev_hov.png"]}
        down={I["c_nav_prev_do.png"]}
        disabledImg={I["c_nav_prev_dis.png"]}
        visible={navVisible}
        enabled={nav.prev}
        tooltip="Previous"
        onClick={() => {
          g.current.navGo--
          infoNav()
        }}
      />
      <ImageButton
        x={MENU_X + 128}
        y={MENU_Y + 246}
        z={25}
        img={I["c_menu_return_no.png"]}
        hover={I["c_menu_return_hov.png"]}
        down={I["c_menu_return_do.png"]}
        visible={returnVisible}
        tooltip="Return To Menu"
        onClick={() => showInfo(false, false, 0)}
      />
      <ImageButton
        x={MENU_X + 283}
        y={MENU_Y + 246}
        z={23}
        img={I["c_nav_next_no.png"]}
        hover={I["c_nav_next_hov.png"]}
        down={I["c_nav_next_do.png"]}
        disabledImg={I["c_nav_next_dis.png"]}
        visible={navVisible}
        enabled={nav.next}
        tooltip="Next"
        onClick={() => {
          g.current.navGo++
          infoNav()
        }}
      />
    </div>
  )
}
