"use client"

// XSN Sports playlist, equalizer, visualization and "HTCP" message windows (xsn.wms plView,
// eqView, visView, msgView). All four wear the same frame in eight colours (htcp.tsx) and follow
// the main window's Hyper-Transient Color Phasing™. The visualization window's drawer holds the
// HTCP controls: a pause button and a 4-20 s hold-time slider. The album window (not in the
// original: the playing album's info and art) wears the playlist's frame.

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { AlbumInfoPanel, type AlbumPage } from "@/components/wmp/album-info"
import { ButtonGroup } from "@/components/wmp/button-group"
import { useEqualizer } from "@/components/wmp/equalizer"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { PlaylistControl } from "@/components/wmp/playlist"
import { usePref } from "@/components/wmp/prefs"
import { SkinText, WrapText } from "@/components/wmp/skin-text"
import { CustomSlider } from "@/components/wmp/sliders"
import { useSaveViewSize } from "@/components/wmp/tsf"
import { useVisPreset, Visualizer } from "@/components/wmp/visualizer"
import { ResizeGrip, type WindowApi } from "@/components/wmp/window"
import { assets, type ImageName } from "./assets.gen"
import { COLOURS, FrameChrome, useWindowHtcp } from "./htcp"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

const BLUE = "#4ABBFE"
/** The f_resize corner (view.size('bottomright'), viewResizer(event): arrows ±20 px). */
const GRIP_TIP = "Resize - Use Mouse or Arrow Keys"

/* ---------------------------------------------------------------------------------------------- */

export function PlaylistView({ win, winAlpha, onClose }: { win: WindowApi; winAlpha: number; onClose: () => void }) {
  const { w, h } = win
  const htcp = useWindowHtcp("pl", winAlpha)
  // loadPlPrefs() / savePlPrefs(): autoSizeView / saveViewSize('plWidth', 'plHeight').
  useSaveViewSize(ID, "plWidth", "plHeight", win)
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <FrameChrome w={w} h={h} bottom={113} frame={htcp.frame} onClose={onClose}>
        {/* plOutline / plFrame: WMP's playlist is a windowed control, so it sits over the frame copies. */}
        <div
          style={{
            position: "absolute",
            left: 36,
            top: 72,
            width: w - 71,
            height: h - 119,
            zIndex: 16,
            background: "#000000",
            pointerEvents: "auto",
          }}
        >
          <PlaylistControl
            w={w - 71}
            h={h - 119}
            columns={w > 480 ? ["number", "title", "artist", "album", "length"] : ["number", "title", "artist", "length"]}
            look={{
              background: "#000000",
              color: "#cccccc",
              playingColor: "#ffffff",
              playingBackground: "#2699fc",
              selectedBackground: "rgba(74,187,254,0.2)",
              border: "#556382",
              font: "Tahoma",
              sizePt: 8,
            }}
          />
        </div>
      </FrameChrome>
      <ResizeGrip win={win} x={w - 42} y={h - 36} img={I["f_resize.png"]} tooltip={GRIP_TIP} />
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------- */

/**
 * The album window: the playlist's phased frame, × and grip, with the vis window's ◀ ▶ pair
 * flipping between the album info (first) and the zoomed cover.
 */
export function AlbumView({ win, winAlpha, onClose }: { win: WindowApi; winAlpha: number; onClose: () => void }) {
  const { w, h } = win
  const htcp = useWindowHtcp("pl", winAlpha)
  const [page, setPage] = useState<AlbumPage>("info")
  const flip = () => setPage((p) => (p === "art" ? "info" : "art"))
  const tip = page === "art" ? "Album Info" : "Album Art"
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <FrameChrome w={w} h={h} bottom={113} frame={htcp.frame} onClose={onClose}>
        <Layer x={37} y={38} z={20} w={100} h={30}>
          <ImageButton img={I["f_prev_no.png"]} hover={I["f_prev_hov.png"]} down={I["f_prev_do.png"]} tooltip={tip} onClick={flip} />
          <ImageButton x={25} img={I["f_next_no.png"]} hover={I["f_next_hov.png"]} down={I["f_next_do.png"]} tooltip={tip} onClick={flip} />
        </Layer>
        <div style={{ position: "absolute", left: 36, top: 72, zIndex: 16, pointerEvents: "auto" }}>
          <AlbumInfoPanel
            w={w - 71}
            h={h - 119}
            page={page}
            onPage={setPage}
            look={{
              background: "#000000",
              color: "#cccccc",
              accent: BLUE,
              muted: "#8794ae",
              border: "#556382",
              font: "Tahoma",
              titleFont: "Verdana",
              sizePt: 8,
            }}
          />
        </div>
      </FrameChrome>
      <ResizeGrip win={win} x={w - 42} y={h - 36} img={I["f_resize.png"]} tooltip={GRIP_TIP} />
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------- */

const EQ_BANDS = ["31hz", "63hz", "125hz", "250hz", "500hz", "1khz", "2khz", "4khz", "8khz", "16khz"]

export function EqView({ winAlpha, onClose }: { winAlpha: number; onClose: () => void }) {
  const htcp = useWindowHtcp("eq", winAlpha)
  const eq = useEqualizer()
  const srs = eq.enhancedAudio
  // updateBalToolTip() shows the value while it changes; onMouseUp puts "Balance" back.
  const [balTip, setBalTip] = useState("Balance")

  /** sliderKey(event, id, step): right/up add, left/down subtract. */
  const sliderKey = (key: string, value: number, step: number, set: (v: number) => void, min: number, max: number) => {
    if (key === "ArrowRight" || key === "ArrowUp") set(Math.min(max, value + step))
    if (key === "ArrowLeft" || key === "ArrowDown") set(Math.max(min, value - step))
  }

  return (
    <div style={{ position: "relative", width: 379, height: 288 }}>
      <FrameChrome w={379} h={288} bottom={113} frame={htcp.frame} onClose={onClose}>
        <Layer x={27} y={36} z={30} img={I["f_glare.png"]} passThrough />
        <Layer x={35} y={68} z={20} img={I["eq_back.png"]} />

        <Layer z={22} w={379} h={288}>
          <ImageButton
            x={37}
            y={38}
            img={I["f_prev_no.png"]}
            hover={I["f_prev_hov.png"]}
            down={I["f_prev_do.png"]}
            tooltip="Previous Equalizer Preset"
            onClick={eq.previousPreset}
          />
          <ImageButton
            x={206}
            y={38}
            img={I["f_next_no.png"]}
            hover={I["f_next_hov.png"]}
            down={I["f_next_do.png"]}
            tooltip="Next Equalizer Preset"
            onClick={eq.nextPreset}
          />

          {eq.gains.map((g, i) => (
            <CustomSlider
              key={i}
              x={47 + i * 17}
              y={73}
              img={I["eq_slider.png"]}
              downImg={I["eq_slider_do.png"]}
              pos={P["eq_slider_map.png"]}
              min={-14}
              max={14}
              value={g}
              onChange={(v) => eq.setGain(i, v)}
              tooltip={EQ_BANDS[i]}
              // eqKey(event, level): up/right +1, down/left -1.
              onKeyDown={(e) => sliderKey(e.key, g, 1, (v) => eq.setGain(i, v), -14, 14)}
            />
          ))}

          <ButtonGroup
            x={223}
            y={66}
            img={I["eq_set_no.png"]}
            hover={I["eq_set_hov.png"]}
            down={I["eq_set_do.png"]}
            map={M["eq_set_map.png"]}
            elements={[
              {
                color: "0000ff",
                down: srs,
                tooltip: srs ? "Turn Off SRS WOW Effects" : "Turn On SRS WOW Effects",
                onClick: () => eq.setEnhancedAudio(!srs),
              },
              // toggleSpeaker(): 0 → 1 → 2 → 0.
              { color: "0033ff", enabled: srs, tooltip: "Next Speaker Size", onClick: eq.nextSpeaker },
              {
                color: "0066ff",
                tooltip: "Reset Equalizer",
                onClick: () => {
                  eq.reset()
                  eq.setBalance(0)
                },
              },
              // #0099ff, the skin-sounds toggle, is commented out (the skin has no sounds).
              {
                color: "00ccff",
                down: eq.crossFade,
                tooltip: eq.crossFade ? "Turn Off Crossfading" : "Turn On Crossfading",
                onClick: () => eq.setCrossFade(!eq.crossFade),
              },
            ]}
          />

          <CustomSlider
            x={112}
            y={200}
            img={I["eq_slider_2.png"]}
            downImg={I["eq_slider_2_do.png"]}
            pos={P["eq_slider_2_map.png"]}
            max={100}
            value={eq.truBassLevel}
            onChange={eq.setTruBassLevel}
            enabled={srs}
            visible={srs}
            tooltip="TruBass"
            onKeyDown={srs ? (e) => sliderKey(e.key, eq.truBassLevel, 9, eq.setTruBassLevel, 0, 100) : undefined}
          />
          <CustomSlider
            x={112}
            y={219}
            img={I["eq_slider_2.png"]}
            downImg={I["eq_slider_2_do.png"]}
            pos={P["eq_slider_2_map.png"]}
            max={100}
            value={eq.wowLevel}
            onChange={eq.setWowLevel}
            enabled={srs}
            visible={srs}
            tooltip="WOW Effect"
            onKeyDown={srs ? (e) => sliderKey(e.key, eq.wowLevel, 9, eq.setWowLevel, 0, 100) : undefined}
          />
          <CustomSlider
            x={236}
            y={219}
            img={I["eq_balance.png"]}
            downImg={I["eq_balance_do.png"]}
            pos={P["eq_balance_map.png"]}
            min={-100}
            max={100}
            value={eq.balance}
            onChange={(v) => {
              eq.setBalance(v)
              setBalTip(String(Math.round(v)))
            }}
            onCommit={() => setBalTip("Balance")}
            tooltip={balTip}
            onKeyDown={(e) => sliderKey(e.key, eq.balance, 10, eq.setBalance, -100, 100)}
          />

          <SkinText x={83} y={40} w={89} value={eq.presetTitle} font="Tahoma" sizePt={8} bold color={BLUE} align="center" passThrough />

          <ImageButton
            x={246}
            y={93}
            img={I[`speaker_${eq.speakerSize}.png` as ImageName] ?? I["speaker_0.png"]}
            visible={srs}
            tooltip={eq.speakerName}
          />
          <ImageButton x={246} y={69} img={I["srs_on.png"]} visible={srs} tooltip="SRS WOW Effects" />
          <Layer x={37} y={199} z={1} img={I["eq_text.png"]} visible={srs} />
        </Layer>
        <Layer x={338} y={258} z={30} img={I["eq_patch.png"]} shaped />
      </FrameChrome>
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------- */

const HTCP1 = "Adjust Hyper-Transient Color Phasing™ Timer"
const HTCP2 = "Hyper-Transient Color Phasing™ Is Paused"

export function VisView({ win, winAlpha, onClose }: { win: WindowApi; winAlpha: number; onClose: () => void }) {
  const { w, h } = win
  const htcp = useWindowHtcp("vis", winAlpha)
  const player = usePlayer()
  const vis = useVisPreset()
  useSaveViewSize(ID, "visWidth", "visHeight", win)

  const [timerStatus, setTimerStatus] = usePref(ID, "htcpTimerStatus", "true")
  const [viewTimer, setViewTimer] = usePref(ID, "htcpViewTimer", "10000")
  const paused = timerStatus === "false"
  const [dragTip, setDragTip] = useState<string | null>(null)
  /** htcpSliderUpdate()'s "N Seconds" (aTip / aTips). */
  const secondsText = (ms: number) => {
    const n = Math.floor(ms / 1000)
    return `${n}${n === 1 ? " Second" : " Seconds"}`
  }

  /** htcpTimerPause() */
  const htcpTimerPause = () => setTimerStatus(paused ? "true" : "false")

  // visDrawerStatus: loadVisPrefs() inverts the saved value, forces "closed" when nothing is
  // saved, then toggleVisDrawer() flips it, so the drawer slides out on open unless it was
  // closed last time.
  const [drawer, setDrawer] = useState({ status: false, frame: false, moving: false })
  const toggleVisDrawer = () =>
    setDrawer((d) => {
      const status = !d.status
      return { status, frame: status ? true : d.frame, moving: true }
    })
  const [visDrawerStatus, saveVisDrawerStatus] = usePref(ID, "visDrawerStatus", "--")
  const [startDrawer] = useState(() => {
    const saved = visDrawerStatus
    let s = saved !== "--" ? (saved.toLowerCase() === "true" ? false : true) : true
    if (saved === "--") s = false
    return s
  })
  useEffect(() => {
    const id = window.setTimeout(() => {
      // toggleVisDrawer(): opening slides out; "closing" an already closed drawer doesn't move.
      setDrawer(startDrawer ? { status: false, frame: false, moving: false } : { status: true, frame: true, moving: true })
    }, 0)
    return () => window.clearTimeout(id)
  }, [startDrawer])
  useEffect(() => {
    // saveVisPrefs() saved it on close; saved as it changes here.
    if (drawer.moving) saveVisDrawerStatus(String(drawer.status))
  }, [drawer.status, drawer.moving, saveVisDrawerStatus])

  const dx = (w - 141) / 2
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <FrameChrome w={w} h={h} bottom={163} frame={htcp.frame} onClose={onClose}>
        <Layer x={37} y={38} z={20} w={100} h={30}>
          <ImageButton
            img={I["f_prev_no.png"]}
            hover={I["f_prev_hov.png"]}
            down={I["f_prev_do.png"]}
            tooltip="Previous Visualization"
            onClick={vis.previous}
          />
          <ImageButton
            x={25}
            img={I["f_next_no.png"]}
            hover={I["f_next_hov.png"]}
            down={I["f_next_do.png"]}
            tooltip="Next Visualization"
            onClick={vis.next}
          />
        </Layer>

        {/* The drawer's cover lip, in eight colours. */}
        <Layer x={dx} y={h - 97} z={20} w={141} h={24}>
          {COLOURS.map((n) => {
            const b = htcp.cover(n)
            return <Layer key={n} img={I[`vid_drawer_cover_${n}.png`]} opacity={n === 1 ? undefined : b.opacity} fadeMs={b.fadeMs || undefined} />
          })}
        </Layer>
        <Layer x={(w - 147) / 2} y={h - 73} z={16} img={I["vid_drawer_closed.png"]} />

        {/* visDrawer: slides out below the window with the HTCP controls. */}
        <Layer
          x={dx}
          y={drawer.status ? h - 73 : h - 123}
          z={17}
          w={141}
          h={131}
          moveMs={drawer.moving ? 400 : undefined}
          // checkVisDrawerFrame(): the controls hide once the drawer has gone back in.
          onEndMove={() => setDrawer((d) => ({ ...d, frame: d.status, moving: false }))}
        >
          {COLOURS.map((n) => {
            const b = htcp.drawer(n)
            return (
              <Layer key={n} img={I[`vis_drawer_${n}.png`]} shaped opacity={n === 1 ? undefined : b.opacity} fadeMs={b.fadeMs || undefined} />
            )
          })}
          <Layer w={141} h={131} visible={drawer.frame}>
            <ImageButton
              x={12}
              y={4}
              img={I["vis_color_no.png"]}
              hover={I["vis_color_hov.png"]}
              down={I["vis_color_do.png"]}
              isDown={paused}
              tooltip="Pause Hyper-Transient Color Phasing™"
              downTooltip="Restart Hyper-Transient Color Phasing™"
              onClick={htcpTimerPause}
            />
            <CustomSlider
              x={13}
              y={30}
              img={I["vid_slider.png"]}
              downImg={I["vid_slider_do.png"]}
              pos={P["vid_slider_map.png"]}
              min={4000}
              max={20000}
              value={Number(viewTimer)}
              enabled={!paused}
              onChange={(v) => {
                const ms = Math.round(v)
                setViewTimer(String(ms))
                setDragTip(secondsText(ms))
              }}
              onCommit={() => setDragTip(null)}
              tooltip={dragTip ?? (paused ? HTCP2 : HTCP1)}
            />
            <SkinText
              x={40}
              y={9}
              value={paused ? "Paused" : secondsText(Number(viewTimer))}
              font="Arial"
              sizePt={8}
              bold
              color="#cccccc"
              passThrough
            />
          </Layer>
          <Layer x={61} y={56} img={I["shim.png"]}>
            <ImageButton
              img={I["vid_drawer_no.png"]}
              hover={I["vid_drawer_hov.png"]}
              down={I["vid_drawer_do.png"]}
              hoverDown={I["vid_drawer_do_hov.png"]}
              isDown={drawer.status}
              // Copied from the video window: the drawer holds HTCP controls, not video settings.
              tooltip="Show Video Settings"
              downTooltip="Hide Video Settings"
              onClick={toggleVisDrawer}
            />
          </Layer>
        </Layer>

        {/* visMask: the effect is a windowed control in WMP, so it covers the tucked-in drawer. */}
        <div
          style={{
            position: "absolute",
            left: 36,
            top: 72,
            width: w - 71,
            height: h - 169,
            zIndex: 18,
            background: "#000000",
            pointerEvents: "auto",
          }}
        >
          <Visualizer w={w - 71} h={h - 169} preset={vis.index} playing={player.playState === "playing"} />
        </div>
      </FrameChrome>
      <ResizeGrip win={win} x={w - 42} y={h - 80} img={I["f_resize.png"]} tooltip={GRIP_TIP} />
    </div>
  )
}

/* ---------------------------------------------------------------------------------------------- */

/** msgView: the start-up notice about HTCP (379x304: loadMsgPrefs() sets the min height). */
export function MsgView({ winAlpha, onClose }: { winAlpha: number; onClose: () => void }) {
  const htcp = useWindowHtcp("msg", winAlpha)
  const [htcpMsg, setHtcpMsg] = usePref(ID, "htcpMsg", "true")
  const w = 379
  const h = 304
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <FrameChrome w={w} h={h} bottom={113} frame={htcp.frame} onClose={onClose}>
        <Layer x={27} y={36} z={32} img={I["f_glare.png"]} passThrough />
        <Layer x={36} y={61} z={20} w={w - 71} h={h - 104}>
          <Layer x={(w - 71 - 168) / 2} y={5} img={I["htcp_msg.png"]} passThrough />
          <WrapText
            x={5}
            y={90}
            w={w - 81}
            h={80}
            lineHeight={1.2}
            color={BLUE}
            value="If you experience performance problems, the Hyper Transient Color Phasing™ (HTCP) functionality can be paused at anytime by accessing the HTCP Pause Button located within the Visualizations Window's drawer."
          />
          {/* htcpMsgToggle() */}
          <ImageButton
            x={5}
            y={150}
            img={I["msg_no.png"]}
            hover={I["msg_hov.png"]}
            down={I["msg_do.png"]}
            isDown={htcpMsg === "false"}
            tooltip="Do not show this message at startup"
            downTooltip="Click to show this message at startup"
            onClick={() => setHtcpMsg(htcpMsg === "true" || htcpMsg === "--" ? "false" : "true")}
          />
          <WrapText x={30} y={152} w={w - 81} h={50} lineHeight={1.2} color={BLUE} value="Do not show this message at startup" />
          <WrapText
            x={5}
            y={175}
            w={w - 86}
            h={50}
            sizePt={7}
            lineHeight={1.2}
            color={BLUE}
            value="Hyper-Transient Color Phasing is a registered trademark of The Skins Factory, Inc. Patent Pending."
          />
        </Layer>
        <Layer x={338} y={274} z={30} img={I["eq_patch.png"]} shaped />
      </FrameChrome>
    </div>
  )
}
