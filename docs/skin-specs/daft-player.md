# DaftPlayer (WMP skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`) are to the UTF-8 source the import pipeline writes to `skins-src/daft-player/source/daftskin.wms` (172 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Archive: `daftskin.wms` and nine BMPs, all dated 8–15 July 2003. The referenced script file, `simple.js`, is **not** in the archive.

---

## 1. Identity

| Field | Value |
|---|---|
| theme | `<theme>` with **no attributes at all** (wms:1-2): no id, title, author or copyright |
| name | `DaftPlayer`, from `<view title="DaftPlayer">` (wms:3), the only name the skin gives itself |
| credit | none anywhere in the archive (no comments, no author attribute, nothing painted in the art); a web search found nothing either. Treat it as an uncredited 2003 fan skin |
| view | background.bmp (346×346), `transparencyColor="#FF00FF"`, `titleBar="false" resizable="false"`, `scriptFile="simple.js;res://wmploc.dll/RT_TEXT/#132;"`, `onLoad="OnOpenStateChange();"` |
| player | `OpenState_onchange="OnOpenStateChange();"` |

`simple.js` and `OnOpenStateChange()` are the names used by Microsoft's "simple" sample skin in the WMP SDK, so the skin was most likely started from that template.

## 2. Look

A glossy black **Daft Punk helmet** seen from the front (Discovery era): a tall black visor between two "ear" panels striped like a rainbow (violet, blue, cyan, green, yellow, red, peach), the graffiti "daft punk" logo on the chin, and five coloured dots along the bottom edge (purple, red, blue, green, yellow). The visor is an **LED matrix**: mask.bmp lays a 19×16 grid of 3-pixel cells over a Bars visualization configured in orange (#FF5901) with yellow peaks (#F0D70D), so the music shows as an orange LED bar display. Under the matrix, a black window holds a thin seek groove with an orange thumb, a 13-step orange LED volume meter, the elapsed time and the track name, all in orange Verdana.

Hover lights each dot with a darker symbol (✕, ⏮, ▶, ⏭, ▾). Assets: background.bmp / hover.bmp / map.bmp (346×346), mask.bmp (88×221, key #FF2828), dial.bmp (13 frames × 77×7) + dialmap.bmp, seek_slider.bmp (77×7), seek_thumb.bmp (12×7), pause.bmp (15×15).

## 3. States and modes

Only play/pause: the `<PAUSEBUTTON>` (wms:41-52, zIndex 5, at 165,313) has `visible="wmpenabled:player.controls.pause"`, so a blue pause dot replaces the blue play dot while something plays.

## 4. Intro / outro, animations, sounds

None besides the visualization and the name marquee.

## 5. Controls map

| control | element (wms line) | position / hit area | action | tooltip |
|---|---|---|---|---|
| Close | buttonelement `bClose` #FF22FF (l.25) | purple dot, 118–126 × 305–313 | `view.close()` | "Close" |
| Previous | `<PREVELEMENT>` #FF00FF (l.38) | red dot, 142–154 × 311–323 | previous | "Previous" (built-in) |
| Play | `<PLAYELEMENT>` #00FF00 (l.30) | blue dot, 166–178 × 314–326 | play; disabled while playing | "Play" |
| Pause | `<PAUSEBUTTON>` (l.41) | 165,313, 15×15, shaped by `clippingImage="pause.bmp"` | pause; visible while pausable | "Pause" |
| Next | `<NEXTELEMENT>` #00FFFF (l.36) | green dot, 190–202 × 313–325 | next | "Next" |
| Minimize | buttonelement `bMin` #0000FF (l.20) | yellow dot, 218–226 × 308–316 | `view.minimize()` | "Minimize" |
| Stop | `<STOPELEMENT>` #FF0000 (l.32) | **no pixels in map.bmp** | – | – |
| (Pause element) | `<PAUSEELEMENT>` #FFFF00 (l.34) | **no pixels in map.bmp** | – | – |
| Seek | `<Slider id="Normalseek">` l.112, zIndex 5 | 135,179, 77×7, borderSize 2 | seek on drag end; `value_onchange="DrawTimeNormalView(value);"` | "Seek" |
| Volume | `<CUSTOMSLIDER>` l.92 | 135,192, dial.bmp / dialmap.bmp | volume (no un-mute) | "Volume" |
| Elapsed | `<text>` l.136 | 155,210, w100, Verdana 7 pt, #FF5901 | `currentPositionString` | |
| Name | `<text>` l.158 | 145,222, w60, Verdana 8 pt, #FF5901, scrolling | `currentMedia.name` | |
| Visualization | `<effects>` in subview `bars` (l.55-77, zIndex 3) | 128,25, 90×150 | Bars: levelColor #FF5901, peakColor #F0D70D, levelWidth 3, displayMode 0, transparent, fadeMode 2, fadeRate 40 | |
| LED mask | subview `bars` (l.79-88, zIndex 4) | 130,24, mask.bmp keyed #FF2828 | cells over the bars; a large hole (136–211 × 179–239) over the seek / volume / texts | |

The button group has only `mappingImage` and `hoverImage` (no `image`/`downImage`): the dots are background art, and pressing shows nothing.

## 6. Media features

Previous, play/pause, next, seek, volume (13-step LED meter), elapsed time, scrolling track name, the LED visualization. No stop, playlist, open, mute or equalizer.

## 7. Easter eggs and hidden behaviours

1. **The visor is an LED display**: the orange bars are only seen through the 19×16 grid of holes in mask.bmp, like the helmet's LED panel in Daft Punk's videos. The colours come from an undocumented `<bars>` child of `<effects>` (wms:67-74) that sets the Bars visualization's properties.
2. **There is no Stop.** The STOPELEMENT and PAUSEELEMENT mapping colours (#FF0000, #FFFF00) don't occur in map.bmp, so they have no hit area; once playing, only Pause (the blue dot) or the end of the album stops the music.
3. **The missing script**: `simple.js` isn't shipped, so `OnOpenStateChange()` (on load and at every media change) and `DrawTimeNormalView(value)` (on every seek position update) throw; WMP swallowed the errors and the skin works without them.
4. **A crawl, not a scroll**: the name's `scrollingDelay="20"` is below WMP's 30 ms minimum, so it falls back to the default 85 ms with 1-px steps (about 12 px/s).
5. **Two subviews both called "bars"** (l.55 and l.79); the first one has `backgroundImage=""` and `clippingColor=""`. The effects box starts 2 px left of the mask (x 128 vs 130), so whatever WMP drew in those two columns showed unmasked.
6. **The volume meter sits under the mask** (no zIndex vs. the mask's 4) and only shows through its big hole; the seek slider has zIndex 5 and sits above it.
7. **hover.bmp is an older background**: it lacks the rounded screen box under the visor that background.bmp has (it only matters inside the five mapped dots).
8. **Previous uses #FF00FF**, the view's transparency colour, as its mapping colour (harmless in a map).
9. **The empty `<theme>`**: WMP showed the skin by its file name.

## 8. Runtime requirements

Predefined buttonelements and PAUSEBUTTON with `wmpenabled` visibility, `clippingImage` on a button, windowless effects with per-effect property children, subview transparency keys, customSlider position maps, TEXT scrolling with the delay minimum.

## 9. Web port notes

- One 346×346 helmet-shaped window; the bars drawn on a transparent canvas under the mask (shaped, so the holes pass clicks to the volume meter).
- No playlist or Open button: the skin plays the cued album (Next / Previous walk through it).
- Bars layout inside the effects box is unknown; align the bars with the mask's LED columns.

## Port notes

Hand-ported to `components/skins/daft-player/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view), `extras.tsx` (`LedBars`, local kit gap). `SteelSlider` comes from `ocean/extras.tsx`.

Album window: framed from the helmet (`album-view.tsx`; `background.bmp`'s two rainbow ear panels either side of a stretched strip of the visor, a box like the screen under the visor, and the purple ✕ / green ⏭ chin dots lit by `hover.bmp`, drawn with `Cut` / `CutButton` in `extras.tsx`), 340×300 right of the helmet (under it on phones), opened by clicking the crawling track name; ⏭ or the cover flips between info and art.

**Ported**
- The helmet-shaped window, the five mapped chin dots with their hover symbols, the pause dot replacing play while playing, seek (above the mask), the 13-step LED volume meter, elapsed time and the crawling track name (85 ms, 1 px), all in orange Verdana.
- The LED visor: an orange-bars canvas (yellow peaks, transparent background, gradual fall) under mask.bmp, with the bars lined up on the mask's LED columns.

**Easter eggs / hidden behaviours implemented** (how to trigger)
1. The LED-matrix visualization (play something).
2. No Stop: the Stop and Pause group elements have no hit area; only the blue pause dot stops the music.
3. The slow name crawl (a title longer than 60 px).

**Deviations**
- `meta.ts`: title "DaftPlayer" (the view title), author "Uncredited" (no credit anywhere in the archive), 2003 (file dates).
- The Bars visualization is a stand-in drawn to the skin's `<bars>` settings on a synthetic spectrum; WMP's exact bar layout and fade curve are unknown. Nothing is drawn in the 2-px strip left of the mask.
- The pause button's whole 15×15 box takes clicks (WMP clipped it to its round shape).
- `preview.png` is composed with a static orange bar pattern behind the mask (`public/previews/daft-player.png`).

**Verified in the browser**: play → LED bars, time, crawl and the pause dot; pause → play dot back. No console errors.

### Kit migration

(2026-12-01) No longer imports from `ocean/extras.tsx`: the seek slider is the kit `WmpSlider` with `snap="start" thumbSize="base" tiled={false} disabledPointer="bubble" tabStop={duration > 0}` (Ocean's `SteelSlider` mapping; the redundant `thumbDown` is dropped). The volume meter was already the kit `CustomSlider`; its strip still runs side by side. `LedBars` stays local (skin-specific; Plasma Steel imports it). Verified in the browser: seek drag and arrow keys while playing, the disabled seek slider before; no console errors.
