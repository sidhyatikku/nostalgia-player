"use client"

// The Last Samurai information window (samurai_e.wms infoView, forced to its 378x394 minimum on
// load): Trailers, Gallery (10 pages), About The Story (5 pages) and Web Destinations, each page
// fading in over the previous one. showInfo / infoNavNext / infoNavPrev / navCheck /
// endAlphaBlend (js:854-945) are ported statement for statement.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { useAlphaBlend } from "@/components/wmp/motion"
import { assets, type ImageName } from "./assets.gen"
import { StyledFrame, useFrameStyle } from "./frame"
import { GoldClose } from "./side-views"

const I = assets.images
const M = assets.maps

export const INFO_W = 378
export const INFO_H = 394

/** The skin's 2003 links and streams, opened as Internet Archive snapshots. */
const wayback = (url: string, year = 2004) => () => openArchived(year, url)
const SITE = wayback("http://lastsamurai.warnerbros.com/")
/** openFile(url) loaded these .asx streams straight into the player; the archive kept the .asx files only. */
const stream = (path: string) => wayback(`http://raincloud.warnerbros.com/wbmovies/lastsamurai/${path}.asx`, 2006)
const STREAMS = [
  { color: "0000ff", tooltip: "Click To View 56K Trailer", path: "trailer/trailer_56" },
  { color: "0033ff", tooltip: "Click To View 100K Trailer", path: "trailer/trailer_100" },
  { color: "0066ff", tooltip: "Click To View 300K Trailer", path: "trailer/trailer_300" },
  { color: "0099ff", tooltip: "Click To View 500K Trailer", path: "trailer/trailer_500" },
  { color: "00ccff", tooltip: "Click To View 56K Teaser", path: "teaser/teaser_56" },
  { color: "00ffff", tooltip: "Click To View 100K Teaser", path: "teaser/teaser_100" },
  { color: "00ffcc", tooltip: "Click To View 300K Teaser", path: "teaser/teaser_300" },
  { color: "00ff99", tooltip: "Click To View 500K Teaser", path: "teaser/teaser_500" },
]

// menuBack's position; the nav buttons and links are placed relative to it.
const MX = 39
const MY = 39

/** The nav subviews (47x17, 58x16) are smaller than their buttons: WMP clips them. */
function Clip({ x, y, w, h, z, visible, children }: { x: number; y: number; w: number; h: number; z: number; visible: boolean; children: ReactNode }) {
  return (
    <Layer x={MX + x} y={MY + y} z={z} w={w} h={h} visible={visible} style={{ overflow: "hidden" }}>
      {children}
    </Layer>
  )
}

export function InfoView({ onClose }: { onClose: () => void }) {
  const style = useFrameStyle() // timerInterval="500" onTimer="checkInfoColor()"
  // The script's globals: infoMode, navGo, navLimit.
  const g = useRef({ infoMode: 0, navGo: 1, navLimit: 1 })
  const [menuBg, setMenuBg] = useState<ImageName>("c_back.jpg")
  const [subImg, setSubImg] = useState<ImageName | null>(null)
  const subImgRef = useRef<ImageName | null>(null)
  const [menuButtons, setMenuButtons] = useState(true)
  const [returnVisible, setReturnVisible] = useState(false)
  const [navVisible, setNavVisible] = useState(false)
  const [nav, setNav] = useState({ prev: true, next: true })
  const [links, setLinks] = useState([false, false, false])

  // endAlphaBlend(): a link appears only once its page has fully faded in, "Click For More
  // Photos" only on the last Gallery page. A fade-out returns early; a finished fade-in becomes
  // menuBack's background, so the next page cross-fades over it.
  const endAlphaBlend = (alpha: number) => {
    const { infoMode, navGo } = g.current
    const show = (n: number) => setLinks((l) => l.map((v, i) => (i === n ? true : v)))
    if (infoMode === 2 && navGo === 10 && alpha === 255) show(0)
    if (infoMode === 3 && navGo === 1 && alpha === 255) show(1)
    if (infoMode === 4 && navGo === 1 && alpha === 255) show(2)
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

  // navCheck(): bounds for the arrows, then the page fades in from 50 to 255 over 500 ms.
  const navCheck = () => {
    const { navGo, navLimit } = g.current
    if (navGo === 1) setNav({ prev: false, next: true })
    else if (navGo === navLimit) setNav({ prev: true, next: false })
    else setNav({ prev: true, next: true })
    infoSub.alphaBlendTo(255, 500)
  }

  // infoNavNext() / infoNavPrev(): identical bodies; every page change hides all three links.
  const infoNav = () => {
    const { infoMode, navGo } = g.current
    infoSub.setAlpha(50)
    const img = `c_sub_${infoMode}_${navGo}.jpg` as ImageName
    subImgRef.current = img
    setSubImg(img)
    navCheck()
    setLinks([false, false, false])
  }

  // showInfo(menu, nav, infoGo)
  const showInfo = (menu: boolean, navOn: boolean, infoGo: 0 | 1 | 2 | 3 | 4) => {
    setReturnVisible(menu)
    setNavVisible(navOn)
    setMenuButtons(false)
    setMenuBg("c_back.jpg")
    const m = g.current
    const LIMITS = { 1: 5, 2: 10, 3: 1, 4: 1 } // info, images, links (trailers), links
    if (infoGo === 0) {
      setMenuButtons(true)
      infoSub.alphaBlendTo(0, 500)
      setLinks([false, false, false])
      return
    }
    m.infoMode = infoGo
    m.navGo = 1
    m.navLimit = LIMITS[infoGo]
    infoNav()
  }

  return (
    <div style={{ position: "relative", width: INFO_W, height: INFO_H }}>
      <StyledFrame w={INFO_W} h={INFO_H} style={style} />

      {style === 1 ? (
        <ButtonGroup
          x={Math.round((INFO_W - I["f_close_no.png"].w) / 2)}
          y={9}
          z={20}
          img={I["f_close_no.png"]}
          hover={I["f_close_hov.png"]}
          down={I["f_close_do.png"]}
          map={M["f_close_map.png"]}
          elements={[{ color: "0000ff", tooltip: "Close", onClick: onClose }]}
        />
      ) : (
        <GoldClose w={INFO_W} onClose={onClose} />
      )}

      {/* menuBack */}
      <Layer x={MX} y={MY} z={20} img={I[menuBg]}>
        <ButtonGroup
          x={38}
          y={128}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          visible={menuButtons}
          elements={[
            { color: "0000ff", tooltip: "Trailers", onClick: () => showInfo(true, false, 3) },
            { color: "0033ff", tooltip: "Gallery", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "About The Story", onClick: () => showInfo(true, true, 1) },
            { color: "0099ff", tooltip: "Web Destinations", onClick: () => showInfo(true, false, 4) },
          ]}
        />
      </Layer>

      {/* infoSub (zIndex 20, declared after menuBack, so it draws over it) */}
      <Layer
        x={MX}
        y={MY}
        z={21}
        w={300}
        h={240}
        img={subImg ? I[subImg] : null}
        opacity={infoSub.opacity}
        fadeMs={infoSub.fadeMs}
        passThrough
      />

      {/* Prev / Return To Menu / Next. The arrows run infoNavPrev(navGo--) / infoNavNext(navGo++):
          the argument expression moves the global page number before the page is built. */}
      <Clip x={17} y={221} w={47} h={17} z={22} visible={navVisible}>
        <ImageButton
          img={I["c_nav_prev_no.png"]}
          hover={I["c_nav_prev_hov.png"]}
          down={I["c_nav_prev_do.png"]}
          disabledImg={I["c_nav_prev_dis.png"]}
          enabled={nav.prev}
          tooltip="Previous"
          onClick={() => {
            g.current.navGo--
            infoNav()
          }}
        />
      </Clip>
      <Clip x={122} y={225} w={58} h={16} z={25} visible={returnVisible}>
        <ImageButton
          img={I["c_menu_return_no.png"]}
          hover={I["c_menu_return_hov.png"]}
          down={I["c_menu_return_do.png"]}
          tooltip="Return To Menu"
          onClick={() => showInfo(false, false, 0)}
        />
      </Clip>
      <Clip x={264} y={221} w={47} h={17} z={22} visible={navVisible}>
        <ImageButton
          img={I["c_nav_next_no.png"]}
          hover={I["c_nav_next_hov.png"]}
          down={I["c_nav_next_do.png"]}
          disabledImg={I["c_nav_next_dis.png"]}
          enabled={nav.next}
          tooltip="Next"
          onClick={() => {
            g.current.navGo++
            infoNav()
          }}
        />
      </Clip>

      {/* link1: "Click For More Photos", last Gallery page */}
      <ImageButton
        x={MX + 36}
        y={MY + 111}
        z={23}
        img={I["c_link1_no.png"]}
        hover={I["c_link1_hov.png"]}
        down={I["c_link1_no.png"]}
        visible={links[0]}
        tooltip="Click For More Photos"
        onClick={SITE}
      />
      {/* link2: the Trailers page's eight trailer / teaser streams */}
      <ButtonGroup
        x={MX + 58}
        y={MY + 31}
        z={23}
        img={I["c_link2_no.png"]}
        hover={I["c_link2_hov.png"]}
        down={I["c_link2_no.png"]}
        map={M["c_link2_map.png"]}
        visible={links[1]}
        elements={STREAMS.map((s) => ({ color: s.color, tooltip: s.tooltip, onClick: stream(s.path) }))}
      />
      {/* link3: Web Destinations */}
      <ButtonGroup
        x={MX + 14}
        y={MY + 94}
        z={23}
        img={I["c_link3_no.png"]}
        hover={I["c_link3_hov.png"]}
        down={I["c_link3_no.png"]}
        map={M["c_link3_map.png"]}
        visible={links[2]}
        elements={[
          { color: "0000ff", tooltip: "Visit The Last Samurai Website", onClick: SITE },
          {
            color: "0033ff",
            tooltip: "Learn More About Windows Media Player 9 Series",
            onClick: wayback("http://go.microsoft.com/fwlink/?LinkId=20219"),
          },
        ]}
      />
    </div>
  )
}
