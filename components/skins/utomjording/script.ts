// Utomjording.js (Microsoft's launch-skin template, cut down by HL Design), ported statement by
// statement over one state record: the script's globals plus every element property its handlers
// write. Handlers get a copy (draft) of the record; WMP swallowed script errors, so whatever a
// handler wrote before throwing is kept (run()).
//
// The template's tooltip string table (xVisTt / xVideoTt) didn't come along, so SetVisibility()
// throws after switching the screen's page but before `currentPane = newPane`: currentPane stays
// visPane forever and the side keys select pages instead of toggling them.

import { openArchived } from "@/components/wmp/links"

/** The skin's 2000 links, all gone: their Internet Archive snapshots. */
export const launchURL = (url: string) => openArchived(2000, url)

// js:5-10
export const plPane = 0
export const infoPane = 1
export const eqPane = 2
export const vidPane = 3
export const visPane = 4

/** The script's globals plus every element property its handlers write (by .wms id). */
export type Script = {
  currentPane: number
  vidIsRunning: boolean
  /** pl.visible / sPlView.visible: the playlist page. */
  pl: boolean
  sPlView: boolean
  /** The info page. */
  sInfo: boolean
  /** The equalizer page. */
  sEq: boolean
  /** The video element (never shown here: audio only). */
  vid: boolean
  /** The visualization; under it the "vis" subview's own UTOMJORDING logo screen. */
  visEffects: boolean
  /** Tooltips the handlers try to write (bVisToggle is the dead preset group; the side keys are
   *  never down, so their downToolTips never show). The throws below mean none is ever set. */
  tips: { bVisToggleUp: string; bgTogglePlDown: string; bgToggleInfoDown: string; bgToggleEqDown: string }
}

type StringTableText = { toolTip: string; value: string }

/** An id the script names but the .wms never defines (xVisTt, xVideoTt, artist, bClose): JScript throws "'x' is undefined". */
function undefinedId(id: string): StringTableText & { enabled: boolean } {
  throw new ReferenceError(`'${id}' is undefined`)
}

/** WMP runs each handler and swallows its errors: whatever it wrote before throwing stays. */
export function run(fn: () => void) {
  try {
    fn()
  } catch {
    // Silently ignored, as WMP did (no ScriptDebugging).
  }
}

export const draft = (s: Script): Script => ({ ...s, tips: { ...s.tips } })

/** SetVisibility(newPane), js:71-149. Every audio branch throws at its tooltip line. */
export function SetVisibility(d: Script, newPane: number) {
  // bVisToggle.enabled = true; (the dead visualization-preset group, wms:62-82: nothing to draw)

  switch (newPane) {
    case plPane:
      d.pl = d.sPlView = true
      // sEq.visible = vid.visible = visEffects.visible = bgToggleEq.down = false;
      // (note: sInfo stays as it was)
      d.sEq = d.vid = d.visEffects = false
      d.tips.bVisToggleUp = d.tips.bgTogglePlDown = (d.vidIsRunning ? undefinedId("xVideoTt") : undefinedId("xVisTt")).toolTip
      break

    case infoPane:
      d.sInfo = true
      // sEq.visible = pl.visible = sPlView.visible = vid.visible = visEffects.visible = bgTogglePl.down = false;
      d.sEq = d.pl = d.sPlView = d.vid = d.visEffects = false
      d.tips.bVisToggleUp = d.tips.bgToggleInfoDown = (d.vidIsRunning ? undefinedId("xVideoTt") : undefinedId("xVisTt")).toolTip
      break

    case eqPane:
      d.sEq = true
      // pl.visible = sInfo.visible = sPlView.visible = vid.visible = visEffects.visible = bgTogglePl.down = false;
      d.pl = d.sInfo = d.sPlView = d.vid = d.visEffects = false
      d.tips.bVisToggleUp = d.tips.bgToggleEqDown = (d.vidIsRunning ? undefinedId("xVideoTt") : undefinedId("xVisTt")).toolTip
      break

    case vidPane:
      d.vid = true
      d.pl = d.sPlView = d.sEq = d.sInfo = d.visEffects = false
      d.tips.bVisToggleUp = ""
      d.tips.bgToggleEqDown = d.tips.bgTogglePlDown = undefinedId("xVideoTt").toolTip
      // bVisToggle.enabled = false; (never reached)
      break

    case visPane:
      d.visEffects = true
      // sInfo.visible = pl.visible = sPlView.visible = sEq.visible = vid.visible = bgTogglePl.down = bgToggleEq.down = false;
      d.sInfo = d.pl = d.sPlView = d.sEq = d.vid = false
      d.tips.bVisToggleUp = undefinedId("xVisTt").value
      d.tips.bgToggleEqDown = d.tips.bgTogglePlDown = undefinedId("xVisTt").toolTip
      break
  }

  // Never reached for any pane: currentPane stays visPane (js:10) for good.
  d.currentPane = newPane
}

// js:152-178
export const ToggleVis = (d: Script) => SetVisibility(d, d.currentPane === visPane ? (d.vidIsRunning ? vidPane : visPane) : visPane)
export const TogglePlaylist = (d: Script) => SetVisibility(d, d.currentPane === plPane ? (d.vidIsRunning ? vidPane : visPane) : plPane)
export const ToggleInfo = (d: Script) => SetVisibility(d, d.currentPane === infoPane ? (d.vidIsRunning ? vidPane : visPane) : infoPane)
export const ToggleEq = (d: Script) => SetVisibility(d, d.currentPane === eqPane ? (d.vidIsRunning ? vidPane : visPane) : eqPane)

/** UpdateMetadata(), js:192-195: writes a text called "artist" the skin doesn't have. */
function UpdateMetadata(author: string) {
  const artist = undefinedId("artist")
  artist.value = author
}

/** OnOpenStateChange(), js:29-39. */
export function OnOpenStateChange(d: Script, mediaOpen: boolean, author: string) {
  if (mediaOpen) {
    // vidIsRunning = (player.currentMedia.ImageSourceWidth > 0): music only here.
    d.vidIsRunning = false
    UpdateMetadata(author) // throws: the next line never runs
    undefinedId("bClose").enabled = !d.vidIsRunning
  }
}

/** OnPlayStateChange(), js:47-52: runs whatever page is showing. */
export function OnPlayStateChange(d: Script, playing: boolean, paused: boolean) {
  d.visEffects = !d.vidIsRunning && (playing || paused)
}

/** The .wms's initial values, then Init() (js:16-27). */
export function initialScript(stopAvailable: boolean, mediaOpen: boolean, playing: boolean, paused: boolean): Script {
  const d: Script = {
    currentPane: visPane,
    vidIsRunning: false,
    pl: false,
    sPlView: false,
    sInfo: false,
    sEq: false,
    vid: true,
    // visible="wmpenabled:player.controls.stop" (wms:56)
    visEffects: stopAvailable,
    tips: { bVisToggleUp: "Previous visualization", bgTogglePlDown: "", bgToggleInfoDown: "", bgToggleEqDown: "" },
  }
  run(() => {
    // pl.setColumnResizeMode(0, "Stretches"); pl.setColumnResizeMode(1, "AutoSizeData");
    // (the playlist page's Name column stretches, its Time column fits)
    OnOpenStateChange(d, mediaOpen, "") // throws when a song is already open: Init stops here
    OnPlayStateChange(d, playing, paused)
    if (d.vidIsRunning) SetVisibility(d, vidPane)
  })
  return d
}
