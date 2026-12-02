# Age Of Kings / "aoe" (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/age-of-kings/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `skins/aoe/aoe.wms` (216 lines), `aoe.js` (119 lines), 31 BMPs (23 Jun 2000; toggle_*.bmp and the wms 28 Jun 2000). Line numbers from `text/aoe/`.
My previews: `previews/aoe_full.png` (main, vis pane; magenta = screen hole), `previews/aoe_aud.png` (audio pane), sheets `aoe_btns.png`, `aoe_small.png`, `aoe_link.png`.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Age Of Kings` |
| author | `Microsoft Corporation` |
| copyright | `©2000 Microsoft Corporation. All rights reserved.` |
| subject | promotional skin for *Age of Empires II: The Age of Kings* (Ensemble Studios / Microsoft, 1999) |
| scriptFile | `aoe.js;res://wmploc.dll/RT_TEXT/#132` |
| view events | `onLoad="OnLoad();"` (no onClose) |
| player events | `OpenState_onchange="OnOpenStateChange();"` (no PlayState handler) |

**One view**, no width/height attributes → size = background.bmp = **269×363**. `backgroundImage="background.bmp" backgroundColor="black" clippingColor="#FF0000" transparencyColor="#FF00FF" titleBar="false"` (resizable not specified).
* Red (#FF0000) pixels of the background = outside the window (clipped; shaped window: the two top corners beside the logo plinth and the right edge strip).
* Magenta (#FF00FF) = the screen hole (x 86–244, y 156–261, minus the knight's shield which intrudes from the left at the top), filled by the view's black backgroundColor where nothing is drawn.

Elements/"panes" (all view-level; no subviews except `sAud`):

| id | type | pos | size | zIndex | role |
|---|---|---|---|---|---|
| `eq` | equalizerSettings | – | – | – | `enabled="true"` |
| `visEffects` | effects | 85,155 | 161×108 | **-1** (beneath background, seen only through the hole — the shield stays in front) | vis pane |
| `pl` | itemsPlaylist | 111,156 | 134×106 | 0 | playlist pane (starts right of the shield) |
| `vid` | video | 111,156 | 134×106 | 0 | video pane |
| `sAud` | subview | 84,154 | 163×111 (settings_background.bmp, which includes a copy of the shield edge) | 0 | audio-settings pane |
| `xVis`,`xVid`,`xSep` | text, hidden/disabled | – | – | – | string table |

Panes are mutually exclusive, selected by `SetPane()`; no separate views, no drawers, no mini mode.

## 2. Look

Medieval stone-and-gold frame in the AoE II UI style: grey carved stone wall, a **full-length armoured knight** (helmet, plate armour, sword held low, green-and-red heater shield) standing at the left and overlapping the screen; top centre a gilded plinth with the **"Age of Empires II – The Age of Kings" logo** (clickable); below it a parchment shelf with three round medallion buttons: **gold gear** (audio settings), **red/blue/white banners** (playlist), **blue eye in a diamond** (visualization); a stone-framed screen; a black scroll-slot for the song title; bottom-left a **pile of gold coins next to a black counter** (the elapsed time — styled like AoE's gold resource counter); a transport bar of black/white square stone buttons (play, pause, stop, ornament, prev, next); at the very bottom an ornate gold-and-black frieze that is also the seek bar, with a **green leafy vine/hedge** as the thumb. Top-right: square "restore" (return to full mode), "_" and "X" stone buttons.

Audio pane: parchment panel with three horizontal **double-headed iron arrows** (bass, treble, volume tracks of increasing length) with **blue gem diamond** thumbs (hover: turquoise; down: dark).

Assets (all .bmp; wms uses mixed case like `AOELINK_UP.bmp`, files are lower-case → case-insensitive lookup required):
| asset | size | use |
|---|---|---|
| background.bmp | 269×363 | whole skin |
| aoelink_up/hover/down | 97×73 | logo button (hover adds a pale gold border) |
| settingplaylistviz_btns_up/hover/down/map | 139×36 | three medallions + map |
| transport_up/hover/down/disabled/map | 140×17 | transport strip |
| close_min_up/hover/down/map | 36×17 | "_" and "X" |
| toggle_up/hover/down | 17×17 | return to full mode |
| seeksliderbg.bmp | 264×17 | gold frieze seek track |
| seekthumb_up/hover/down | 50×17 | vine thumb (hover: pale, down: dark) |
| settings_background.bmp | 163×111 | audio pane parchment |
| bass_sliderbg / treble_sliderbg / volume_sliderbg | 100×19 / 110×19 / 123×19 | arrow tracks |
| settings_thumb_up/hover/down | 16×19 | gem thumb (magenta corners) |

No unused assets.

## 3. States & modes

Pane ids (js l.5-8): `visPane=0, audPane=1, plPane=2, vidPane=3`; `currentPane` starts as `audPane`.

`SetPane(newPane)` (l.70-106):
```js
72 bgVis.upToolTip = vidIsRunning ? xVid.value : xVis.value;   // "Return to video" / "Return to visualization"
74 bgVis.enabled = (newPane!=vidPane);
77 case visPane: visEffects.visible = true; sAud/pl/vid hidden; bgVis.upToolTip = xVis.toolTip;  // "Change visualization"
84 case audPane: sAud only
90 case plPane:  pl only
96 case vidPane: vid only; bgVis.upToolTip = "";
```
Transitions are **instant** (no moveTo/alphaBlend).

Buttons (buttongroup l.138-158):
* Gear ("Audio controls"): `SetPane((currentPane==audPane)?(vidIsRunning?vidPane:visPane):audPane);` → toggles audio pane ⇄ vis/video.
* Banners ("Playlist"): same toggle for `plPane`.
* Eye (`bgVis`): `if(currentPane==visPane) visEffects.next(); else SetPane(vidIsRunning?vidPane:visPane);` → first click returns to vis/video, further clicks cycle presets. Disabled while the video pane is shown.

Video (l.37-55): `StartVideo()` → `vidIsRunning=true; visEffects.visible=false; if(currentPane!=audPane) SetPane(vidPane);` (video steals the screen unless you're in audio settings). `EndVideo()` → back to vis if the video pane was showing.

Load (`OnLoad` l.14-21): set playlist column modes, `OnOpenStateChange()`, `SetPane(visPane)`, then `StartVideo()`/`EndVideo()`. **Before OnLoad all panes are visible at once** (no `visible="false"` in the wms) — run OnLoad before first paint.

## 4. Intro/outro & animations
None (no moveTo, alphaBlend, timers, animated images). Only motion: metadata marquee when the text is wider than 146 px (`scrollingDelay="50" scrollingAmount="1"` → 20 px/s).

## 5. Sounds
None.

## 6. Controls map (absolute = view coords)

| control | element (wms line) | abs | hit area / size | action | images (up/hover/down/disabled) | tooltip |
|---|---|---|---|---|---|---|
| AoE II logo | button l.105 | 93,7 | 97×73 | `player.launchURL('http://www.microsoft.com/games/age2');` | AOELINK_UP / _Hover / _Down | none |
| Return to full mode | `<returnButton>` l.131 | 205,54 | 17×17 | `view.returnToMediaCenter()` (built-in) | Toggle_Up / _HOVER / _DOWN | built-in ("Return to Full Mode") |
| Minimize | buttonelement **#FF0000** in buttongroup l.113 | 224,54 | x 0–16 of 36×17 | `view.minimize()` | Close_Min_Up / _Hover / _Down; map Close_Min_Map | "Minimize" |
| Close | buttonelement **#00FF00** | 243,54 | x 19–35 | `view.close()` | | "Close" |
| Audio (gear) | buttonelement **#FF0000** l.144, group at 100,97 | 100,97 | x 0–35, 36×36 circle | pane toggle (see §3) | SettingPlaylistViz_btns_Up / _Hover / _Down; map …_Map | "Audio controls" |
| Playlist (banners) | buttonelement **#00FF00** l.149 | 141,97 | x 41–76 | pane toggle | | "Playlist" |
| Visualization (eye) | buttonelement `bgVis` **#0000FF** l.154 | 181,99 | x 81–138, y 2–34 (diamond) | vis / next preset | | dynamic: "Change visualization" / "Return to visualization" / "Return to video" / "" |
| Screen vis | effects `visEffects` l.23 | 85,155 | 161×108 | `onClick="previous()"` → previous preset | | |
| Playlist | itemsPlaylist `pl` l.28 | 111,156 | 134×106 | built-in list; `dropDownVisible="true"` | | |
| Video | video `vid` l.33 | 111,156 | 134×106 | | | |
| Bass | slider `bass` l.43 (in sAud) | 112,173 | 100×19 | `AdjustAudio()`; value=`wmpprop:eq.gainLevel1`, −14..14, borderSize 8 | bg Bass_SliderBG, thumb Settings_Thumb_UP/_Hover/_Down, transp #FF00FF | "Bass" |
| "Bass" label | text l.56 | `jscript:bass.left+2;` → 114,158 | 9pt | – | default colour | "" |
| Treble | slider `treble` l.63 | `jscript:bass.left-10;`,`jscript:bass.top+bass.height+15;` → rel 18,53 → abs 102,207 | 110×19 | `AdjustAudio()`; value=`eq.gainLevel10` | Treble_SliderBG | "Treble" |
| "Treble" label | text l.78 | rel 28,38 → 112,192 | 9pt | | | |
| Volume | `<volumeSlider>` l.85 | rel `treble.left-13`=5, `treble.top+treble.height+15`=87 → abs 89,241 | 123×19 | built-in volume 0–100 | Volume_SliderBG, same thumbs, borderSize 8 | built-in "Volume" |
| "Volume" label | text l.96 | rel 7,72 → 91,226 | 9pt | | | |
| Title/artist | text `metadata` l.160 | 116,282 | w146, 10pt white | set by script; marquee only if overflowing | | "" |
| Elapsed time | `<currentPositionText>` l.168 | 38,309 | w53, 10pt white, bg none | `player.controls.currentPositionString` | | |
| Play | playelement **#FF0000** (group l.174 at 109,309) | 109,309 | x 0–23 | play | Transport_UP / _Hover / _Down / _Disabled; map Transport_Map | built-in |
| Pause | pauseelement **#00FF00** | 135,309 | x 26–49 | pause | | |
| Stop | stopelement **#0000FF** | 161,309 | x 52–75 | stop | | |
| Previous | prevelement **#FFFF00** | 199,309 | x 90–113 | previous | | |
| Next | nextelement **#FF00FF** | 225,309 | x 116–139 | next | | |
| Seek | `<seekSlider>` l.193, only `top="337"` → **left defaults to 0** | 0,337 | 264×17 | built-in seek (max=duration, value=position, set on drag end) | bg SeekSliderBG, thumb SeekThumb_UP/_Hover/_Down (50×17 vine), borderSize 25 | built-in "Seek" |

Note the transport map uses **#FF00FF for "next"** while the view's transparencyColor is also #FF00FF — mapping colours are matched in the (never displayed) map image only, so there is no conflict; don't apply colour keys to mapping images.

## 7. Media features

* **Metadata** (`UpdateMetadata` l.57-68): `"Artist -- Title"` using `getiteminfo("author")` + `xSep.toolTip` (" -- ") + `currentmedia.name`; separator only when both non-empty; then `metadata.scrolling = (metadata.textWidth > metadata.width)`. When OpenState ≠ MediaOpen, `metadata.value = player.status` (e.g. "Connecting…", "Opening media…", "Ready"). Note the element also has `value="wmpprop:player.currentmedia.name"`; script assignments win (they run on OpenState changes after the binding updates).
* **Elapsed time** `currentPositionString` "MM:SS" in the gold counter. No duration display.
* **Visualization**: 161×108 behind the stone frame/shield. Click = previous preset, eye button = next preset. No mediacenter sync at all (no Init copy, no OnClose save) → starts on whatever the effects element defaults to.
* **Playlist**: `itemsPlaylist` with drop-down; two columns (Name stretch, column 1 auto-size → presumably Duration).
* **Audio**: 2-knob tone control writing all 10 bands as a linear tilt (l.108-120): `gainLevel1 = bass`, `gainLevelN = ((10-N)*bass + (N-1)*treble)/9` for N=2..9, `gainLevel10 = treble`; bass/treble display bands 1/10. Plus volume. No balance, no reset.
* **Video**: 134×106 right of the shield.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, sequences, timers, random behaviour, preferences, or unused assets. Hidden/notable:

1. **Clickable game logo** — clicking the "Age of Empires II: The Age of Kings" plinth opens the game's website (wms l.105-111): `player.launchURL('http://www.microsoft.com/games/age2');` No tooltip hints at it. (URL is dead today; port should open it in a new tab — consider an archive.org snapshot of that URL.)
2. **Gold-pile time counter** — the elapsed time sits in AoE II's gold-resource counter.
3. **Knight's shield over the screen** — the vis is drawn *behind* the background (zIndex -1) so the shield overlaps the visualization; the playlist/video panes are deliberately placed at x=111 to dodge the shield; `settings_background.bmp` contains its own copy of the shield's edge.
4. **Eye button double duty** — first click returns to vis/video, subsequent clicks advance presets; its tooltip changes between "Return to visualization", "Return to video", "Change visualization" and "" and it is disabled while video is shown.
5. **Video hijacks the screen** unless the audio pane is open.
6. **String-table elements** `xVis`, `xVid`, `xSep` (wms l.202-215) — the separator " -- " is stored in a tooltip attribute (leading/trailing spaces must be preserved by the XML/attribute parser).
7. **Seek bar at the bottom frieze** with only `top` specified (left=0).

## 9. Runtime requirements

* `player.openState`, `player.status`, `player.currentMedia.ImageSourceWidth`, `currentmedia.name`, `currentmedia.getiteminfo("author")`, controls availability, `player.launchURL(url)`.
* `view.minimize()`, `view.close()`, `view.returnToMediaCenter()`.
* `eq.gainLevel1..10`.
* Elements: `visible`, `enabled`, `upToolTip` (set on a buttonelement), text `value`, `scrolling` (r/w), **`textWidth`** (measured pixel width of the rendered text), `width`, `toolTip` (read), `left/top/height` for `jscript:` expressions; effects `next()`, `previous()`; playlist `setColumnResizeMode`.
* Handler scope: `onClick="previous()"` on the effects element must resolve to the element's own method (with-element scope).
* `jscript:` attribute expressions (`jscript:bass.top+bass.height+15;`), evaluated at load in document order; `bass.height` must already be known from its background image (19).
* View sizing from backgroundImage; view `clippingColor` (window shape) + `transparencyColor` (hole showing backgroundColor black) semantics.
* Paint order: view backgroundColor (black) → negative-zIndex children (`visEffects`) → background.bmp (magenta keyed out) → other children.
* Case-insensitive asset names (`Settings_Thumb_UP.bmp` → `settings_thumb_up.bmp`) and properties (`openState`, `currentmedia`, `getiteminfo`).
* Constants: `osMediaOpen` (presumably from `res://wmploc.dll/RT_TEXT/#132`).

**Built-in elements used and their required behaviour**
| element | behaviour |
|---|---|
| `<returnButton>` | image button → `view.returnToMediaCenter()`; default tooltip "Return to Full Mode" |
| `<seekSlider>` | slider: min 0, max `player.currentMedia.duration`, value tracks `player.controls.currentPosition` (live), user drag updates thumb and sets position on drag end/click; disabled (thumb hidden or inert) when seeking unavailable; tooltip "Seek"; size from backgroundImage; thumb travel inset by `borderSize` |
| `<volumeSlider>` | slider 0–100 bound two-way to `player.settings.volume`; tooltip "Volume" |
| `<currentPositionText>` | text bound to `player.controls.currentPositionString` ("MM:SS"), empty when stopped |
| `<itemsPlaylist>` | the `<playlist>` list preconfigured to show only the items (presumably Name + Duration columns, headers hidden); `dropDownVisible` adds the playlist chooser combo |
| `<playelement>`, `<pauseelement>`, `<stopelement>`, `<prevelement>`, `<nextelement>` | buttongroup members bound to `player.controls.play/pause/stop/previous/next()`, enabled from availability (disabled → region of `disabledImage`), default tooltips |
| `<buttonelement>` | generic mapped region with its own `onClick`, `upToolTip`, `enabled` |
| `<effects>`, `<video>`, `<equalizerSettings>` | as usual |

`res://wmploc.dll/RT_TEXT/#132`: built-in JScript resource; from usage it provides the `ps*`/`os*` enumeration constants (here only `osMediaOpen` = 13) and possibly helpers for predefined elements. No function from it is called by aoe.js.

## 10. Web port notes

* Background rendering needs three layers in the screen area (black fill, vis canvas, bitmap with magenta keyed out) to get the shield overlap right.
* `launchURL` → `window.open(url, '_blank', 'noopener')` within the click gesture; URL is long dead (maybe link to an archive.org capture or an in-app "about this skin" card).
* YouTube: report audio-only by default; otherwise the video pane (134×106) takes over the screen whenever not in the audio pane.
* Tone controls are cosmetic for YouTube audio.
* `textWidth` requires measuring text with the exact font (WMP default face, 10pt) via canvas `measureText`.
* All panes are visible until OnLoad runs — initialise state before first render.
* **Library browsing (Artist → Album → Song)**: the banners (Playlist) pane is the place — `itemsPlaylist` already shows a drop-down; use it as Artist/Album breadcrumb with songs in the 134×106 list. It is small; consider letting the library pane also take the 26 px strip left of the list (under the shield) only if you render the shield above it as the original does.

## Port notes

Hand-ported to `components/skins/age-of-kings/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view and aoe.js, function for function), `extras.tsx` (local kit gaps).

Album window: `album-view.tsx`, built from background.bmp (the cornice over the screen on top, the dentil band under it and the seek bar's gold frieze at the bottom, the fluted pillar tiled down both sides, the screen's black inside) with the "X" of the close / minimize pair; 300x300, resizable, right of the player (under it on phones), opened by clicking the "Artist -- Title" text; clicking the cover flips info / art.

**Ported**
- The three panes, switched instantly by `SetPane()`: visualization (behind the background, so the knight's shield overlaps it; click = previous preset), audio settings (Bass / Treble / Volume on the parchment, gem thumbs with hover and pressed art) and the playlist (at x 111, clear of the shield). The view's black background shows through the screen hole wherever no pane draws.
- Medallions: gear and banners toggle their pane against the visualization; the eye returns to the visualization, and once there steps to the next preset. Its tooltip follows `SetPane()` ("Change visualization" / "Return to visualization").
- `AdjustAudio()`'s tilt: Bass is band 1, Treble band 10, bands 2–9 blended linearly. The built-in volume slider un-mutes as it moves.
- Metadata: `"Artist -- Title"` (separator from the `xSep` string table, only between two non-empty parts), marquee only when wider than 146 px (1 px / 50 ms). Elapsed time in the gold counter, right-justified, empty while stopped.
- Mapped transport (play, pause, stop, previous, next with disabled art), "_ X", return to full mode, and the gold frieze seek bar with its vine thumb (hover / pressed), at x 0 since the `<seekSlider>` only sets `top`.

**Easter eggs / hidden behaviours implemented**
1. The Age of Empires II logo plinth is an unlabelled link: click it to open http://www.microsoft.com/games/age2, via its Internet Archive snapshot (https://web.archive.org/web/2000/http://www.microsoft.com/games/age2).
2. Elapsed time in AoE II's gold-resource counter.
3. The eye button's double duty and changing tooltip.
4. The knight's shield in front of the visualization.

**Deviations**
- No video pane (music is audio), so `vidPane`, `StartVideo` and the "video hijacks the screen" behaviour never run; `vidIsRunning` is a constant `false`.
- The visualization uses the app-wide preset (the original had no mediacenter sync and started on the effect's default).
- The metadata is derived from the current track on every render rather than only on OpenState changes (same result: the track only changes with the open state).
- The playlist shows the kit's header and footer rows; columns are Title and Length.
- `preview.png` is composed from the skin's parts (background, black screen, buttons). Re-running the importer wipes `public/skins/age-of-kings/`.

**Not verified**: the archived age2 page loads (the snapshot URL follows the brief's pattern; whether the Archive has a 2000 capture of that exact path was not checked).

### Kit migration

Phase 2 (2026-12-01): `extras.tsx` is gone.
- `ThumbSlider` (bass, treble, volume, the vine seek) → kit `WmpSlider` with `thumbSize="base" tiled={false}` (the `KNOB` preset in `main-view.tsx`); `background`, `step`, `borderSize` unchanged. Same rounding (thumb centre's distance from the min end rounded, minus half the plain thumb), arrow keys that commit, hover and pressed gems.
- `writeGains` → kit `components/wmp/equalizer` `writeGains` (identical: rounds, preset → Custom). windows-classic, da-vinci, claw and aquarium, which imported it from here, now import the kit directly.
- Verified in the browser: bass drag (tilt written to all ten bands), arrow keys on bass and volume, vine seek drag (seeks on release), no console errors.
