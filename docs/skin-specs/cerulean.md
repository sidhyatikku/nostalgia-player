# Cerulean (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/cerulean/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `skins/cerulean/cerulean.wms` (315 lines), `cerulean.js` (208 lines), 36 BMPs + 1 animated GIF (19–23 Jun 2000). Line numbers from `text/cerulean/`.
My previews: `previews/cer_closed.png` (idle face; red = clipped), `previews/cer_open.png` (screen raised — note: that composite wrongly draws the forehead over the screen; in reality the screen is above the forehead, see §4), `previews/cer_eyeanim.png` (monocle default + 11 hover frames), sheets `cer_seek.png`, `cer_small.png`, `cer_trans.png`, `cer_screens.png`.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | **none** (`<theme>` has no `id` attribute — use the file name "cerulean") |
| author | `Microsoft Corporation` |
| copyright | `©2000 Microsoft Corporation. All rights reserved.` |
| scriptFile | `cerulean.js;res://wmploc.dll/RT_TEXT/#132` |
| view events | `onLoad="OnLoad();"` (no onClose) |
| player events | `OpenState_onchange="OnOpenStateChange();"`, `PlayState_onchange="OnPlayStateChange();"` |

**One view**, `width=237 height=412`, `backgroundColor="none"`, `titleBar="false"`. Never resized.

Element tree (abs = view coords):

| id | parent | pos | size | zIndex | notes |
|---|---|---|---|---|---|
| `eq` | view | – | – | – | equalizerSettings `enabled="true"` |
| `vid` | view | 34,20 | 172×120 | 0 | video pane, bg #9AACDB, hidden |
| `pl` | view | 34,20 | 172×120 | 0 | itemsPlaylist pane, bg #9AACDB, fg black, dropDownVisible, hidden |
| `sAud` | view | 26,26 | 176×99 explicit | 3 | audio settings pane, hidden |
| (forehead) | view | 24,106 | 191×64 forehead.bmp | 1 | clippingColor #FF0000 |
| (seek pill) | view | 40,140 | 159×32 explicit, bg none | 4 | seekSlider + status/metadata/time texts |
| `vScrSmall` | view | 42,145 (→ 42,0 when raised) | 155×164 screen_small.bmp | 2 | clippingColor #FF00FF; `onEndMove="SmallScrEndMove();"` |
| `vScrLeft` | view | **duplicate attrs**: `left="42" top="145"` then `left="11" top="0"` | 78×164 screen_left.bmp | 2 | hidden; `onEndMove="ScreenEndMove();"` |
| `vScrMiddle` | view | `89,145` then `89,0` | 61×164 | 2 | hidden |
| `vScrRight` | view | `119,145` then `150,0` | 78×164 | 2 | hidden; contains close button |
| (face) | view | 0,170 | 237×242 face.bmp | 3 | backgroundColor #9AACDB, clippingColor #FF0000, transparencyColor #FF00FF (round monocle socket at face-local 133–205 × 35–107) |
| (min/close) | view | 184,167 | 24×12 explicit | **40** | always on top |
| `xPlayPause`,`xPrevNext`,`xStop`,`xVisSep` | view | – | – | – | hidden string table |

**Duplicate attributes** (wms l.170-189) — the effective (working) values are the **last** ones: Left (11,0), Middle (89,0), Right (150,0). With first-wins the close sequence can never restore the small screen (`ScreenEndMove` tests `vScrLeft.top==scrUp(0)`), so WMP must have applied attributes in order (last wins). A strict XML parser (browser `DOMParser`) **rejects** the file ("attribute redefined") — use a lenient parser or pre-patch.

## 2. Look

A **cool periwinkle-blue (#9AACDB) bald female face** — airbrushed 3D render, elfin pointed ears, dark glossy lips, one natural blue eye with long lashes on the left, and on the right a **cyborg monocle**: a brass porthole ring with rivets around a teal mechanical iris. The skull top is a dome (forehead.bmp) with a recessed pill-shaped **LCD seek window** across the brow. Controls are small navy pictograms embossed on the face: EQ bars + playlist page on the left temple, a 5-button transport strip (prev, play, pause, stop, next) on the right temple, an asterisk (next visualization) beside the monocle, "– ×" at the top right of the face, and a "two windows" restore button on the chin. Hover = gold/yellow fill; pressed = white glow.

The **pop-up screen** is a soft rounded periwinkle monitor panel (#9AACDB interior with darker bevel and small "feet") that rises out of the head behind the seek pill and widens.

Assets:
| asset | size | use |
|---|---|---|
| face.bmp | 237×242 | face; red = clipped; magenta = monocle socket |
| forehead.bmp | 191×64 | skull dome; red = clipped; a black band at its bottom is hidden behind the seek pill |
| seek.bmp / seek_fill.bmp | 159×32 | LCD pill (light rim) / same with dark navy rim (progress fill) |
| seek_thumb.bmp | 10×32 | yellow triangle pointer at top + yellow tick at bottom (needle) |
| screen_small.bmp | 155×164 | closed-width screen |
| screen_left / _middle / _right.bmp | 78 / 61 / 78 ×164 | split screen pieces for widening |
| close_01df / 02rv / 03dwn | 11×11 | × on the screen |
| eq_pl_01df / 02rv / 03dwn / map | 39×21 | EQ + playlist icons |
| transport_01df / 02rv / 03dwn / 04dis / map | 97×22 | transport strip; **04dis is blank face texture** (disabled buttons disappear) |
| vis_01df / 02rv / 03dwn / 04dis | 23×23 | asterisk |
| toggle_01df / 02rv / 03dwn | 29×29 | return to full mode |
| min_close_01df / 02rv / 03dwn / map | 24×12 | – × |
| eq_slider.bmp | 118×19 | thin navy line with end ticks |
| eq_thumb_01 / 02 | 16×19 | blue sphere / **gold** sphere (pressed) — no hover image |
| vis_area_default.bmp | 81×82 (8-bit **RLE8** BMP — macOS sips can't read it; needs an RLE-capable decoder) | static monocle (brass ring, teal iris, black pupil) |
| vis_area_animated.gif | 81×82, **11 frames × 60 ms, loops forever**, GIF-transparent corners | monocle hover: iris/pupil ripple and warp like liquid then settle |

No unused assets.

## 3. States & modes

Panes (js l.5-10): `noPane=0, audPane=1, plPane=2, vidPane=3`; `currentPane` initial `audPane`; `openingPane`.

`SetPane(p)` (l.168-195) shows exactly one of `sAud` / `pl` / `vid` (or none) — instant.

### The pop-up screen (two-stage slide)
Constants (l.55-63): `scrUp=0, scrDn=146, scrLOpened=11, scrLClosed=42, scrROpened=150, scrRClosed=119, speedVer=300, speedHor=150`.

**Open** `OpenScreen(pane)` (l.66-78): if already open → `SetPane(pane)` instantly. Else `screenOpen=true; openingPane=pane; VerScreenToggle()`:
1. `vScrSmall.moveto(42, 0, 300)` — screen **rises** out from behind the seek pill/face (300 ms).
2. `SmallScrEndMove()` (l.93-103): show Left/Middle/Right, hide Small, `HorScreenToggle()` → `vScrLeft.moveto(11,0,150)`, `vScrRight.moveto(150,0,150)` — screen **widens** from 155 to 217 px (150 ms). (On the very first open the pieces already sit at their opened positions because of the duplicate attributes, so the widening is invisible the first time.)
3. `ScreenEndMove()` (l.105-119, vScrLeft only) → `SetPane(openingPane)` — content appears.

**Close** `CloseScreen()` (l.80-85): `screenOpen=false; SetPane(noPane)` (content vanishes at once) → `HorScreenToggle()` narrows (Left → 42, Right → 119, 150 ms) → `ScreenEndMove`: `vScrLeft.top==0` → hide L/M/R, show Small → `vScrSmall.moveto(42, 146, 300)` sinks back (ends 1 px lower than its initial 145 — harmless).
Triggers: × on the screen (`CloseScreen()`), re-clicking the active Audio/Playlist button (when no video), `EndVideo()` while the video pane is up.

### Buttons
* Audio (eq_pl #FF0000, l.228-232): `if(currentPane==audPane) vidIsRunning?SetPane(vidPane):CloseScreen(); else OpenScreen(audPane);`
* Playlist (#00FF00, l.233-237): same with `plPane`.

### Video
* `StartVideo()` (l.129-140): `openingPane=vidPane; visEffects.visible = bVis.enabled = false; bVis.upToolTip=""; bEye.enabled=true; if(currentPane!=audPane) OpenScreen(vidPane);`
* `EndVideo()` (l.142-153): `vidIsRunning = bEye.enabled = false; visEffects.visible = bVis.enabled = true; bVis.upToolTip = xVisSep.toolTip ("Change visualization"); if(currentPane==vidPane) CloseScreen();`
* `bEye` (the monocle) click → `OpenScreen(vidPane)` — reopens the video screen after you closed it.

### Status vs metadata (l.24-39)
OpenState == MediaOpen → hide `status`, show `metadata` + `UpdateMetadata()`; otherwise show `status` (player.status), hide `metadata`.

## 4. Intro/outro & animations

* No intro/outro by default. If a video is already playing at load, `OnLoad → StartVideo → OpenScreen(vidPane)` plays the open sequence immediately.
* **Screen rise** 300 ms vertical + **widen** 150 ms horizontal (and reverse for close) — linear `moveTo`.
* Z-order during the animation: screens (z2) are **above** the forehead (z1) but **below** the seek pill (z4) and face (z3), so the panel emerges from behind the brow LCD and slides up over the skull dome, its feet/white base hidden behind the pill. The pane contents: `sAud` (z3) is above the screens; `pl` and `vid` are z0 but WMP rendered them as child windows (always on top) — that's why the script only shows them after the screen has finished opening and hides them before closing. **In the port, put `pl`/`vid` above the screen layer**, or they'll be hidden behind the screen pieces.
* **Monocle animation**: `bEye` hoverImage = `vis_area_animated.gif` (11 frames, 60 ms, infinite loop) — only when enabled (video running) and only visible when the visualization is hidden (it sits at z -2 under the effects at z -1, both beneath the face bitmap, seen through the round socket).
* Metadata marquee: only if text overflows (`scrollingDelay=50`, `scrollingAmount=1` → 20 px/s).

## 5. Sounds
None.

## 6. Controls map (abs coords)

| control | element (wms line) | abs | hit area | action | images | tooltip |
|---|---|---|---|---|---|---|
| Minimize | buttonelement **#FF0000** (l.283) | 184,170 | map x 0–12, y 3–11 | `view.minimize()` | min_close_01df / 02rv / 03dwn, map min_close_map, transp #FF00FF | "Minimize" |
| Close | buttonelement **#00FF00** (l.288) | 197,167 | x 13–23 | `view.close()` | | "Close" |
| Audio controls | buttonelement **#FF0000** (l.228), group at face 45,6 | 45,176 | x 0–18 (19×21) | see §3 | eq_pl_01df / 02rv / 03dwn, map eq_pl_map, transp #FF00FF | "Audio controls" |
| Playlist | buttonelement **#00FF00** (l.233) | 65,176 | x 20–38 | see §3 | | "Playlist" |
| Previous | prevelement `bgPrev` **#FF0000** (group l.239 at face 115,9, zIndex 3) | 115,179 | x 0–19 | previous | transport_01df / 02rv / 03dwn / **04dis (blank)**, map transport_map, transp #FF00FF | "Previous" when enabled, "" when disabled |
| Play | playelement `bgPlay` **#00FF00** | 135,179 | x 20–39 | play | | "Play" / "" |
| Pause | pauseelement `bgPause` **#0000FF** | 155,179 | x 40–58 | pause | | "Pause" / "" |
| Stop | stopelement `bgStop` **#FFFF00** | 174,179 | x 59–77 | stop | | "Stop" / "" |
| Next | nextelement `bgNext` **#FF00FF** | 193,179 | x 78–96 | next | | "Next" / "" |
| Next visualization | button `bVis` l.258 | 107,203 | 23×23 | `visEffects.next()`; disabled during video | vis_01df / 02rv / 03dwn / 04dis | "Next visualization" → "Change visualization" after first EndVideo; "" during video |
| Monocle vis | effects `visEffects` l.204 | 118,204 | 103×75 (seen through 73-px round socket) | `onClick="previous();"` → previous preset | – | |
| Monocle eye | button `bEye` l.213, zIndex -2, `enabled="false"` | 129,201 | 81×82 | `OpenScreen(vidPane)` (only while video) | vis_area_default.bmp / hover **vis_area_animated.gif**, transp #FF00FF | none |
| Return to full | `<returnButton>` l.267 | 106,370 | 29×29 | `view.returnToMediaCenter()` | toggle_01df / 02rv / 03dwn | built-in |
| Seek | `<seekSlider>` l.137 in pill subview | 40,140 | 159×32 | built-in seek | bg seek.bmp, fg seek_fill.bmp (`useForegroundProgress="false"` → dark rim fills up to the playback position), thumb seek_thumb.bmp, transp #FF00FF, borderSize 8, slide=false | built-in |
| Status | `<statusText id="status">` l.145, zIndex 2 | 47,150 | w108, 7pt, **passThrough** | player.status | | |
| Metadata | text `metadata` l.150, hidden | 47,150 | w108, 7pt, passThrough | `"Artist -- Title"` | | |
| Time | `<currentPositionText>` l.156 | 155,150 (`top="jscript:metadata.top;"`) | w37, 7pt, passThrough | elapsed MM:SS | | |
| Screen close | button l.190 in vScrRight | 197,3 (open) | 11×11 | `CloseScreen()` | close_01df / 02rv / 03dwn | none |
| Bass | slider `bass` l.39 in sAud | 76,26 | 118×19 | `AdjustAudio()`, value `wmpprop:eq.gainLevel1`, −14..14, borderSize 10 | eq_slider, thumb eq_thumb_01, down eq_thumb_02 (gold) | "Bass" |
| Treble | slider `treble` l.59 | 76,47 (`jscript:bass.top+21;`) | | `AdjustAudio()`, value `eq.gainLevel10` | | "Treble" |
| Balance | `<balanceSlider>` l.81 | 76,68 | | built-in balance −100..100 | | built-in |
| Volume | `<volumeSlider>` l.99 | 76,89 | | built-in volume 0..100 | | built-in |
| Labels | texts l.51/73/91/109 | x 26 (left default 0), `width="jscript:bass.left-2;"`=48, right-justified, tops 27/48/69/90 | | "Bass","Treble","Balance","Volume", #050001, 8pt | | |
| reset | text l.117 | 109,112 (`volume.left+33`, `volume.top+23`) | | `eq.reset()`, underline, `cursor="hand"`, #050001 8pt | | |
| Playlist | itemsPlaylist `pl` l.29 | 34,20 | 172×120 | list, drop-down visible, bg #9AACDB, fg black | | |
| Video | video `vid` l.22 | 34,20 | 172×120 | bg #9AACDB | | |

`passThrough="true"` on the three texts: they don't take mouse input, so clicks/drags fall through to the seek slider underneath.

## 7. Media features

* **Visualization in the monocle**: effects 103×75 behind the face, visible through a 73-px circular socket. **Two-way bound** to `mediacenter.effectType/effectPreset` (`currentEffectType="wmpprop:mediacenter.effectType"` + `currentEffectType_onchange="mediacenter.effectType=currentEffectType;"`, same for preset) → choices persist immediately and globally (other skins read them on load).
* **Seek pill**: dark rim grows with playback position; yellow needle thumb; status text or scrolling `"Artist -- Title"` (via `xVisSep.value` " -- ", separator only when both present; scrolling iff `textWidth > width`); elapsed `currentPositionString` at the right end.
* **Playlist** (`itemsPlaylist`, drop-down, columns 0 Stretches / 1 AutoSizeData) and **video** inside the pop-up screen.
* **Audio settings**: Bass/Treble tilt EQ (`gainLevel1 = bass`, `gainLevelN = ((10-N)*bass+(N-1)*treble)/9`, `gainLevel10 = treble`, js l.197-209), balance, volume, reset.
* **Transport tooltips** follow enabled state (`OnPlayStateChange` l.41-53, strings from `xPlayPause`/`xPrevNext`/`xStop`).

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, click sequences, timers, random behaviour or preferences. Hidden/notable:

1. **The living cyborg eye** — while a video is playing, the visualization disappears from the monocle and the brass mechanical eye shows; **hovering it plays an 11-frame liquid-iris ripple animation** (vis_area_animated.gif), and **clicking it re-opens the video screen** (`bEye`, wms l.213-220; enabled only in `StartVideo`, js l.135). No tooltip, no other hint. Trigger: play a video, close the screen with ×, hover/click the eye.
2. **Screen rising out of the skull** with a two-stage rise-then-widen animation (§3/§4).
3. **Vanishing transport buttons** — `transport_04dis.bmp` is plain face texture, so every disabled transport button simply disappears from the temple (e.g. when stopped, Pause and Stop vanish; with a single-item playlist, Prev/Next vanish).
4. **Tooltips only for enabled buttons**; vis button tooltip silently changes from "Next visualization" to "Change visualization" after load (EndVideo) and to "" during video.
5. **Duplicate-attribute trick/bug** on the three screen pieces — first open has no widening animation; strict XML parsers fail.
6. **Small screen drifts** from top 145 to 146 after the first close (scrDn = 146).
7. **Monocle click = previous preset**, asterisk = next preset.
8. **String-table text elements** (l.296-314) incl. the " -- " separator stored in a `value` attribute (preserve spaces).
9. No `theme id` — the only one of these five skins without it.
10. `vScrSmall`/`screen_small.bmp` has a decorative × painted on it (not clickable) — only the split right piece has a real close button.

## 9. Runtime requirements

* `player.openState`, `player.status`, `player.currentMedia.ImageSourceWidth`, `currentmedia.name`, `currentmedia.getiteminfo("author")`, controls availability, `controls.currentPositionString`, `currentPosition`, duration.
* `mediacenter.effectType/effectPreset` (two-way binding with `_onchange` property-change events).
* `view.minimize()`, `view.close()`, `view.returnToMediaCenter()`.
* `eq.gainLevel1..10`, `eq.reset()`.
* Elements: `visible`, `enabled` (buttons and **buttongroup elements**, readable: `bgPlay.enabled` reflects auto availability), `upToolTip` (set on group elements), `left`, `top`, `moveto`, text `value`, `scrolling`, `textWidth`, `width`, `toolTip`/`value` of hidden texts.
* Handler scope: `onClick="previous();"` and `currentEffectType_onchange="mediacenter.effectType=currentEffectType;"` resolve against the element (with-element scope).
* `jscript:` attributes on `left/top/width` (`jscript:bass.left-2;`, `jscript:metadata.top;`) — evaluated in document order; `metadata` is declared before the time text that references it.
* Subview `onEndMove`; `moveTo` must keep the other coordinate (they pass `vScrLeft.top` explicitly).
* Paint order: container backgroundColor → negative-zIndex children → background bitmap (colour-keyed) → non-negative children; clippingColor = shape mask (also not hit-testable). Face: #9AACDB fill → bEye (-2) → effects (-1) → face.bmp with magenta socket → buttons.
* Lenient XML parsing (duplicate attributes, last wins); Latin-1.
* Animated GIF hover images (browser `<img>` handles it; restart from frame 0 on each hover for authenticity).
* RLE8 BMP decoding (vis_area_default.bmp) — convert assets to PNG at build time.
* Constants: `osMediaOpen` (from `res://wmploc.dll/RT_TEXT/#132` presumably; no #132 functions are called).

**Built-in elements used and required behaviour**
| element | behaviour |
|---|---|
| `<seekSlider>` | min 0 / max duration / value = live position; seeks on release; `foregroundImage` clipped from the start to the thumb (here `useForegroundProgress="false"` explicitly); disabled when seeking unavailable |
| `<balanceSlider>` | −100..100 two-way bound to `player.settings.balance` |
| `<volumeSlider>` | 0..100 two-way bound to `player.settings.volume` |
| `<statusText>` | text bound to `player.status` |
| `<currentPositionText>` | text bound to `player.controls.currentPositionString` |
| `<returnButton>` | `view.returnToMediaCenter()` |
| `<itemsPlaylist>` | playlist list of current items (Name + Duration presumably), optional drop-down playlist chooser, `setColumnResizeMode` |
| `<playelement>`/`<pauseelement>`/`<stopelement>`/`<prevelement>`/`<nextelement>` | buttongroup members bound to `player.controls.*`, `enabled` auto from availability (play typically unavailable while playing, pause only while playing, stop while playing/paused, prev/next per playlist position), disabled region from `disabledImage` |

## 10. Web port notes

* **Use a lenient XML parser** (or patch the three duplicated attributes to the last values) — `DOMParser` throws on this file.
* **Layering**: `pl`/`vid` must render above the screen pieces (WMP child-window behaviour), otherwise the playlist and video are hidden behind the screen panel (z2 > z0).
* YouTube: if every track reports video, the screen pops open on every track and the monocle shows the static eye instead of the visualization. Default to audio-only (`ImageSourceWidth=0`) and expose a video toggle; the YouTube iframe goes at (34,20) 172×120 in the raised screen.
* Balance/EQ cosmetic for YouTube audio.
* Fake visualizer must render into a 103×75 canvas masked by the circular socket.
* Shared `mediacenter` store across skins (cerulean writes it live).
* **Library browsing (Artist → Album → Song)**: the Playlist pane in the pop-up screen (172×120 periwinkle, drop-down visible) — use the drop-down as an Artist/Album breadcrumb and the list for songs. The rise/widen animation makes it feel like a "library monitor"; the screen could even be made taller for the library since nothing else occupies the space above the head.

## Port notes

Hand-ported to `components/skins/cerulean/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view and cerulean.js, function for function), `extras.tsx` (local kit gaps).

Album window: `album-view.tsx`, the skull screen's frame (screen_left's rounded corner and rim, a row of its side and a column of screen_middle's top, stretched and mirrored for the right side and the bottom, which the brow always hid) around the periwinkle face, with screen_right's close button; 300x290, resizable, right of the face (under it on phones), opened by clicking the "Artist -- Title" text on the seek pill, which is no longer passThrough, so its line no longer seeks (the rest of the pill does).

**Ported**
- The pop-up screen, as the script's chain of `onEndMove` handlers: `OpenScreen` → the small screen rises 145 → 0 (300 ms) → `SmallScrEndMove` swaps in the three pieces and widens them (left 42 → 11, right 119 → 150, 150 ms) → `ScreenEndMove` shows the pane. `CloseScreen` reverses it: the pane goes at once, the pieces narrow, the small screen comes back and sinks to 146 (one pixel lower than it started). Screens sit above the skull dome and below the seek pill and face, so they come out from behind the brow.
- Duplicate attributes: the three pieces start at their last (opened) positions, so the first open has no visible widening, only the 150 ms zero-distance move before the pane appears, as in WMP.
- Panes: audio (Bass / Treble tilt EQ, built-in balance and volume with gold pressed thumbs, underlined reset) and playlist. The playlist renders above the screen pieces (WMP drew it as a child window). Audio / Playlist buttons open the screen on their pane, switch panes instantly while it's up, or close it when their pane is showing.
- Monocle: the visualization (103×75) behind the face, seen through the round socket; click = previous preset, the asterisk = next preset (tooltip "Change visualization", set by `EndVideo()` at load). The preset is the app-wide one, as the original's two-way mediacenter binding made it.
- Seek pill: dark rim filled up to the yellow needle, "Artist -- Title" (marquee only when it overflows, 1 px / 50 ms) or the status, elapsed time on the right; the texts are passThrough so drags reach the slider.
- Mapped transport whose disabled buttons vanish (transport_04dis is plain face texture) and lose their tooltips; "- x" on top of everything; return to full mode on the chin.

**Easter eggs / hidden behaviours implemented**
1. The screen rising out of the skull and widening, with the first-open quirk from the duplicate attributes.
2. Vanishing transport buttons (e.g. pause and stop disappear while stopped).
3. Monocle click = previous visualization, asterisk = next.
4. The small screen drifting to top 146 after the first close.

**Deviations**
- No video pane. The "living cyborg eye" (the brass mechanical eye that shows instead of the visualization while a video plays, ripples through vis_area_animated.gif on hover and reopens the video screen on click) depends on video, so it can't be reached: bEye is in place under the visualization but stays covered and disabled.
- Moves end on timers, and a piece made visible is committed before it moves (otherwise the browser would skip the slide); WMP did both natively.
- The playlist shows the kit's header and footer rows; columns are Title and Length.
- `preview.png` is composed from the skin's parts with the screen raised and the brass eye in the socket (the eye only showed during video in WMP). Re-running the importer wipes `public/skins/cerulean/`.

**Not verified**: slide smoothness in a visible tab (the test pane was hidden; the sequence and end positions were checked through the DOM).

### Kit migration

Phase 2 (2026-12-01): `extras.tsx` is gone.
- `useMover` / `showNow` → kit `components/wmp/motion` (end events on timers, zero-distance moves included). The old mover cleared its timer on unmount; the kit's ignores it once unmounted (same in production).
- `FillSlider` → kit `WmpSlider` with `thumbSize="base" tiled={false} slide={false}` (the `SLIDER` preset in `main-view.tsx`); `step`, pressed thumbs and the seek pill's revealed rim unchanged.
- `writeGains` → kit `writeGains` (`components/wmp/equalizer`).
- Verified in the browser: the open sequence (pane after ~450 ms: rise, then the zero-distance widen), the close sequence (pieces narrow and hide, the small screen sinks to 146), treble drag (all ten bands tilted, the normal thumb back after release), the seek rim at 0, no console errors.
