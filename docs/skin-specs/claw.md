# Claw (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/claw/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `claw.wmz` → `claw.wms` (252 lines, of which 224-252 are a comment block after `</theme>`), `claw.js` (108 lines), 31 BMPs, all dated 23 Jun 2000 (the WMP 7 era, like Headspace and Cerulean). No GIFs, sounds or cursors.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | **none** (`<theme>` has only author and copyright, wms:5-8) |
| author | `Microsoft Corporation` |
| copyright | `©2000 Microsoft Corporation. All rights reserved.` |
| scriptFile | `claw.js;res://wmploc.dll/RT_TEXT/#132` (wms:15) |
| view events | `onLoad="OnLoad();"` (wms:16) |
| player events | `OpenState_onchange="OnOpenStateChange();"` (wms:18) |

**One view**, sized by `background.bmp` (289×283), `backgroundColor="black"`, `transparencyColor="#FF00FF"`, `clippingColor="#FF0000"`, `titleBar="false"` (wms:10-17). Red is outside the window; the magenta screen hole (53..235 × 93..217, rounded corners) shows the view's black fill and whatever sits behind the bitmap.

Panes in the screen (js:7-11: `visPane=0, plPane=1, audPane=2, vidPane=3`):

| id | element (wms) | pos | size | zIndex | notes |
|---|---|---|---|---|---|
| `visEffects` | `<effects>` (20-28) | 52,92 | 185×127 | **−1** (behind the bitmap, seen through the hole) | `onClick="previous();"` |
| `vid` | `<video>` (29-35) | 53,100 | 183×118 | 0 | hidden |
| `pl` | `<itemsPlaylist>` (36-40) | 53,100 | 183×118 | 0 | hidden, drop-down visible |
| `sAud` | `<subview>` (41-130) | 53,93 | 178×125 settingspane.bmp | 0 | hidden; audio settings |
| `xSep` | `<text>` (217-220) | – | – | – | invisible; `toolTip=" -- "` (separator) |

## 2. Look

A glossy **ice-blue C-clamp** (liquid-metal render with highlights): two T-handle screws with ball ends rise from the top bar, the frame's arms curve down both sides and end in hooked **claw tips** that curl under the bottom, gripping a screen between them. A black pill in the top bar shows the status in **cyan (#5AD5EB) bold**; a black strip under the screen shows the artist/title and time. Five **pearls** strung under the screen are the transport (a bigger centre pearl for play). Round blue buttons with **yellow** icons: ✲ (visualization) at the top-left ball, a slider icon (audio settings) on the top bar, a page icon (playlist) on the left screw, – and × on the right screw's balls, two overlapping windows (return to full mode) on the right screw. Hover = brighter/yellower, pressed = black icon on darkened blue. The audio settings pane shows the clamp's claw tip again, which **fills with gold** as the volume rises.

| asset | size | use |
|---|---|---|
| background.bmp | 289×283 | the clamp; red = outside, magenta = screen hole |
| vis_* / settings_* / minimize_* / close_* | 24×24 / 23×24 | round buttons (magenta corners, but **no `transparencyColor` on the buttons**) |
| playlist_up / hover / down | 24×26 | rectangular (no magenta) |
| return_up / hover / down | 34×35 | |
| transport_up / hover / down / disabled / map | 144×37 | pearls with yellow icons; **disabled = blank pearls**; black sheet corners; map prev #FF0000, stop #00FF00, play #0000FF, pause #FFFF00, next #FF00FF on black |
| settingspane.bmp | 178×125 | black pane with the blue claw tip on the left and a claw edge on the right |
| volumefill.bmp | 87×123 | the claw tip in **gold** (the volume fill) |
| volumethumb.bmp | 87×1 | **all magenta: an invisible thumb** |
| audioslider.bmp | 111×18 | gold bar (bass / treble track) |
| balanceslider.bmp | 113×17 | gold bar with a centre bump and end ticks |
| thumb_up / hover / down | 7×16 | blue / yellow / dark-blue capsule |

No unused images.

## 3. States & modes

### 3.1 Panes — `SetPane(newPane)` (js:35-65)

Exactly one of `visEffects` / `pl` / `sAud` / `vid` visible; instant. `currentPane` starts at `visPane` (js:11), and `OnLoad` never calls `SetPane`, so the visualization shows by default.

- **✲** `bVis` (wms:132-139): `if(currentPane==visPane) visEffects.next(); else SetPane(vidIsRunning ? vidPane : visPane)`. No tooltip changes: it always says "Next visualization", even when it only returns to the visualization.
- **Audio settings** (wms:140-147): `SetPane(currentPane==audPane ? (vidIsRunning?vidPane:visPane) : audPane)`.
- **Playlist** (wms:148-155): same toggle with `plPane`.
- Clicking the visualization: `previous()` (wms:26), the previous preset.

### 3.2 Video

`OnOpenStateChange()` (js:25-33) sets `vidIsRunning` from `ImageSourceWidth` when media opens, but nothing re-runs `StartVideo` after load: only `OnLoad` (js:17-23) calls `StartVideo()` / `EndVideo()`, and the `<video>` element has **no `onVideoStart` / `onVideoEnd`** handlers. A video started after the skin loaded plays in the hidden `vid` pane (the visualization stays up) until you open and close a pane: the toggles return to `vidPane` once `vidIsRunning` is set.

### 3.3 Metadata — `UpdateMetadata()` (js:81-94)

On every MediaOpen: `metadata.value = author`, plus `xSep.toolTip` (" -- ") when both author and name are non-empty, plus `name`; `metadata.scrolling = textWidth > width`. The status pill is a `<statusText>` that sets its own `scrolling` the same way on every change (wms:180).

## 4. Intro / outro & animations

None, apart from text marquees: both texts scroll only when they overflow, `scrollingAmount="1"` with `scrollingDelay="5"`, **below WMP's 30 ms minimum, so the default 85 ms applies** (≈12 px/s).

## 5. Sounds

None.

## 6. Controls map

| control | element (wms) | pos | action | images | tooltip |
|---|---|---|---|---|---|
| Next visualization | button `bVis` (132-139) | 3,5 | §3.1 | vis_up / hover / down | "Next visualization" |
| Audio settings | button (140-147) | 102,1 | §3.1 | settings_* | "Audio settings" |
| Playlist | button (148-155) | 55,53 | §3.1 | playlist_* | "Playlist" |
| Minimize | `<minimizeButton>` (156-161) | 164,0 | `view.minimize()` | minimize_* | "Minimize" |
| Close | `<closeButton>` (162-167) | 263,4 | `view.close()` | close_* | "Close" |
| Return to Full Mode | `<returnButton>` (168-173) | 207,46 | `view.returnToMediaCenter()` | return_* | "Return to Full Mode" |
| Status | `<statusText id="status">` (175-182) | 93,63 w104 | `player.status`, centred, bold 8 pt #5AD5EB | | |
| Artist -- Title | text `metadata` (183-189) | 54,219 w132 | §3.3, centred, bold 8 pt #5AD5EB | | |
| Elapsed | `<currentPositionText>` (190-196) | `jscript:metadata.left+metadata.width` = 186, `metadata.top` = 219, w49 | right-justified, bold 8 pt #5AD5EB | | |
| Previous / Stop / Play / Pause / Next | `bgPrev` #FF0000, `bgStop` #00FF00, `bgPlay` #0000FF, `bgPause` #FFFF00, `bgNext` #FF00FF (198-215) | group at 73,234 | built-in; disabled ones show blank pearls | transport_* | built-in |
| Visualization | `visEffects` (20-28) | 52,92 | `previous()` | | |

### 6.1 Audio settings pane (`sAud`, positions relative to 53,93)

| control | element (wms) | pos | notes |
|---|---|---|---|
| Volume | `<volumeSlider id="volume">` (50-57) | 0,2, **87×123** (the foreground's size) | vertical, `foregroundImage="volumeFill.bmp" slide="false"`: the gold claw is **revealed from the bottom up** to the value; the thumb is a transparent 87×1 line, so there is nothing to grab but the whole claw takes clicks and drags; un-mutes (built-in) |
| "Volume" | text (58-64) | `volume.left+volume.width+4` = 91, `volume.top+volume.height-14` = 111 | white 8 pt |
| reset | text (65-70) | 135,2 | white 8 pt, **`onClick="eq.reset();"`**, no hand cursor, no tooltip; bands only |
| Bass | `<slider id="bass">` (71-83) | 52,25 (111×18 audioSlider) | −14..14, `wmpprop:eq.gainLevel1`, borderSize 4, thumb_up / hover / down, `AdjustAudio()` | 
| "Bass" | text (84-90) | `bass.left+8` = 60, `bass.top-12` = 13 | |
| Treble | `<slider id="treble">` (91-104) | 52, `bass.top+bass.height+12` = 55 | `eq.gainLevel10` |
| "Treble" | text (105-111) | 60,43 | |
| Balance | `<balanceSlider>` (112-122) | 52, `treble.top+treble.height+13` = 86 (113×17) | borderSize 6, −100..100 |
| "Balance" | text (123-129) | 60,74 | |

`AdjustAudio()` (js:96-108) writes all ten bands: band 1 = bass, band 10 = treble, bands 2..9 on the straight line between them.

## 7. Media features

- Visualization through the screen hole (app-wide preset, two-way `mediacenter` binding), click = previous, ✲ = next.
- Playlist pane (itemsPlaylist with drop-down, WMP's default colours), audio pane (gold-claw volume, bass, treble, balance, reset).
- Transport (no seek, no mute), status, "Artist -- Title", elapsed time.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, timers, random behaviour, preferences or URLs.

1. **The golden claw.** The volume control has no visible slider at all: the settings pane's blue claw tip is overlaid by `volumefill.bmp`, a gold copy revealed from the bottom up to the volume (`slide="false"`), and the thumb is a one-pixel-high all-magenta bitmap. Drag or click anywhere on the claw to pour gold into it. Trigger: open Audio settings.
2. **Blank pearls.** `transport_disabled.bmp` is the pearls without icons, so unavailable buttons (pause and stop while stopped, play while playing) **lose their symbols**.
3. **A seek bar, mute and second volume that were cut.** After `</theme>` the file keeps a commented-out block (wms:224-252) with a black metadata line, a `<seekSlider>` (`frame_seek_bar.bmp` / `frame_seek_thumb.bmp`), a wedge-shaped `<volumeSlider>` and a `<muteButton>` (`frame_mute_*`): images that aren't in the package. The script also declares `currentFrame = ''` and `currentPic = 0` (js:13-15), used nowhere. Both look like leftovers of a picture-"frame" skin template. Claw has **no seek control**.
4. **"reset" is a link without looks**: plain white text that resets the bands on click, with no hand cursor or tooltip.
5. **The ✲ never changes its tooltip**: "Next visualization" even when it only takes you back from another pane.
6. **Video after load stays hidden** until a pane is opened and closed again (§3.2): no `onVideoStart` handler.
7. **Unkeyed buttons**: no button sets `transparencyColor`, so their magenta corners relied on the view's colour key (wms:12).
8. Marquee speed: `scrollingDelay="5"` is below the 30 ms minimum, so WMP fell back to 85 ms per pixel.
9. Typos WMP ignored: `<equalizerSettings enable="true">` (should be `enabled`, wms:47); `fontStyle="bold"` lowercase (accepted).
10. No theme id (like Cerulean).

## 9. Runtime requirements

- `player.openState`, `player.status`, `currentMedia.name`, `getItemInfo("author")`, `ImageSourceWidth`, controls availability, `currentPositionString`, `settings.volume/mute/balance`.
- `mediacenter.effectType/effectPreset` two-way binding.
- `jscript:` attributes reading earlier elements' `left/top/width/height` (and a slider's default size from its foreground image).
- Text `scrolling`, `textWidth`, `width`, `value_onchange`; hidden TEXT `toolTip` as a string.
- `eq.gainLevel1..10`, `eq.reset()`.
- Slider `foregroundImage` + `slide="false"` on a vertical slider (min at the bottom).

## 10. Web-port notes

- 289×283, one view; the black fill sits behind the bitmap under the hole, the visualization between them.
- Draw the transport with `showBackground=false` semantics, or its black sheet corners cover the clamp.
- Treat the magenta button corners as transparent (WMP keyed them through the view).
- The playlist pane is the music library.

## Port notes

Hand-ported to `components/skins/claw/` (2026-12-01): `index.tsx` (window) and `main-view.tsx` (the view and claw.js, function for function). WMP element helpers (`MappedGroup`, `WmpSlider`, `WmpText`) come from `components/skins/windows-classic/extras.tsx`, `writeGains` from `components/skins/age-of-kings/extras.tsx`.

Album window: `album-view.tsx`, built from background.bmp (the crossbar with its status pill on top, carrying the album title in LCD text, a row of each jaw stretched down the sides, a column of the bar as the bottom rail, the screen's black inside) with the yellow-X close button on the right jaw; 300x280, resizable, right of the clamp (under it on phones), opened by clicking the "Artist -- Title" text under the screen.

**Ported**
- The clamp with its window shape, the black fill behind the screen hole, the visualization behind the bitmap (click = previous preset), the ✲ / audio settings / playlist pane buttons (`SetPane` toggles), minimize, close, return to full mode.
- Status pill and "Artist -- Title" strip in bold cyan, both crawling 1 px per 85 ms only when they overflow; the elapsed time beside the strip.
- The pearl transport, painting only its mapped pearls; disabled pearls go blank.
- Audio settings: the golden-claw volume, bass / treble (tilting all ten bands), balance, "Volume" label and the clickable "reset" word. Playlist pane (music library) in cyan on black.

**Easter eggs / hidden behaviours implemented**
1. The golden claw: open Audio settings and click or drag anywhere on the claw tip; gold rises from the bottom with the volume (and un-mutes). The invisible 87×1 thumb is kept.
2. Blank pearls for unavailable transport buttons (pause and stop while stopped, play while playing).
3. "reset" is plain text that resets the bands (not the balance), with no hand cursor; it is keyboard-focusable in the port.
4. The ✲ button's fixed "Next visualization" tooltip, even when it only returns from another pane.
5. No seek bar (it was commented out in the original), as in WMP.

**Deviations**
- No video pane (so the "video after load stays hidden" quirk can't occur).
- The playlist's colours are the skin's cyan (WMP drew its default colours here); the kit's header and footer rows show, columns Title and Length.
- Button corners are transparent (WMP keyed their magenta through the view's colour key).

**Verified in the browser**: panes, the golden claw at the current volume, blank pearls while stopped, the metadata marquee, the playlist pane. **Not verified**: dragging the claw (the same slider code is verified in the other ports).

### Kit migration

Phase 2 (2026-12-01): the Windows Classic helpers now come from the kit: `ButtonGroup` (for `MappedGroup`, same region-only painting), `WmpText` (`components/wmp/skin-text`), `writeGains` (`components/wmp/equalizer`), and `WmpSlider` with the Windows Classic preset `snap="start" thumbSize="base" tiled="caps" foregroundWhenDisabled={false}` (`SLIDER` in `main-view.tsx`).
- The golden claw is a vertical, capped (`tiled="caps"`) foreground revealed in place (`slide={false}`); the kit anchors that at the top, as before (only non-tiled vertical foregrounds moved to bottom anchoring, and the claw's foreground is as tall as the slider anyway).
- Verified in the browser: the claw at 70 / 65 % (reveal edge 37 / 43 px, thumb 36 / 42 px, as the old rounding gave), arrow keys, bass drag, the pearls painted only in their mapped regions, no console errors.
