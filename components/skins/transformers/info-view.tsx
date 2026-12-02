"use client"

// Transformers info window (skreooo.wms infoView, 456x288), opened by the "i" (菜单, Menu) bar:
// "About the skin" and "The movie info" pages (showInfo, js:1086-1121).

import { useEffect, useRef, useState } from "react"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { SkinText } from "@/components/wmp/skin-text"
import { assets, type ImageName } from "./assets.gen"
import { MenuTitle } from "./eq-view"
import { openReooo } from "./main-view"
import { openExternal } from "@/components/wmp/links"

const I = assets.images
const jpg = (stem: string, sep = "_") => ({
  img: I[`${stem}${sep}no.jpg` as ImageName],
  hover: I[`${stem}${sep}on.jpg` as ImageName],
  down: I[`${stem}${sep}do.jpg` as ImageName],
})

export function InfoView({ onClose, click }: { onClose: () => void; click: () => void }) {
  const [menu, setMenu] = useState(true)
  const [link1, setLink1] = useState(false)
  const [link2, setLink2] = useState(false)
  const fadeEnd = useRef(0)
  useEffect(() => () => window.clearTimeout(fadeEnd.current), [])

  /** showInfo(menu, nav, infoGo). infoSub has no picture, so its fades only time endAlphaBlend. */
  const showInfo = (infoGo: 0 | 1 | 2) => {
    window.clearTimeout(fadeEnd.current)
    setMenu(false)
    if (infoGo === 0) {
      setMenu(true)
      setLink1(false)
      setLink2(false)
    } else if (infoGo === 1) {
      setLink1(true)
      setLink2(false)
    } else {
      setLink1(false)
      setLink2(true)
      // endAlphaBlend() (js:1156-1165) after the 400 ms fade: `infoMode==2 && navGo==1` turns
      // page 1 on as well, underneath page 2.
      fadeEnd.current = window.setTimeout(() => setLink1(true), 400)
    }
  }
  const back = (
    <ImageButton
      x={358}
      y={13}
      {...jpg("menu")}
      tooltip="返回"
      onClick={() => {
        click()
        showInfo(0)
      }}
    />
  )

  return (
    <div style={{ position: "relative", width: 456, height: 288 }}>
      <MenuTitle onClose={onClose} />

      <Layer y={86} z={20} img={I["c_back.jpg"]} visible={menu}>
        <ImageButton
          x={71}
          y={34}
          {...jpg("about")}
          tooltip="关于"
          onClick={() => {
            click()
            showInfo(1)
          }}
        />
        <ImageButton
          x={71}
          y={83}
          {...jpg("mi")}
          tooltip="关于"
          onClick={() => {
            click()
            showInfo(2)
          }}
        />
        <ImageButton
          x={4}
          y={157}
          {...jpg("menu_reooo", "-")}
          tooltip="reooo.com"
          onClick={() => {
            click()
            openReooo()
          }}
        />
      </Layer>

      {/* link1: "About the skin" */}
      <Layer y={86} z={26} img={I["c_back_1.png"]} visible={link1}>
        {back}
        <SkinText
          x={93}
          y={135}
          w={101}
          value="reooo.com"
          font="Verdana"
          sizePt={9}
          bold
          color="#69f000"
          hoverColor="#FFFFFF"
          onClick={() => {
            click()
            openReooo()
          }}
        />
        {/* Changes colour on hover, but has no onClick. */}
        <SkinText x={124} y={159} w={181} value="service@reooo.com" font="Verdana" sizePt={9} bold color="#69f000" hoverColor="#FFFFFF" />
        <ImageButton
          x={264}
          y={129}
          {...jpg("skininfo", "-")}
          onClick={() => {
            click()
            openExternal("mailto:service@reooo.com")
          }}
        />
      </Layer>

      {/* link2: "The movie info" (transformersmovie.com is only printed on the picture) */}
      <Layer y={86} z={26} img={I["c_back_2.png"]} visible={link2}>
        {back}
        <ImageButton
          x={4}
          y={152}
          {...jpg("movieinfo", "-")}
          tooltip="reooo.com"
          onClick={() => {
            click()
            openReooo()
          }}
        />
      </Layer>
    </div>
  )
}
