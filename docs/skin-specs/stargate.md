# Stargate (WMP 9/10-era skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`) are to the UTF-8 source the import pipeline writes to `skins-src/stargate/source/stargate.wms` (93 lines, no script file). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Archive: `stargate.wms` and five 8-bit 512×410 BMPs (backgroundImage, hoverImage, downimage, mappingImage, visback). The archive's local header for `visback.bmp` is damaged; the importer read it through the central directory. The recovered file is byte-for-byte the expected size (210 998 bytes, same header as the other four) and decodes to a clean black disc (98–413 × 48–349) with a dark-green anti-aliased rim on the #00FF33 key: it sits exactly inside the gate's ring.

---

## 1. Identity

| Field | Value |
|---|---|
| theme | `id="stargate"`, `title="stargate"`, `author="Fireball"`, `authorVersion="1.00"`, `version="1"`, `copyright="2004"` (wms:1-6) |
| view | background backgroundImage.bmp (512×410, no width/height), `clippingColor="#00FF33"`, `titleBar="False"`, `zIndex="2"` (meaningless on a view) |
| script | none: every action is inline |

A fan skin of the Stargate from *Stargate SG-1*: the window is the ring itself.

## 2. Look

The **Stargate**: a dark-grey carved stone ring covered in glyphs, with nine chevrons (copper-lit V-shaped clamps) around it, on a transparent window. Inside the ring, the **event horizon**: a black disc where the visualization plays. Each chevron and two small plates at the bottom are buttons; hovering lights an **orange icon** on the chevron (hoverImage.bmp), pressing shows a darker engaged chevron (downimage.bmp). There is no text anywhere: no title, time, volume or seek.

Chevron layout (clockwise from the top): ▶ Play (top), ❚❚ Pause, ▶▶ Next, ⏏ Open, ✕ Close (bottom right), ◀ ▶ visualization plates (bottom centre), — Minimize (bottom left), ⧉ Return to Full Mode, ◀◀ Previous, ■ Stop (top left).

## 3. States and modes

None. One view, no script, no preferences. The predefined elements follow player availability (`enabled="wmpenabled:…"`): Play is disabled while playing, Stop while stopped, Previous/Next without a playlist. A disabled button has no art (no `image` or `disabledImage`), so its chevron is just the background and doesn't light up.

## 4. Intro / outro and animations

None.

## 5. Sounds

None.

## 6. Controls map

Group at 0,0 (wms:31-83), 512×410 map; hit areas are the chevrons (bounding boxes):

| control | element | mappingColor | hit area | action | tooltip |
|---|---|---|---|---|---|
| Play | `<PLAYELEMENT>` l.35 | #FF00FF | 222–290 × 9–30 | play | "Play" |
| Pause | buttonelement `pauseButton` l.64 | #00FFFF | 351–405 × 30–69 | `player.controls.pause()` (always enabled) | "Pause" |
| Next Track | `<NEXTELEMENT>` l.45 | #FFFF00 | 427–460 × 122–187 | next | "Next Track" |
| Open | buttonelement `openButton` l.59 | #0000FF | 414–455 × 255–322 | `player.URL = theme.openDialog('FILE_OPEN','FILES_ALLMEDIA'); player.controls.play();` | "Open" |
| Close | buttonelement l.41 | #9900FF | 303–359 × 358–394 | `jscripts:view.close();` (§8) | "Close" |
| Next Visualization | `BtnNextVis` l.70 | #FF99FF | 257–290 × 360–382 (+ 9 stray pixels, §8) | `vis.next()`, `enabled="wmpprop:vis.visible"` | "Next Visualization" |
| Previous Visualization | `BtnPreviousVis` l.76 | #FF0099 | 222–256 × 360–382 | `vis.Previous()` | "Previous Visualization" |
| Minimize | buttonelement l.51 | #990066 | 151–201 × 358–391 | `view.minimize()` | "Minimize" |
| Return to Full Mode | buttonelement l.55 | #990000 | 65–99 × 274–300 (+2 stray pixels) | `view.returnToMediaCenter()` | "Return to Full Mode" |
| Previous Track | `<PREVELEMENT>` l.48 | #009933 | 53–84 × 141–177 | previous | "Previous Track" |
| Stop | `<STOPELEMENT>` l.38 | #FF0000 | 109–162 × 30–67 | stop | "Stop" |
| Visualization | `<effects id="vis">` l.21 in a subview | 0,0, 512×410, `windowed="false"` | clipped to the disc | none | |

The subview (wms:14-27, zIndex 1) draws visback.bmp above the ring's background and uses it as its `clippingImage` with `clippingColor="#00FF33"`, so the windowless effects (512×410) only show inside the disc.

## 7. Media features

Transport (play, pause, stop, previous, next), open file, visualization in the event horizon with previous/next. No volume, seek, mute, metadata, playlist or equalizer.

## 8. Easter eggs and hidden behaviours

1. **The event horizon is the visualization**: the effects fill the inner disc of the gate (the "kawoosh" area), masked by visback.bmp.
2. **`jscripts:` works by accident** (l.44): the Close button's handler is `jscripts:view.close();` (an extra "s"). That isn't the optional `JScript:` prefix, but JavaScript parses `jscripts:` as a statement label, so `view.close()` still runs. The same goes for `jscript: player.URL = …` on Open.
3. **Hidden pixel hotspots on the Play chevron**: nine anti-aliased pixels around the top chevron (e.g. 259,8 · 261,8 · 225,9 · 219,10 · 267,17 · 264,23 · 263,25 · 249,26) came out exactly #FF99FF, the Next Visualization colour. Hovering one of them lights the ▶ plate at the bottom of the gate, and clicking it changes the visualization. Two stray #990000 pixels (60,262 and 82,308) likewise belong to Return to Full Mode.
4. **Visualization buttons bound to visibility**: `enabled="wmpprop:vis.visible"` (always true here).
5. **Customised built-in tooltips**: "Next Track" / "Previous Track" on the predefined elements.
6. **Pause is a plain buttonelement**, so it stays enabled (and lights up) when nothing plays, unlike Play/Stop/Next/Previous.
7. **Open** shows the file dialog and plays the choice straight away.

## 9. Runtime requirements

`theme.openDialog`, `player.URL`, predefined buttonelements with availability, effects `next()` / `previous()` (case-insensitive `Previous`), subview `clippingImage` masking a windowless effects element, view-level `clippingColor` window shape, a ZIP reader that tolerates the damaged local header.

## 10. Web port notes

- One 512×410 ring-shaped window; the visualization canvas is clipped to the disc's region.
- No playlist area: "Open" stands in for the file dialog with a small library window beside the gate.
- `compact`: the library window goes under the gate.

## Port notes

Hand-ported to `components/skins/stargate/` (2026-12-01): `index.tsx` (windows), `main-view.tsx` (the gate), `open-dialog.tsx` (a stand-in for `theme.openDialog`, local kit gap).

Album window: the gate's own art (`album-view.tsx`; a 10×40 patch of the ring's stone repeated round a black event-horizon panel, and the ◀ ▶ plates (flip between info and art) and ✕ chevron cut out with their mapping regions, lit by `hoverimage` / `downimage` as on the gate), 300×300 left of the ring (under the gate on phones, where it and the Open dialog close each other), opened by clicking the event horizon, as the skin has no title.

**Ported**
- The ring-shaped window, the eleven mapped chevrons/plates with their orange hover icons and engaged pressed art, availability on the predefined elements (Play off while playing, Stop off while stopped), Pause always live.
- The visualization filling the event horizon (512×410 canvas clipped to visback.bmp's disc), previous/next on the app-wide preset.
- "Open": a small Windows 2000-style Open dialog beside the gate (under it on phones) whose list is the music library; double-click plays, ✕ closes it.

**Easter eggs / hidden behaviours implemented** (how to trigger)
1. The event-horizon visualization (play something).
2. The stray #FF99FF pixels around the Play chevron: hover single pixels just around the top chevron's edges and the ▶ plate at the bottom lights up; a click there changes the visualization. They come with the imported hit region.
3. Close works despite `jscripts:` (a JS label).

**Deviations**
- The Open dialog is a stand-in (WMP showed the Windows file picker); it stays open after a track is chosen.
- Map pixels outside the ring's opaque art stay clickable (WMP cut them off with the window shape); only a few anti-aliased edge pixels are affected.

**Asset check**: `visback.bmp` (recovered from a damaged local ZIP header) is intact: correct size and header, a clean black disc with an anti-aliased rim that fits the ring's opening exactly.

**Not verified**: the visualization while playing (no music was started while testing).

### Kit migration

(2026-12-01) The event horizon's hand-written clip `<div>` is now the kit's `Clipped` (`clip={visback.bmp} interactive`), same box, clip and hit area. `open-dialog.tsx` stays local (the kit has no `theme.openDialog` stand-in).

Found while checking: the regenerated `assets.gen.ts` no longer gives `visback.bmp` a `region` (the importer now only adds regions to configured shapes and keyed backgrounds), so the visualization canvas is no longer cut to the disc and covers the whole 512×410 gate, and the disc layer's transparent corners take the mouse. This happens with the pre-migration code too. Fix: give `visback.bmp` a region again in the importer config (`shapes: ["visback.bmp"]`) and re-import; the PNG itself is unchanged.
