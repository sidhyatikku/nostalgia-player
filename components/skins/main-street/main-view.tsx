"use client"

// Main Street's normal view (main street.wms <view id="normal">, wms:2-104; 516x496 with every
// drawer out). Five subviews, all plain rectangles:
//
//   vid     0,0     z 2  the screen: visualization, the window buttons, video panels, vis selector
//   nmmain  0,283   z 0  the control deck: title / times, seek, volume, balance, transport, toggles
//   pl      0,404   z 1  the playlist drawer (hidden)
//   eqwin   335,283 z 3  the equalizer drawer (hidden)
//   splash  35,277  z 5  the "MAIN ST" street-sign about box (hidden)
//
// The window is sized to what is showing: 336x405, 496 tall with the playlist, 412 with the
// splash hanging below the deck. The equalizer hangs outside it on desktop and drops under the
// deck on phones (see "view size" below).

import { useEffect, useRef, useState } from "react"
import { formatTime, usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived, openLink } from "@/components/wmp/links"
import { PlaylistControl } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import { WmpText } from "@/components/wmp/skin-text"
import { WmpSlider } from "@/components/wmp/sliders"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import type { WindowApi } from "@/components/wmp/window"
import type { SkinProps } from "../types"
import { assets } from "./assets.gen"
import { psPaused, psPlaying, transportElements, type Transport } from "./transport"

const I = assets.images
const M = assets.maps
const ID = assets.id

/** The deck alone; the playlist drawer reaches 496, the splash 412 (277 + 135). */
export const NORMAL = { w: 336, h: 405 }

/** The four VIDEOSETTINGS panels (wms:84-95): 20x105 each, 24 px apart. */
const VIDEO_PANELS = [
  { id: "bri", what: "Brightness" },
  { id: "con", what: "Contrast" },
  { id: "hue", what: "Hue" },
  { id: "sat", what: "Saturation" },
] as const
type Panel = (typeof VIDEO_PANELS)[number]["id"] | "visswitch"

/** Onscreen text colour (every TEXT is foregroundColor="#FFFFFF"). */
const WHITE = "#FFFFFF"

type MainViewProps = {
  win: WindowApi
  t: Transport
  compact: boolean
  windowManager: SkinProps["windowManager"]
  album: boolean
  setAlbum: (open: boolean) => void
  /** theme.currentViewID = id */
  onView: (id: "mini" | "slim") => void
  /** Loaded by a mini / slim "Load": open with the playlist (the library) out. */
  library: boolean
}

export function MainView({ win, t, compact, windowManager, album, setAlbum, onView, library }: MainViewProps) {
  const player = usePlayer()
  const eq = useEqualizer()
  const vis = useVisPreset()

  // Subview visibility as the .wms loads it: every drawer, panel and the splash hidden. (The
  // toggles' `down="false; jscript:pl.visible='true'"` isn't a Boolean, so WMP rejected it and
  // the buttons start up with their drawers closed.) A view switch reloads the view, so all of
  // this resets, as it did in WMP.
  const [pl, setPl] = useState(library)
  const [eqOpen, setEqOpen] = useState(false)
  const [splash, setSplash] = useState(false)
  const [panels, setPanels] = useState<Record<Panel, boolean>>({ bri: false, con: false, hue: false, sat: false, visswitch: false })

  // Phones: one pane at a time, the album window first (closing it brings the drawer back).
  const plShown = pl && !(compact && album)
  const eqShown = eqOpen && !(compact && (album || plShown))
  /** A drawer's sticky button: `down` flips, then `pl.visible = down` / `eqwin.visible = down`. */
  const setPane = (which: "pl" | "eq", open: boolean) => {
    if (compact && open) {
      setAlbum(false)
      if (which === "pl") setEqOpen(false)
      else setPl(false)
    }
    if (which === "pl") setPl(open)
    else setEqOpen(open)
  }
  const showLibrary = () => setPane("pl", true)

  // view size: the window grows downward from its top-left as the playlist (to 496) or the splash
  // (to 412) comes out. The equalizer hangs off its right edge without widening it: the stage
  // keeps the album window clear of the main window's box as if centred on it, which a window
  // growing rightward isn't. Phones have no room to the right: the equalizer drops under the deck
  // instead, right-aligned under its button, like the playlist.
  const eqAt = compact ? { x: NORMAL.w - 176, y: 404 } : { x: 335, y: 283 }
  const W = NORMAL.w
  const H = Math.max(NORMAL.h, plShown ? 496 : 0, splash ? 412 : 0, compact && eqShown ? 404 + 122 : 0)
  const { setSize } = win
  useEffect(() => setSize(W, H), [setSize, W, H])

  // mst.js VidVis() / VisVis(), run at Init() and on every PlayState change (wms:3). Music has
  // no picture (ImageSourceWidth 0), so the video stays hidden and `vm.down = true` never runs;
  // the visualization shows only while playing or paused: stopped, buffering, fast-forwarding
  // or rewinding blank the screen.
  const imageSourceWidth = 0
  const ps = t.playState
  const video = imageSourceWidth > 0 && (ps === psPlaying || ps === psPaused)
  const bigvis = !video && (ps === psPlaying || ps === psPaused)
  // vidmodebut() (video visible_onchange): Slim / Mini are disabled only while a video shows.
  const vidModeButs = !video

  // VIDEOSETTINGS (kept, though there is no video to apply them to).
  const [brightness, setBrightness] = usePref(ID, "videoBrightness", "0")
  const [contrast, setContrast] = usePref(ID, "videoContrast", "0")
  const [hue, setHue] = usePref(ID, "videoHue", "0")
  const [saturation, setSaturation] = usePref(ID, "videoSaturation", "0")
  const videoSettings = {
    bri: [brightness, setBrightness],
    con: [contrast, setContrast],
    hue: [hue, setHue],
    sat: [saturation, setSaturation],
  } as const
  const resetVideo = () => VIDEO_PANELS.forEach((p) => videoSettings[p.id][1]("0"))
  const togglePanel = (p: Panel) => setPanels((s) => ({ ...s, [p]: !s[p] }))

  // The splash's street sign has only onDblClick (wms:42): two clicks within Windows' default
  // double-click time open Low End Mac's PowerBook G3 page.
  const lastSignClick = useRef(0)
  const signClick = () => {
    const now = performance.now()
    if (now - lastSignClick.current < 500) {
      lastSignClick.current = 0
      openArchived(2000, "http://lowendmac.net/pb2/g3series2.shtml")
    } else lastSignClick.current = now
  }

  const name = player.current?.song.title ?? ""
  const durationString = player.duration ? formatTime(player.duration) : (player.current?.song.duration ?? "")
  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`

  return (
    <div style={{ position: "relative", width: W, height: H }}>
      {/* ---- nmmain: the control deck (wms:4-38) ---- */}
      <Layer x={0} y={283} z={1} img={I["nmmainbg.bmp"]}>
        <ButtonGroup
          img={I["nmmainbutup.bmp"]}
          down={I["nmmainbutdown.bmp"]}
          disabledImg={I["nmmainbutoff.bmp"]}
          map={M["nmmainbutmap.bmp"]}
          elements={[
            ...transportElements(
              t,
              player,
              {
                play: "000000",
                pause: "000001",
                stop: "000002",
                prev: "000003",
                rew: "000004",
                ffwd: "000005",
                next: "000006",
                load: "000007",
                shuffle: "000008",
                loop: "000009",
              },
              showLibrary,
            ),
            {
              color: "00000a",
              down: player.mute,
              tooltip: player.mute ? "Sound" : "Mute",
              onClick: () => player.setMute(!player.mute),
            },
            // The deck's own title bar (close, slim, mini, full mode, minimize) is buried under the
            // vid subview (z 2 over z 0), so these can never be clicked; vid's own set works.
            { color: "00000b", tooltip: "Close", onClick: windowManager.close, tabStop: false },
            { color: "00000c", tooltip: "Switch to Slim Mode", onClick: () => onView("slim"), tabStop: false },
            { color: "00000d", tooltip: "Switch to Mini Mode", onClick: () => onView("mini"), tabStop: false },
            { color: "00000e", tooltip: "Switch to Full Mode", onClick: windowManager.openSkinChooser, tabStop: false },
            { color: "00000f", tooltip: "Minimize", onClick: windowManager.minimize, tabStop: false },
            // The green "MAIN ST" sign: splash.visible = 'true' (it only opens; the splash's own
            // button closes it).
            { color: "000010", tooltip: "Show Splash Screen", onClick: () => setSplash(true) },
            { color: "000011", down: plShown, tooltip: showHide(plShown, "Playlist"), onClick: () => setPane("pl", !plShown) },
            { color: "000012", down: eqShown, tooltip: showHide(eqShown, "Equalizer"), onClick: () => setPane("eq", !eqShown) },
            // "WMP": a 2000 skins site, not Microsoft's gallery.
            {
              color: "000013",
              tooltip: "Get More Windows Media Player Skins",
              onClick: () => openArchived(2000, "http://www.deskmod.com/"),
            },
          ]}
        />

        {/* Track Box: the title, clicked to show / hide the album window (an addition). */}
        <WmpText
          x={37}
          y={23}
          w={199}
          h={18}
          value={name}
          bold
          color={WHITE}
          tooltip={album ? "Hide Album Info" : "Show Album Info"}
          cursor="pointer"
          onClick={() => setAlbum(!album)}
          focusable
        />
        <WmpText
          x={236}
          y={22}
          w={30}
          h={9}
          value={t.positionShown ? formatTime(player.position) : ""}
          sizePt={7}
          color={WHITE}
          align="right"
        />
        <WmpText x={236} y={31} w={30} h={9} value={durationString} sizePt={7} color={WHITE} align="right" />

        {/* slides: plain thumbs on the deck's grooves (no track images). */}
        <WmpSlider
          x={63}
          y={47}
          w={207}
          h={20}
          thumb={I["nmslidea1.bmp"]}
          thumbDown={I["nmslidea2.bmp"]}
          borderSize={4}
          min={0}
          max={player.duration}
          value={player.position}
          onCommit={(v) => player.seek(v)}
          tooltip="Seek"
        />
        <WmpSlider
          x={53}
          y={72}
          w={77}
          h={20}
          thumb={I["nmslidea1.bmp"]}
          thumbDown={I["nmslidea2.bmp"]}
          borderSize={4}
          min={0}
          max={100}
          value={player.volume}
          onChange={player.setVolume}
          tooltip="Volume"
        />
        {/* No thumbDownImage on this one. */}
        <WmpSlider
          x={220}
          y={72}
          w={50}
          h={20}
          thumb={I["nmslidea1.bmp"]}
          borderSize={4}
          min={-100}
          max={100}
          value={eq.balance}
          onChange={eq.setBalance}
          tooltip="Balance"
        />
      </Layer>

      {/* ---- pl: the playlist drawer under the deck, the music library (wms:48-50) ---- */}
      <Layer x={0} y={404} z={2} img={I["nmplbg.bmp"]} visible={plShown}>
        {/* Stays mounted while the drawer is in, so the library keeps its place. */}
        <div style={{ position: "absolute", left: 5, top: 3 }}>
          {/* columnsVisible="false" columns="author=Artist;name=Name;Duration=Time" */}
          <PlaylistControl
            w={326}
            h={84}
            header={false}
            footer={false}
            columns={["artist", "title", "length"]}
            look={{
              background: "#000000",
              color: WHITE,
              playingColor: "#E89A00",
              playingBackground: "transparent",
              selectedBackground: "rgba(232,154,0,0.22)",
              border: "#626262",
              font: "Tahoma",
              sizePt: 8,
            }}
          />
        </div>
      </Layer>

      {/* ---- vid: the screen and its window buttons (wms:65-103) ---- */}
      <Layer x={0} y={0} z={3} img={I["nmvidbg.bmp"]}>
        {bigvis && (
          <div style={{ position: "absolute", left: 8, top: 55, zIndex: 4, pointerEvents: "auto" }}>
            <Visualizer w={320} h={240} preset={vis.index} playing={ps === psPlaying} />
          </div>
        )}

        <ButtonGroup
          img={I["nmvidbutup.bmp"]}
          down={I["nmvidbutdown.bmp"]}
          disabledImg={I["nmvidbutoff.bmp"]}
          map={M["nmvidbutmap.bmp"]}
          elements={[
            { color: "000000", tooltip: "Close", onClick: windowManager.close },
            { color: "000001", tooltip: "Switch to Slim Mode", onClick: () => onView("slim"), enabled: vidModeButs },
            { color: "000002", tooltip: "Switch to Mini Mode", onClick: () => onView("mini"), enabled: vidModeButs },
            { color: "000003", tooltip: "Switch to Full Mode", onClick: windowManager.openSkinChooser },
            { color: "000004", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "000009", tooltip: "Reset Video Settings To Default", onClick: resetVideo },
            ...VIDEO_PANELS.map((p, i) => ({
              color: `00000${5 + i}`,
              down: panels[p.id],
              tooltip: showHide(panels[p.id], `Video ${p.what} Adjust`),
              onClick: () => togglePanel(p.id),
            })),
            {
              color: "00000a",
              down: panels.visswitch,
              tooltip: showHide(panels.visswitch, "Visualization Selector"),
              onClick: () => togglePanel("visswitch"),
            },
          ]}
        />

        {/* The video adjusters drop over the screen (z 8). */}
        {VIDEO_PANELS.map((p, i) => {
          const [value, set] = videoSettings[p.id]
          return (
            <Layer key={p.id} x={5 + i * 24} y={50} z={8} img={I["vidadjbg.bmp"]} visible={panels[p.id]}>
              <WmpSlider
                x={5}
                y={5}
                w={10}
                h={95}
                direction="vertical"
                thumb={I["nmslideb1.bmp"]}
                thumbDown={I["nmslideb2.bmp"]}
                borderSize={3}
                min={-127}
                max={127}
                value={Number(value)}
                onChange={(v) => set(String(Math.round(v)))}
                tooltip={`Video ${p.what} Adjust`}
              />
            </Layer>
          )
        })}

        {/* visswitch: the preset title between ◀ ▶ (wms:96-102). */}
        <Layer x={133} y={22} z={5} img={I["nmvisbg.bmp"]} visible={panels.visswitch}>
          <ButtonGroup
            x={133}
            y={3}
            img={I["vsbutup.bmp"]}
            down={I["vsbutdown.bmp"]}
            disabledImg={I["vsbutoff.bmp"]}
            map={M["vsbutmap.bmp"]}
            elements={[
              { color: "000000", tooltip: "Previous Visualization", onClick: vis.previous },
              { color: "ffffff", tooltip: "Next Visualization", onClick: vis.next },
            ]}
          />
          <WmpText x={7} y={4} w={119} h={20} value={vis.current.preset} color={WHITE} />
        </Layer>
      </Layer>

      {/* ---- eqwin: the equalizer drawer right of the deck (wms:51-64; under it on phones) ---- */}
      <Layer x={eqAt.x} y={eqAt.y} z={4} img={I["nmeqbg.bmp"]} visible={eqShown}>
        {eq.gains.map((g, i) => (
          <WmpSlider
            key={i}
            x={1 + i * 15}
            y={5}
            w={10}
            h={112}
            direction="vertical"
            thumb={I["nmslideb1.bmp"]}
            thumbDown={I["nmslideb2.bmp"]}
            borderSize={3}
            min={-14}
            max={14}
            value={g}
            onChange={(v) => eq.setGain(i, v)}
            tooltip="Equalizer Adjustment"
          />
        ))}
        <ImageButton
          x={150}
          y={4}
          img={I["resetbutup.bmp"]}
          down={I["resetbutdown.bmp"]}
          tooltip="Reset equalizer to default settings"
          onClick={eq.reset}
        />
      </Layer>

      {/* ---- splash: the about box (wms:39-47) ---- */}
      <Layer x={35} y={277} z={6} img={I["nmsplash.bmp"]} visible={splash}>
        <ButtonGroup
          img={I["nmsplashbutup.bmp"]}
          down={I["nmsplashbutdown.bmp"]}
          map={M["nmsplashbutmap.bmp"]}
          elements={[
            { color: "ff0000", tooltip: "Close this splash screen", onClick: () => setSplash(false) },
            { color: "ffff00", tooltip: "Main Street", onClick: signClick },
            { color: "00ff00", tooltip: "Email ess-vid", onClick: () => openLink("mailto:ess-vid@cleffie.net") },
            { color: "0000ff", tooltip: "Visit CleffieNET", onClick: () => openArchived(2000, "http://www.cleffie.net/") },
          ]}
        />
        <ImageButton
          x={60}
          y={22}
          img={I["babut.bmp"]}
          hover={I["babuta.bmp"]}
          tooltip="Visit ByteAudio"
          onClick={() => openArchived(2000, "http://www.byteaudio.com/")}
        />
      </Layer>
    </div>
  )
}
