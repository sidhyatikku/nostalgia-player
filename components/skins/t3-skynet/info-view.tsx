"use client"

// T3 information window (t3.wms <view id="infoView">, forced to 461x302 by loadInfoPrefs):
// "Terminator 3: Rise of the Machines" content mode. About The Story (6 pages), Scenes From
// The Film (7 stills), Trailer (four bitrates) and Web Destinations, whose second page, behind
// the arrow, holds four fan-art links (t3.js showInfo / infoNavNext / infoNavPrev / navCheck).

import { useEffect, useRef, useState } from "react"
import { ButtonGroup } from "@/components/wmp/button-group"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { assets } from "./assets.gen"
import { Frame } from "./frame"

const I = assets.images
const M = assets.maps

type ImageName = keyof typeof I

/** The skin's 2003 links, sent to the Internet Archive since the originals are gone. */
const open = (url: string) => () => openArchived(2003, url)
const TRAILER = "http://raincloud.warnerbros.com/wbmovies/terminator3/skin/trailer_"
const FAN_ART = "http://www.terminator3.com/email_receiver/?cid="

/** menuBack's position; every overlay is placed relative to it. */
const MX = 24
const MY = 43

export const INFO_W = 461
export const INFO_H = 302

type Mode = 0 | 1 | 2 | 3 | 4

export function InfoView({ onClose }: { onClose: () => void }) {
  const [page, setPage] = useState<ImageName | null>(null) // infoSub.backgroundImage
  const [menuVisible, setMenuVisible] = useState(true) // menuBack.visible
  const [returnVisible, setReturnVisible] = useState(false) // infoMenuBack.visible
  const [navVisible, setNavVisible] = useState(false) // infoNavSub.visible
  const [trailerVisible, setTrailerVisible] = useState(false)
  const [linkVisible, setLinkVisible] = useState(false)
  const [link2Visible, setLink2Visible] = useState(false)
  const [navPrev, setNavPrev] = useState(false)
  const [navNext, setNavNext] = useState(true)
  // Script globals: infoMode, navGo, navLimit.
  const g = useRef({ infoMode: 0 as Mode, navGo: 1, navLimit: 1 })

  // Pages aren't preloaded with the skin; fetch them once this window opens.
  useEffect(() => {
    Object.entries(I)
      .filter(([n]) => n.startsWith("c_sub_"))
      .forEach(([, img]) => {
        new Image().src = img.src
      })
  }, [])

  const navCheck = () => {
    const { navGo, navLimit, infoMode } = g.current
    if (navGo === 1) {
      setNavPrev(false)
      setNavNext(true)
    } else if (navGo === navLimit) {
      setNavNext(false)
      setNavPrev(true)
    } else {
      setNavNext(true)
      setNavPrev(true)
    }
    if (infoMode === 4 && navGo === 1) {
      setLinkVisible(true)
      setLink2Visible(false)
    } else if (infoMode === 4 && navGo === 2) {
      setLinkVisible(false)
      setLink2Visible(true)
    }
  }

  /** infoNavNext() / infoNavPrev(): identical bodies; navGo was already stepped by the caller. */
  const showPage = () => {
    setPage(`c_sub_${g.current.infoMode}_${g.current.navGo}.jpg` as ImageName)
    navCheck()
  }

  // showInfo(menu, nav, infoGo). `menuBack.visible = !menu` is always false (menu is a string).
  const showInfo = (menu: boolean, nav: boolean, infoGo: Mode) => {
    setReturnVisible(menu)
    setNavVisible(nav)
    setMenuVisible(false)
    const s = g.current
    switch (infoGo) {
      case 0:
        setPage(null)
        setMenuVisible(true)
        setTrailerVisible(false)
        setLinkVisible(false)
        setLink2Visible(false)
        break
      case 1:
        Object.assign(s, { infoMode: 1, navGo: 1, navLimit: 6 })
        showPage()
        break
      case 2:
        Object.assign(s, { infoMode: 2, navGo: 1, navLimit: 7 })
        showPage()
        break
      case 3:
        Object.assign(s, { infoMode: 3, navGo: 1, navLimit: 1 })
        setTrailerVisible(true)
        showPage()
        break
      case 4:
        Object.assign(s, { infoMode: 4, navGo: 1, navLimit: 2 })
        setLinkVisible(true)
        showPage()
        break
    }
  }

  return (
    <Frame w={INFO_W} h={INFO_H} onClose={onClose}>
      <Layer x={MX} y={MY} z={20} img={I["c_back.jpg"]} visible={menuVisible}>
        <ButtonGroup
          y={58}
          img={I["c_menu_no.jpg"]}
          hover={I["c_menu_hov.jpg"]}
          down={I["c_menu_do.jpg"]}
          map={M["c_menu_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "About The Story", onClick: () => showInfo(true, true, 1) },
            { color: "0033ff", tooltip: "Scenes From The Film", onClick: () => showInfo(true, true, 2) },
            { color: "0066ff", tooltip: "Trailer", onClick: () => showInfo(true, false, 3) },
            { color: "0099ff", tooltip: "Web Destinations", onClick: () => showInfo(true, true, 4) },
          ]}
        />
        <ImageButton
          x={289}
          y={190}
          img={I["c_wb_no.png"]}
          hover={I["c_wb_hov.png"]}
          down={I["c_wb_no.png"]}
          tooltip="Warner Bros. Online: Movies"
          onClick={open("http://www.wbmovies.com/")}
        />
      </Layer>

      <Layer x={MX} y={MY} z={20} w={414} h={237} img={page ? I[page] : null} />

      <Layer x={MX + 45} y={MY + 54} z={20} visible={trailerVisible}>
        <ButtonGroup
          img={I["c_trailer_1_no.jpg"]}
          hover={I["c_trailer_1_hov.jpg"]}
          down={I["c_trailer_1_no.jpg"]}
          map={M["c_trailer_1_map.png"]}
          elements={[
            { color: "00ccff", tooltip: "Windows Media 9 Series", onClick: open("http://go.microsoft.com/fwlink/?LinkID=16349") },
            { color: "0000ff", tooltip: "500K", onClick: open(`${TRAILER}500.asx`) },
            { color: "0033ff", tooltip: "300K", onClick: open(`${TRAILER}300.asx`) },
            { color: "0066ff", tooltip: "100K", onClick: open(`${TRAILER}100.asx`) },
            { color: "0099ff", tooltip: "56K", onClick: open(`${TRAILER}56.asx`) },
          ]}
        />
      </Layer>

      <Layer x={MX + 23} y={MY + 54} z={20} visible={linkVisible}>
        <ButtonGroup
          img={I["c_link_no.jpg"]}
          hover={I["c_link_hov.jpg"]}
          down={I["c_link_no.jpg"]}
          map={M["c_link_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Terminator 3 Website", onClick: open("http://www.terminator3.com/") },
            { color: "0033ff", tooltip: "Terminator 3 Forum", onClick: open("http://www.terminator3.com/forum") },
            {
              color: "0066ff",
              tooltip: "Do Amazing Things With Windows XP",
              onClick: open("http://go.microsoft.com/fwlink/?LinkID=16348"),
            },
          ]}
        />
      </Layer>
      {/* Web Destinations, page 2: "Terminator 3 fan created art" */}
      <Layer x={MX + 45} y={MY + 111} z={20} visible={link2Visible}>
        <ButtonGroup
          img={I["c_link2_no.jpg"]}
          hover={I["c_link2_hov.jpg"]}
          down={I["c_link2_no.jpg"]}
          map={M["c_link2_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Terminator 3 Fan Art: 1", onClick: open(`${FAN_ART}1352&ct=4&atf=false`) },
            { color: "0033ff", tooltip: "Terminator 3 Fan Art: 2", onClick: open(`${FAN_ART}1356&ct=4&atf=false`) },
            { color: "0066ff", tooltip: "Terminator 3 Fan Art: 3", onClick: open(`${FAN_ART}1394&ct=5&atf=false`) },
            { color: "0099ff", tooltip: "Terminator 3 Fan Art: 4", onClick: open(`${FAN_ART}1371&ct=5&atf=false`) },
          ]}
        />
      </Layer>

      <ImageButton
        x={MX + 18}
        y={MY + 211}
        z={25}
        img={I["c_menu_return_no.png"]}
        hover={I["c_menu_return_hov.png"]}
        down={I["c_menu_return_do.png"]}
        visible={returnVisible}
        tooltip="Return To Menu"
        onClick={() => showInfo(false, false, 0)}
      />

      <Layer x={MX + 334} y={MY + 211} z={20} w={62} h={19} visible={navVisible}>
        <ButtonGroup
          img={I["c_nav_no.png"]}
          hover={I["c_nav_hov.png"]}
          down={I["c_nav_do.png"]}
          disabledImg={I["c_nav_dis.png"]}
          map={M["c_nav_map.png"]}
          elements={[
            {
              color: "0000ff",
              tooltip: "Previous",
              enabled: navPrev,
              onClick: () => {
                g.current.navGo-- // infoNavPrev(navGo--)
                showPage()
              },
            },
            {
              color: "0066ff",
              tooltip: "Next",
              enabled: navNext,
              onClick: () => {
                g.current.navGo++ // infoNavNext(navGo++)
                showPage()
              },
            },
          ]}
        />
      </Layer>
    </Frame>
  )
}
