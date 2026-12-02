# iPod Shuffle Red (WMP skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`) are to the UTF-8 source the import pipeline writes to `skins-src/ipod-shuffle-red/source/ipod shuffle red.wms` (51 lines, no script). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Archive: the `.wms`, `background.bmp` (224×208, 24-bit) and `map.bmp` (224×208, 4-bit, 8 colours). A tiny fan skin made in 2020, long after WMP skins' heyday.

## 1. Identity

| Field | Value |
|---|---|
| theme | `id="Summary"` (a template leftover), `title="iPod Shuffle Red"`, `author="Mediaworks"`, `Copyright="©2020 Mediaworks. All Rights Reserved"` (wms:1) |
| view | background.bmp, `clippingColor="#FF00FF"` (the window is the player's rounded-square outline with its two top buttons), `titleBar="false"`, no script |

## 2. Look

A front-on render of a 4th-generation Apple **iPod shuffle in (PRODUCT)RED**: a red anodised square with a white click wheel (＋ top, ◀◀ left, ▶▶ right, − bottom) around a red centre button printed ▶❚❚, and two small bumps on the top edge (the real device's VoiceOver button and power switch). Nothing else: no text, display, sliders or visualization.

## 3. States, intro, animations, sounds

None. The button group has only a `mappingImage`: no `image`, `hoverImage` or `downImage`, so the buttons give **no visual feedback** at all; only the cursor and tooltips show they exist.

## 4. Controls map (map.bmp, group at 0,0)

| control | mappingColor (wms line) | where | action | tooltip |
|---|---|---|---|---|
| Play | #00FF00 (l.10) | left half of the centre button (58–110 × 50–157) | `player.controls.play()` | "Play" |
| Pause | #0000FF (l.15) | right half of the centre button (111–165 × 50–157) | `player.controls.pause()` | "Pause" |
| Stop | #007F7F (l.20) | left bump on the top edge (126–147 × 0–11) | `player.controls.stop()` | "Stop" |
| Next | #00FFFF (l.25) | wheel, right (▶▶) | `player.controls.next()` | "Next" |
| Previous | #FF7F00 (l.30) | wheel, left (◀◀) | `player.controls.previous()` | "Previous" |
| Minimize | #FF0000 (l.35) | wheel, bottom (−) | `view.minimize()` | "Minimize" |
| Return to Full Mode | #FFFF00 (l.40) | wheel, top (＋) | `view.returnToMediaCenter()` | "Return to Full Mode" |
| Close | #7F7F7F (l.45) | right bump on the top edge (196–216 × 0–9) | `view.close()` | "Close" |

All plain buttonelements: always enabled.

## 5. Media features

Play, pause, stop, previous, next. No volume (the wheel's ＋/− are window buttons), seek, metadata, playlist or visualization.

## 6. Easter eggs and hidden behaviours

1. **＋ and − aren't volume**: the click wheel's volume marks are mapped to Return to Full Mode (＋) and Minimize (−).
2. **The ▶❚❚ button is split down the middle**: the left half (under ▶) plays, the right half (under ❚❚) pauses.
3. **The top-edge buttons**: the left bump stops playback, the right one closes the player.
4. **Invisible buttons**: no hover or pressed art anywhere.
5. `theme id="Summary"`: an id left over from the template the skin was built from; mixed `jscript:` / `JScript: ` handler prefixes (both optional).

## 7. Web port notes

One 224×208 window shaped by the background; the eight map regions as invisible buttons with tooltips. No playlist area and no Open button, so the skin plays whatever album is cued (Next / Previous walk through it), like the real screenless shuffle.

## Port notes

Hand-ported to `components/skins/ipod-shuffle-red/index.tsx` (2026-12-01): the shaped window and the eight mapped regions as invisible buttons with the original tooltips, wired to the player and the window manager.

Album window: cut from `background.bmp` (`album-view.tsx`; a bigger red slab with the photo's lit and shaded edges and both top-edge buttons around a click-wheel-white panel; the right button closes, the left flips between info and art, both art-less like the player's), 300×280 right of the shuffle (under it on phones), opened by clicking the red face around the wheel, as there is no display or title.

**Hidden behaviours implemented** (how to trigger): ＋ on the wheel returns to full mode (the skin chooser) and − minimizes; the ▶ half of the centre button plays and the ❚❚ half pauses; the left top bump stops and the right one closes.

**Deviations**: the kit shows a pointer cursor over the regions (WMP kept the arrow). No library access, as in the original (no playlist or Open button).

**Not verified**: playback through the buttons (no music was started while testing).

### Kit migration

(2026-12-01) Nothing to migrate: the skin is a background `Layer` and one kit `ButtonGroup`, with no local helpers.
