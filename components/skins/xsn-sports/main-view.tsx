"use client"

// XSN Sports main window (xsn.wms <view id="mainView">, 409x277): a glossy controller-shaped
// shell around a screen that runs an XSN Sports game ad carousel, the LED time display, the
// transport and the round volume/seek d-pad. The shell is eight stacked colour copies
// (main_back_1..8) that Hyper-Transient Color Phasing™ cross-fades through (htcpMain).

import { useEffect, useState } from "react"
import { usePlayer } from "@/contexts/player-context"
import { ButtonGroup } from "@/components/wmp/button-group"
import { seekDigits } from "@/components/wmp/digits"
import { ImageButton } from "@/components/wmp/image-button"
import { Layer } from "@/components/wmp/layer"
import { openArchived } from "@/components/wmp/links"
import { layerFade, useAlphaBlends } from "@/components/wmp/motion"
import { Picture } from "@/components/wmp/picture"
import { loadPref, savePref } from "@/components/wmp/prefs"
import { SkinText } from "@/components/wmp/skin-text"
import { CustomSlider, Slider } from "@/components/wmp/sliders"
import { useViewTimer } from "@/components/wmp/timers"
import type { SkinProps } from "../types"
import { assets, type ImageName } from "./assets.gen"
import { HTCP_BLENDS, loadHtcpID, loadHtcpTimer } from "./htcp"

const I = assets.images
const M = assets.maps
const P = assets.positions
const ID = assets.id

type BackKey = "b2" | "b3" | "b4" | "b5" | "b6" | "b7" | "b8"
type WipeName = Extract<ImageName, `m_wipe_${string}`>
type SpinnerName = Extract<ImageName, `spinner_${string}`>

/**
 * The XSN Sports game sites behind the screen's ad carousel (2003, now dead), via the Internet
 * Archive. linkN shows after colour N's fade; m_wipe_N.gif wipes the screen to the same game.
 */
const GAMES: { tooltip: string; year: number; url: string }[] = [
  { tooltip: "NFL Fever 2004", year: 2003, url: "http://xbox.com/nflfever2004" },
  { tooltip: "Rally Sport Challenge 2", year: 2004, url: "http://xbox.com/rallisportchallenge2" },
  { tooltip: "NBA Inside Drive 2004", year: 2003, url: "http://xbox.com/nbainsidedrive2004" },
  { tooltip: "Links 2004", year: 2003, url: "http://xbox.com/links" },
  { tooltip: "Top Spin", year: 2003, url: "http://xbox.com/topspin" },
  { tooltip: "NHL Rivals 2004", year: 2003, url: "http://xbox.com/nhlrivals2004" },
  { tooltip: "Amped 2", year: 2003, url: "http://xbox.com/amped2" },
]

/** htcpStartup(): the colour, ad and d-pad the skin reopens with (from the saved htcpID). */
function htcpStartup() {
  const mainColor = loadHtcpID()
  const backs: Record<BackKey, number> = { b2: 0, b3: 0, b4: 0, b5: 0, b6: 0, b7: 0, b8: 0 }
  let mainStatus = 1
  let htcpStatus = 0
  let wipe: WipeName | null = null
  let spinner: SpinnerName = "spinner_open_1.gif" // wms:158
  let link = 0
  if (mainColor >= 1 && mainColor <= 7) {
    backs[`b${mainColor + 1}` as BackKey] = 255
    // Sic: colour 3 also raises mainBack3 (xsn.js:659), which mainBack4 covers anyway.
    if (mainColor === 3) backs.b3 = 255
    mainStatus = mainColor
    htcpStatus = mainColor - 1
    wipe = `m_wipe_${mainColor}.gif` as WipeName
    spinner = `spinner_open_${mainColor + 1}.gif` as SpinnerName
    link = mainColor
  } else if (mainColor === 8) {
    wipe = "m_wipe_8.gif"
    spinner = "spinner_open_1.gif"
    mainStatus = 8
    htcpStatus = 7
  }
  return { backs, mainStatus, htcpStatus, wipe, spinner, link }
}

type MainViewProps = {
  windowManager: SkinProps["windowManager"]
  views: {
    pl: boolean
    eq: boolean
    vis: boolean
    /** The album window (not in the original): the metadata text toggles it. */
    album: boolean
    /** toggleView(name, id): sampleAlpha() first, so the window opens at the main colour. */
    toggle: (view: "pl" | "eq" | "vis" | "album", winAlpha: number) => void
    openLibrary: (winAlpha: number) => void
  }
}

export function MainView({ windowManager, views }: MainViewProps) {
  const player = usePlayer()
  const [boot] = useState(htcpStartup)

  // ---- Hyper-Transient Color Phasing (main half) ------------------------------------------------

  const [htcp, setHtcp] = useState<{
    mainStatus: number
    htcpStatus: number
    wipe: WipeName | null
    wipeKey: number
    spinner: SpinnerName
    spinnerKey: number
    link: number
    interval: number
  }>({
    mainStatus: boot.mainStatus,
    htcpStatus: boot.htcpStatus,
    wipe: boot.wipe,
    wipeKey: 0,
    spinner: boot.spinner,
    spinnerKey: 0,
    /** link1..link7 (link0 is a 1x1 placeholder). */
    link: boot.link,
    interval: 500, // mainView timerInterval="500"
  })

  /** htcpCheck(): onEndAlphaBlend of mainBack2..8. */
  const htcpCheck = () =>
    setHtcp((h) => {
      let htcpStatus = h.htcpStatus + 1
      if (htcpStatus === 8) htcpStatus = 0
      return { ...h, htcpStatus, spinner: `spinner_spin_${htcpStatus}.gif` as SpinnerName, spinnerKey: h.spinnerKey + 1, link: htcpStatus }
    })
  const [backBlends, backs] = useAlphaBlends<BackKey>(() => boot.backs, { ...HTCP_BLENDS, onEnd: htcpCheck })

  // mainStartUp(): htcpSetTimerStatus / htcpSetTimer / htcpSetID / htcpSetMsg store the defaults.
  useEffect(() => {
    if (loadPref(ID, "htcpTimerStatus", "--") === "--") savePref(ID, "htcpTimerStatus", "true")
    if (loadPref(ID, "htcpTimer", "--") === "--") {
      savePref(ID, "htcpTimer", "1500")
      savePref(ID, "htcpViewTimer", "10000")
    }
    if (loadPref(ID, "htcpID", "--") === "--") savePref(ID, "htcpID", "8")
    if (loadPref(ID, "htcpMsg", "--") === "--") savePref(ID, "htcpMsg", "true")
  }, [])

  /** htcpMain(): every viewTimer + mainTimer ms, fade to the next colour and wipe to the next ad. */
  const htcpMain = () => {
    const mainTimer = loadHtcpTimer()
    if (loadPref(ID, "htcpTimerStatus", "true") !== "true") {
      setHtcp((h) => ({ ...h, interval: 500 }))
      return
    }
    // hideLinks()
    const h = { ...htcp, link: -1 }
    const step = (back: BackKey, id: number) => {
      backs.to(back, 255, mainTimer)
      h.mainStatus++
      savePref(ID, "htcpID", String(id))
      h.wipe = `m_wipe_${id}.gif` as WipeName
      h.wipeKey++
    }
    if (h.mainStatus === 1 && h.htcpStatus === 0) step("b2", 1)
    else if (h.mainStatus === 2 && h.htcpStatus === 1) step("b3", 2)
    else if (h.mainStatus === 3 && h.htcpStatus === 2) step("b4", 3)
    else if (h.mainStatus === 4 && h.htcpStatus === 3) step("b5", 4)
    else if (h.mainStatus === 5 && h.htcpStatus === 4) step("b6", 5)
    else if (h.mainStatus === 6 && h.htcpStatus === 5) step("b7", 6)
    else if (h.mainStatus === 7 && h.htcpStatus === 6) step("b8", 7)
    else if (h.mainStatus === 8 && h.htcpStatus === 7) {
      // White fades out to the orange base; the other copies drop out underneath it.
      backs.to("b8", 0, mainTimer)
      h.mainStatus = 1
      savePref(ID, "htcpID", "8")
      h.wipe = "m_wipe_8.gif"
      h.wipeKey++
      for (const k of ["b2", "b3", "b4", "b5", "b6", "b7"] as const) backs.set(k, 0)
    }
    const viewTimer = Number(loadPref(ID, "htcpViewTimer", "10000"))
    h.interval = Math.round(viewTimer) + Math.round(mainTimer)
    setHtcp(h)
  }
  useViewTimer(htcp.interval, htcpMain)

  /** sampleAlpha(): the alpha of the copy now fading, saved for a window about to open. */
  const sampleAlpha = () => {
    const id = loadHtcpID()
    const key: BackKey | null = id >= 1 && id <= 6 ? (`b${id + 1}` as BackKey) : id === 7 || id === 8 ? "b8" : null
    if (!key) return Number(loadPref(ID, "winAlpha", "255"))
    const a = backs.get(key, boot.backs[key])
    savePref(ID, "winAlpha", String(a))
    return a
  }

  // ---- Media ------------------------------------------------------------------------------------

  const playing = player.playState === "playing"
  const stopAvailable = playing || player.playState === "paused" || player.playState === "buffering"
  const pauseAvailable = playing || player.playState === "buffering"
  const hasPlaylist = !!player.playlist && player.playlist.album.songs.length > 0

  // updateMetadata('status') on every status change (and once at start-up), updateMetadata('playlist')
  // when the playlist changes. While media is open the 'playlist' branch appends the title to the
  // line already shown ("... - Title" + "Title"); a status change in the same update rewrites it.
  const [metadata, setMetadata] = useState("")
  const [seen, setSeen] = useState<{ status: string; album: string } | null>(null)
  const album = player.playlist ? `${player.playlist.artist.name}/${player.playlist.album.name}` : ""
  const statusKey = `${player.status}|${player.mediaOpen}|${player.current?.song.id ?? ""}`
  const name = player.current?.song.title ?? ""
  const author = player.current?.artist.name ?? ""
  if (!seen || seen.status !== statusKey || seen.album !== album) {
    let value = metadata
    if (seen && seen.album !== album && hasPlaylist) {
      if (!player.mediaOpen) value = author !== "" ? `${author} - ` : ""
      value += name
    }
    if ((!seen || seen.status !== statusKey) && player.mediaOpen) {
      value = player.status
      if (value !== "") value += " - "
      value += author !== "" ? `${author} - ` : ""
      value += name
    }
    setSeen({ status: statusKey, album })
    if (value !== metadata) setMetadata(value)
  }

  // Time: four LED digits from time.png; click them to switch between elapsed and remaining.
  // loadMainPrefs() inverts the saved seekStatus and SetTimeShowState() flips it back, so a
  // first run (nothing saved) starts on the countdown.
  const [seekStatus, setSeekStatus] = useState(() => {
    const saved = loadPref(ID, "seekStatus", "--")
    const s = saved !== "--" ? (saved.toLowerCase() === "true" ? false : true) : true
    return !s
  })
  const SetTimeShowState = () => {
    const next = !seekStatus
    setSeekStatus(next)
    savePref(ID, "seekStatus", String(next)) // saveMainPrefs() ran on close
  }
  const [seekDrag, setSeekDrag] = useState<number | null>(null)
  const seekValue = seekDrag ?? player.position
  // drawSeekDigits(seconds), negative times clamped to 0.
  const seconds = seekStatus ? seekValue : player.duration - seekValue
  const [d1, d2, d3, d4] = seekDigits(Math.max(0, seconds - (seconds % 1)))

  // updateSeekToolTip(): "m:ss / duration" while dragging, "Seek" again on mouse up.
  const seekTip = (() => {
    if (seekDrag === null || !player.mediaOpen) return "Seek"
    const v = seekDrag
    const hh = Math.floor(v / 3600)
    const mm = Math.floor((v - hh * 3600) / 60)
    const ss = Math.floor(v - mm * 60 - hh * 3600)
    const pad = (n: number) => (n < 10 ? `0${n}` : String(n))
    const dur = player.duration ? `${pad(Math.floor(player.duration / 60))}:${pad(Math.floor(player.duration % 60))}` : ""
    return `${hh === 0 ? "" : pad(hh) + ":"}${pad(mm)}:${pad(ss)} / ${dur}`
  })()

  // Volume: value_onchange shows the level as the tooltip and unmutes; onMouseUp says "Volume" again.
  const [volTip, setVolTip] = useState("Volume")
  const setVolume = (v: number) => {
    const vol = Math.max(0, Math.min(100, Math.round(v)))
    player.setVolume(vol)
    setVolTip(String(vol))
    player.setMute(false)
  }
  const volInc = () => setVolume(player.volume < 95 ? player.volume + 5 : 100)
  const volDec = () => setVolume(player.volume > 5 ? player.volume - 5 : 0)
  const seekInc = () => {
    if (!player.mediaOpen) return
    player.seek(player.position < player.duration ? player.position + 10 : player.duration)
  }
  const seekDec = () => {
    if (!player.mediaOpen) return
    player.seek(player.position > 10 ? player.position - 10 : 0)
  }

  const showHide = (open: boolean, what: string) => `${open ? "Hide" : "Show"} ${what}`
  const digit = (x: number, d: number) => (
    <div
      key={x}
      role="button"
      aria-label="Toggle elapsed / remaining time"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={SetTimeShowState}
      style={{ position: "absolute", left: x, top: 0, width: 14, height: 12, overflow: "hidden", cursor: "pointer", pointerEvents: "auto" }}
    >
      <Picture img={I["time.png"]} style={{ position: "absolute", left: -d * 14, top: 0 }} />
    </div>
  )

  return (
    <div style={{ position: "relative", width: 409, height: 277 }}>
      {/* mainBack1..8: the eight colours, stacked. */}
      <Layer z={1} img={I["main_back_1.png"]} shaped />
      {([2, 3, 4, 5, 6, 7, 8] as const).map((n) => {
        const b = layerFade(backBlends[`b${n}`])
        return <Layer key={n} z={n} img={I[`main_back_${n}.png`]} shaped opacity={b.opacity} fadeMs={b.fadeMs || undefined} />
      })}

      <Layer x={49} y={18} z={30} img={I["m_glare.png"]} passThrough />
      <ImageButton
        x={121}
        y={20}
        z={32}
        img={I["m_logo_no.png"]}
        hover={I["m_logo_hov.png"]}
        down={I["m_logo_do.png"]}
        tooltip="XSN Sports"
        onClick={() => openArchived(2003, "http://xbox.com/xsnsports")}
      />

      {/* The ad carousel: the screen wipes to the next game at every colour change. */}
      <Layer x={68} y={88} z={18} w={205} h={70}>
        {htcp.wipe && <Picture key={htcp.wipeKey} img={I[htcp.wipe]} style={{ position: "absolute" }} />}
      </Layer>
      {/* link1..7: invisible buttons over the ad; hovering lights the game's logo up. */}
      <Layer x={68} y={94} z={19} w={184} h={59}>
        {GAMES.map((g, i) => (
          <ImageButton
            key={g.tooltip}
            img={I["link.png"]}
            hover={I[`link_${i + 1}.png` as ImageName]}
            visible={htcp.link === i + 1}
            tooltip={g.tooltip}
            onClick={() => openArchived(g.year, g.url)}
          />
        ))}
      </Layer>

      {/* mainButtons */}
      <Layer z={20} w={409} h={277}>
        <SkinText
          x={136}
          y={162}
          w={80}
          h={30}
          value={metadata}
          font="Verdana"
          sizePt={8}
          italic
          color="#4ABBFE"
          align="center"
          scrolling
          scrollDelay={80}
          scrollAmount={2}
          tooltip={views.album ? "Hide Album Info" : "Show Album Info"}
          onClick={() => views.toggle("album", sampleAlpha())}
        />

        <ButtonGroup
          x={73}
          y={71}
          img={I["m_top_no.png"]}
          hover={I["m_top_hov.png"]}
          down={I["m_top_do.png"]}
          map={M["m_top_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Open File", onClick: () => views.openLibrary(sampleAlpha()) },
            { color: "0033ff", tooltip: showHide(views.vis, "Visualizations"), onClick: () => views.toggle("vis", sampleAlpha()) },
            { color: "0066ff", tooltip: showHide(views.eq, "Equalizer"), onClick: () => views.toggle("eq", sampleAlpha()) },
            { color: "0099ff", tooltip: showHide(views.pl, "Playlist"), onClick: () => views.toggle("pl", sampleAlpha()) },
            // #00ccff, the "i" (toggleContent / "Show XSN Sports Information"), is commented out: painted but dead.
            { color: "00ffff", tooltip: "Return To Full Mode", onClick: windowManager.openSkinChooser },
            { color: "00ffcc", tooltip: "Minimize", onClick: windowManager.minimize },
            { color: "00ff99", tooltip: "Close", onClick: windowManager.close },
          ]}
        />

        <Slider
          x={74}
          y={174}
          w={136}
          h={11}
          thumb={I["seek_thumb.png"]}
          thumbDown={I["seek_thumb_do.png"]}
          borderSize={5}
          min={0}
          max={player.duration || 1}
          value={player.position}
          enabled={player.mediaOpen && player.duration > 0}
          onChange={setSeekDrag}
          onCommit={(v) => {
            player.seek(v)
            setSeekDrag(null)
          }}
          tooltip={seekTip}
        />

        <CustomSlider
          x={232}
          y={85}
          img={I["volume.png"]}
          downImg={I["volume_do.png"]}
          pos={P["volume_map.png"]}
          max={100}
          value={player.volume}
          onChange={setVolume}
          onCommit={() => setVolTip("Volume")}
          tooltip={volTip}
          onKeyDown={(e) => {
            // volKey(): right/up louder, left/down quieter.
            if (e.key === "ArrowRight" || e.key === "ArrowUp") volInc()
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") volDec()
          }}
        />

        <ImageButton
          x={78}
          y={187}
          img={I["m_prev_no.png"]}
          hover={I["m_prev_hov.png"]}
          down={I["m_prev_do.png"]}
          disabledImg={I["m_prev_dis.png"]}
          enabled={hasPlaylist}
          tooltip="Previous"
          onClick={player.previous}
        />
        <ImageButton
          x={102}
          y={187}
          z={3}
          img={I["m_pause_no.png"]}
          hover={I["m_pause_hov.png"]}
          down={I["m_pause_do.png"]}
          visible={pauseAvailable}
          tooltip="Pause"
          onClick={player.pause}
        />
        <ButtonGroup
          x={102}
          y={187}
          img={I["m_trans_no.png"]}
          hover={I["m_trans_hov.png"]}
          down={I["m_trans_do.png"]}
          disabledImg={I["m_trans_dis.png"]}
          map={M["m_trans_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Play", enabled: !pauseAvailable, onClick: player.play },
            { color: "0033ff", tooltip: "Stop", enabled: stopAvailable, onClick: player.stop },
            { color: "0066ff", tooltip: "Next", enabled: hasPlaylist, onClick: player.next },
          ]}
        />

        {/* The d-pad: volume up/down, mute, seek back/forward. */}
        <ButtonGroup
          x={299}
          y={66}
          img={I["m_spinner_no.png"]}
          hover={I["m_spinner_hov.png"]}
          down={I["m_spinner_do.png"]}
          map={M["m_spinner_map.png"]}
          elements={[
            { color: "0000ff", tooltip: "Increase Volume", onClick: volInc },
            {
              color: "0033ff",
              tooltip: player.mute ? "Sound" : "Mute",
              down: player.mute,
              onClick: () => player.setMute(!player.mute),
            },
            { color: "0066ff", tooltip: "Decrease Volume", onClick: volDec },
            { color: "0099ff", tooltip: "Seek Reverse", onClick: seekDec },
            { color: "00ccff", tooltip: "Seek Forward", onClick: seekInc },
          ]}
        />
      </Layer>

      {/* LED time: a dash for remaining time, then mm:ss. */}
      <Layer x={99} y={164} z={22} img={I["time_mark.png"]} passThrough />
      <Layer x={66} y={163} z={20} w={67} h={12}>
        {!seekStatus && (
          <div
            role="button"
            aria-label="Toggle elapsed / remaining time"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={SetTimeShowState}
            style={{ position: "absolute", left: 0, top: 0, cursor: "pointer", pointerEvents: "auto" }}
          >
            <Picture img={I["time_dash.png"]} />
          </div>
        )}
        {digit(6, d1)}
        {digit(20, d2)}
        {digit(39, d3)}
        {digit(53, d4)}
      </Layer>

      {/* spinnerAnim: the d-pad flips into a disc of the new colour and back (passThrough). */}
      <Layer x={297} y={65} z={21} w={76} h={76}>
        <Picture key={htcp.spinnerKey} img={I[htcp.spinner]} style={{ position: "absolute" }} />
      </Layer>
    </div>
  )
}
