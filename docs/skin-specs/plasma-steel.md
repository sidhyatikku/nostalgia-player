# Plasma Steel (WMP 9+ skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/plasma-steel/source/` (`player.wms`, 430 lines; `scriptfile.js`, 50 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Archive: `player.wms`, `scriptfile.js` and 11 PNGs (bg, btnclose, btnmin, btnnext, btnpause, btnplay, btnprev, btnreturn, btnstop, sldseek, sldvol). **Fifteen images the .wms references are missing** (§8).

---

## 1. Identity

| Field | Value |
|---|---|
| theme | `title="plasma steel"`, `author="G.K. a Gamer"`, `copyright="© 2011 Gueensyst. All rights reserved. "` (wms:1-4); no id |
| views | `mainView` 400×500 (the player), `playlistView` 300×400, `visView` 300×400; all `titleBar="false"`, `scriptFile="scriptfile.js"` |
| main events | `onLoad="updateMetaData();"`; two `<player playStateChange="updateMetaData();">` elements (one in each of mainView's subviews), so the handler runs twice per change |

mainView holds two full-size subviews: `miniBack` (300×30, hidden, a mini mode) and `mainBack` (400×500, bg.png 350×467, key #FF00FF as both transparency and clipping colour). The playlist / vis views and the mini mode can't be reached (§8).

## 2. Look

A dark gun-metal **sci-fi shield/visor** (350×467): brushed steel plates with bevelled seams around a glowing **cyan "plasma" screen** with a frosty texture. On the screen: a volume line with − and + caps, a white box (elapsed time) and a pale box (white bar visualization) side by side, and a thin seek bar. Above the screen: a red pill lamp (Exit) between two cyan panes with ◀◀ / ▶▶, a small brass ▲▼ toggle at the top (Return to Full Mode / Minimize). Below: a round lavender-ringed ▶ button flanked by ❚❚ and ■ keys.

All the controls are painted into bg.png. The button images are brighter copies of the same spots, drawn over them almost invisibly (`alphaBlend` 0–15) and faded to full on hover: every button **glows up over 400 ms when the mouse arrives and fades out over 400 ms when it leaves**.

## 3. States and modes

- **Button glow**: each button's `onMouseOver` runs `alphablendto(255,400)` and `onMouseOut` `alphablendto(0,400)`. Initial alpha: Play 1, Minimize 15, Return 15, Exit 6, all others 0.
- **updateMetaData()** (js:1-39), on load and on every play-state change (twice):
  - builds `status [- author] - name / playlistName` into `txtMetaData` and `txtMiniMetaData` (both invisible, §8);
  - Playing (3): fade Pause and Stop (and their mini twins) to 0;
  - Paused (2): fade Play to 0;
  - Stopped (1): fade Pause and Play to 0;
  - a commented-out `btnLights.visible` line in each branch hints at a cut "lights" element.
- Predefined buttons follow availability (`wmpenabled`): Play is disabled while playing, Pause unless playing, Stop when stopped, Previous/Next without a playlist. **Disabled controls get no mouse events**, which is what makes §8.1 work.

## 4. Intro / outro and animations

No intro. The only animations are the 400 ms button fades and the visualization.

## 5. Sounds

None.

## 6. Controls map (mainBack, view coordinates)

| control | element (wms line) | position / size | action | tooltip |
|---|---|---|---|---|
| Return to Full Mode | `<returnbutton>` l.241 | 172,11, 8×9 (▲ of the brass toggle), alpha 15 | `view.returnToMediaCenter()` | "Return To Full Mode (Media Centre)" |
| Minimize | `<minimizebutton>` l.221 | 171,25, 10×9 (▼), alpha 15 | `view.minimize()` | "Minimize" |
| Exit | `<closebutton id="btnClose">` l.231 | 148,58, 61×82 (the red lamp), alpha 6 | `view.close()` | "Exit" |
| Previous Track | `<prevbutton>` l.201 | 56,65, 75×42 | previous | "Previous Track" |
| Next Track | `<nextbutton>` l.211 | 225,66, 73×39 | next | "Next Track" |
| Volume | `<volumeslider>` l.124 | 102,194, 148×20, thumb sldvol.png (23×6 white), borderSize 10, no track image | volume (built-in: un-mutes) | "Volume" |
| Elapsed | `<currentpositiontext id="txtPos">` l.140 | 80,226, 70×30, Tahoma 19 pt, white, centred | `currentPositionString` | |
| Visualization | `<effects id="eBars">` l.312 | 160,210, 110×55, windowless, `allowall="false"` | Bars via an undocumented `<bars>` child: white levels and peaks, levelWidth 4, horizontalSpacing 3, levelScale 0.7, displayMode 1, levelFallbackSpeed 10, peakHangTime 20, fadeMode 3, transparent | |
| Seek | `<seekslider>` l.132 | 83,275, 187×20, thumb sldseek.png (21×7 white), borderSize 10 | seek | "Seek" |
| Pause | `<pausebutton>` l.181 | 82,312, 28×46 | pause | "Pause" |
| Play | `<playbutton>` l.171 | 128,331, 95×89 (the round button), alpha 1 | play | "Play" |
| Stop | `<stopbutton>` l.191 | 241,313, 33×45 | stop | "Stop" |
| Quick-access menu | `<automenu id="mnuQA">` l.120 at 31,50 + `btnQA` l.251 | button at 172,**600** | `mnuQA.show('Play')` | "Media Menu" |
| Playlist | `btnPL` l.263 | **400,400** | `theme.openView('playlistView')` | "Playlist" |
| Visualisations | `btnVis` l.275 | **400,400** | `theme.openView('visView')` | "Visualisations" |
| Website | `btnWeb` l.287 | **500,500** | `launchURL('http://www.ciansoftware.com/')` | "Visit our website" |
| Mini mode | `btnSwitch` l.299 | **400,500** | `switchView()` | "Switch to mini mode" |
| Metadata | `<text id="txtMetaData">` l.156 | **600,110**, `fontSize="0"` | `updateMetaData()` | |

Bold positions are outside the 400×500 view (and the 350×467 art), so those controls never show.

## 7. Media features

Previous, play, pause, stop, next, volume, seek, elapsed time, a white bars visualization. No metadata on screen, no playlist, equalizer or mute.

## 8. Easter eggs and hidden behaviours

1. **The last transport button stays lit.** Clicking Play makes it unavailable while the mouse is still on it, so it never gets its `onMouseOut` and keeps glowing for as long as the music plays; `updateMetaData()` only fades it when playback pauses or stops. The same happens to Pause (lit while paused, faded when playback resumes or stops) and Stop (lit while stopped, faded when playback resumes). Together with the script's fades, the round ▶ ring, ❚❚ or ■ works as a "current state" light. The commented-out `btnLights` lines (js:25, 30, 37) show the author was after exactly this.
2. **Hover glows**: every button fades in over 400 ms and out over 400 ms; Minimize/Return start faintly visible (15/255) and the red lamp at 6/255.
3. **A whole cut feature set, parked off-canvas**: the Media Menu (automenu), Playlist and Visualisations views, the "Visit our website" link (ciansoftware.com, web: https://web.archive.org/web/2011/http://www.ciansoftware.com/) and the switch to mini mode all have buttons placed at 400–600 px, outside the window, and the scrolling metadata text sits at x 600 with `fontSize="0"`. None can be reached.
4. **A mini mode that was never shipped**: `miniBack` (300×30, hidden) has its own metadata marquee and six fading buttons, toggled by `switchView()` / `switchViewBack()` (js:41-50); only the off-canvas `btnSwitch` calls it.
5. **Missing art**: bgmini.png, btnswitchmini.png, btnnextmini.png, btnstopmini.png, btnplaymini.png, btnpausemini.png, btnprevmini.png, btnmedia.png, btnpl.png, btnvis.png, btnweb.png, btnswitch.png, bgpl.png, bgpl2.png, bgvis.png are referenced but not in the archive, so the mini mode, playlist and visualisation windows would have been blank even if reachable.
6. **The metadata string** (js:3-18): `status + (" - " + author) + " - " + name + " / " + currentPlaylist.Name`, e.g. "Playing - Daft Punk - One More Time / Discovery"; written to two texts nobody can see.
7. `fontStyle="Regular"` isn't a WMP style (ignored); `scrollingDelay`/`scrollingAmount` on the time text with `scrolling="false"`; `onLoad=""` on the two extra views.

## 9. Runtime requirements

WMP 9+: `alphaBlend` / `alphaBlendTo`, predefined buttons with availability, VOLUMESLIDER / SEEKSLIDER / CURRENTPOSITIONTEXT, AUTOMENU, WMPEFFECTS, windowless effects with a `<bars>` property child, `player` handlers nested in subviews.

## 10. Web port notes

- One window of the drawn size, 350×467 (the view is 400×500 but nothing visible lies beyond the art).
- Port the fades as 400 ms opacity transitions with the script's alpha state; ignore mouse-out while a button is disabled so §8.1 survives.
- Bars: white, on the cyan box, 4 px bars with 3 px gaps, 70 % height.

## Port notes

Hand-ported to `components/skins/plasma-steel/` (2026-12-01): `index.tsx` (window) and `main-view.tsx` (mainBack and scriptfile.js, with a local `FadeButton`). `SteelSlider` comes from `ocean/extras.tsx`, `LedBars` from `daft-player/extras.tsx`.

Album window: framed from `bg.png` (`album-view.tsx`; the plasma screen's bezel and cyan glow stretched round the details, the visor's yellow ▲▼ capsule on top with the fading `btnreturn` / `btnmin` glyphs: ▲ flips between info and art, ▼ closes; `Cut` from `daft-player/extras.tsx`, `FadeButton` now exported from `main-view.tsx`), 320×300 right of the visor (under it on phones), opened by clicking the screen's bars box, as the skin shows no track name.

**Ported**
- The 350×467 visor-shaped window; eight fading buttons (400 ms opacity transitions from their `alphaBlend` start values: Play 1, Minimize/Return 15, Exit 6, others 0) with availability on the predefined ones; thumb-only volume (un-mutes) and seek sliders over the painted tracks; the 19 pt white elapsed time; white bars (4 px, 3 px apart, 70 % tall) on the cyan box.
- `updateMetaData()`'s fades on every play-state change (the metadata strings themselves go to texts that are never visible, so they aren't rendered).

**Easter eggs / hidden behaviours implemented** (how to trigger)
1. The last transport button stays lit: click Play and move away, the ring keeps glowing while the music plays; Pause and Stop do the same in their states. Verified in the browser (Play stayed at full opacity after the pointer left; pausing faded Play and left Pause lit).
2. Hover glows on every button, with Minimize/Return/Exit faintly visible at rest.

**Deviations**
- Not built, because no user could reach them in WMP: the mini mode, Media Menu, Playlist and Visualisations views, website link and metadata texts (off-canvas buttons, missing art). So the skin has no library access, as in the original.
- Window 350×467 instead of the view's 400×500 (nothing visible beyond the art).
- The bars are a stand-in drawn to the `<bars>` settings on a synthetic spectrum.

### Kit migration

(2026-12-01) No longer imports from `ocean/extras.tsx`: volume and seek are the kit `WmpSlider` with `snap="start" thumbSize="base" tiled={false} disabledPointer="bubble"` (seek adds `tabStop={duration > 0}`; the redundant `thumbDown` is dropped). `LedBars` still comes from `daft-player/extras.tsx` (skin-specific, no kit version). `FadeButton` and its alpha record stay local: they are this skin's own buttons, not one of the consolidated helpers. Verified in the browser: volume drag, the disabled seek slider; no console errors.
