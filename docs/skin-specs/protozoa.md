# Protozoa (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`, `video.js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/protozoa/source/` (`protozoa.wms`, 1045 lines; `protozoa.js`, 57 lines; `video.js`, 68 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `protozoa.wmz` (60 JPGs, 50 GIFs, the .wms and two scripts). No sounds, no cursors, no hotkeys, no preferences.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id / title | `Protozoa` (wms:2, 6) |
| author | `Infinil` (wms:5), the label of designer **Dan Mauch** |
| copyright | `©2001 Dan Mauch. All rights reserved.` (wms:7) |
| authorVersion | 0.9 |
| currentViewID | `audio` (wms:4) |

**Two views**:

| view | size | script | notes |
|---|---|---|---|
| `audio` | 405×417 | protozoa.js | the main player: a brass "nucleus" ball in a chrome pod with sliding drawer halves (wms:10-671). `clippingColor="#00FF00"`, frameless, not resizable |
| `video` | 258×139 in practice (see §3.3) | video.js | a small console with a screen for video or the visualization (wms:693-1043). `clippingColor="#00FF00"`, frameless, `resizable="true"`, `minWidth=258 minHeight=139` |

Switching between them is `theme.currentViewID = 'video' / 'audio'` (wms:295, 925; also the audio view's hidden `<video onVideoStart>`, wms:50-53). Each switch closes one view and opens the other fresh (new script scope).

### audio view element tree

| id | rel/abs pos | size | z | notes |
|---|---|---|---|---|
| `main` | 0,0 | 405×417 | 100 | bg base_clip.gif (black shape, key #00FF00); `main_button` (disabled BUTTON, z1) draws **base.jpg** clipped by base_clip.gif: the chrome pod with the brass ball (wms:20-35) |
| `viseffects` | 106,127 | 164×164 | 200 | EFFECTS, hidden, `clippingImage="vis_clip.gif"` (white clipped → a 164 px circle over the ball), `currentEffectType="ambience"`, click `next()` (wms:37-48) |
| transport | in `main` | 31×31 each | 5 / 10 | buttongroups with the round map b_31x31_clip.gif: play 147,85; pause 147,85 (z10, `visible="wmpenabled:player.controls.pause"`); stop 113,100; prev 113,285; next 147,300 (wms:55-127) |
| `pltop` | 188,70 ↔ 188,0 | 217×138 | 50 | top half of the playlist drawer (wms:132-240) |
| `plbottom` | 188,208 ↔ 188,278 | 217×139 | 50 | bottom half (wms:243-354) |
| `eqtop` | 50,112 ↔ 0,62 | 137×96 | 50 | top half of the EQ drawer (wms:357-399) |
| `eqbottom` | 50,208 ↔ 0,258 | 137×97 | 50 | bottom half (wms:402-443) |
| `pl` | 188,138 | 217×140 | 40 | playlist pane, hidden (wms:446-471) |
| `equalizer_pane` | 60,158 ↔ 0,158 | 137×100 | 40 | EQ pane, hidden (wms:474-669) |

Each drawer half is a subview whose background is its `_clip.gif` shape and whose art is a disabled BUTTON with the `.jpg` clipped by that shape. The drawers (z 50) and panes (z 40) sit **behind** the main pod (z 100), so a closed drawer's inner buttons are hidden under the ball.

## 2. Look

A single-celled organism rendered in chrome and brass: a glossy **brass ball** (the nucleus) sits in a pearly chrome pod with four "wing" segments; small round brass-and-black buttons are set in the chrome. Labels "VOLUME" and "PROGRESS" sit over two slim black bars with a brass fill. Hover glows are 4-frame one-shot GIFs fading each button from gold to **green**; disabled transport buttons go blank (`*_nil.jpg`). The playlist pane is dark grey (#333 / pl_back.gif) with grey (#666666) text; the EQ pane is a dark panel with ten slots and a "reset eq ◀ ▶" plate.

The pod has two big round "slide" buttons split horizontally in half, each half belonging to one drawer half: on the right (playlist drawer, ▲/▼, 54×27 per half) and on the left (EQ drawer, 41×20 per half).

## 3. States & modes

### 3.1 Playlist drawer, `movePL()` (js:24-42), `PLIsOpen=false`

| | open | close |
|---|---|---|
| `plbottom.moveTo` | 188,278 in 100 ms | 188,208 in 100 ms |
| `pltop.moveTo` | 188,0 in 100 ms | 188,70 in 100 ms |
| `pl.visible` | true at once (the pane shows in the gap as the halves part) | false at once (the halves close over an empty gap) |
| slide-button tooltips | "Hide Playlist" | "View Playlist" |

Triggers: `plslidetop` (147,111 in pltop) and `plslidebottom` (147,0 in plbottom), both `onClick="movePL()"`.

### 3.2 EQ drawer, `moveEQ()` (js:1-21), `EQIsOpen=false`

| | open | close |
|---|---|---|
| `eqbottom.moveTo` | 0,258 in 300 ms | 50,208 in 300 ms |
| `eqtop.moveTo` | 0,62 in 300 ms | 50,112 in 300 ms |
| `equalizer_pane.moveTo` | 0,158 in 300 ms | 60,158 in 300 ms |
| `equalizer_pane.visible` | true at once (slides out from behind the ball) | false at once |
| tooltips | "Hide Equalizer" | "View Equalizer" |

The halves slide diagonally out to the left (50 px left, 50 px up/down). Triggers: `eqslidetop` (10,76 in eqtop), `eqslidebottom` (10,0 in eqbottom).

### 3.3 Video view (the hidden second mode)

Opened from "Switch to Video Mode" (b_video, 56,86 in plbottom). Its `width`/`height` attributes are `player.currentMedia.imageSourceWidth+37` / `…Height+42` **without** the `jscript:` prefix (wms:695-696), so they are invalid and the view falls back to its minimum, 258×139, which the console art fits exactly (33 + 220 + 4 wide, 4 + 1 + 134 tall). Layout at that size:

| piece | pos | size | notes |
|---|---|---|---|
| frame | topleft 0,0 (33×4); top 33,0 (tiled, 221×4); topright 254,0; left 0,4 (33×1); right 254,4 (4×97); bottom 33,101 (tiled); bottomright 254,101 | | |
| `VideoRgn` | 33,4 | 221×97 | black; `viswin` EFFECTS (ambience, click `next()`) and the `vidwin` video |
| `bottomleft1` | 0,5 | 33×134 | console1 art: a round volume knob (customslider 0,0, 33×57, vidvolume.gif 13 frames) and play/pause at 9,98 (23×23) |
| `bottomleft2` | 33,101 | 220×38 | console2 art: load 35,7 (16×16), stop 58,7 (23×23), close 201,5 (10×10), "Switch to Audio Mode" 155,22 (10×10), seek 96,22 (52×10, vidprogress.gif 10 frames), time 5,8 (w25), title 94,3 (100×10) |

`videostart()` (video.js:64-68) runs at `onLoad`: `viswin.visible = (playing || paused) && no video picture`; `vidwin.visible` likewise for video. Then `SnaptoVideo()`, which is **not defined** (the function is `SnapToVideo`, video.js:35; JScript is case-sensitive), so it throws and the view never resizes to the video.

### 3.4 No mini mode, no colour themes.

## 4. Intro/outro & animations

- No intro, no outro, no timers.
- Drawer slides: linear `moveTo`, 100 ms (playlist) and 300 ms (EQ).
- Hover glows: every `*_hover.gif` is 4 frames × 10 cs (≈ 109 ms in WMP), played once per hover, gold → green.

## 5. Sounds

None.

## 6. Controls map (audio view, absolute coordinates with drawers closed / open)

| control | element | pos (closed → open) | size | action | images | tooltip |
|---|---|---|---|---|---|---|
| Play | playelement (wms:55-67) | 147,85 | 31×31 | play | b_play_off / _hover.gif / _down | (built-in) Play |
| Pause | pauseelement, z10 (wms:69-82) | 147,85 | 31×31 | pause, visible while pause is available | b_pause_* | Pause |
| Stop | stopelement (wms:84-97) | 113,100 | 31×31 | stop | b_stop_*, disabled b_stop_nil | Stop |
| Previous | prevelement (wms:99-112) | 113,285 | 31×31 | previous | b_prev_*, b_prev_nil | Previous |
| Next | nextelement (wms:114-127) | 147,300 | 31×31 | next | b_next_*, b_next_nil | Next |
| Minimize | pltop 10,15 | 198,85 → 198,15 | 31×31 | `view.Minimize()` | b_minimize_* | "Minimize" |
| Full mode | pltop 53,29 | 241,99 → 241,29 | 23×23 | `view.returnToMediaCenter()` | b_full_* | "Full Mode" |
| Close | pltop 85,47 | 273,117 → 273,47 | 16×16 | `view.Close()` | b_close_* | "Close" |
| Repeat | pltop 10,85 | 198,155 (under the ball) → 198,85 | 31×31 | sticky; down = loop mode at load; `setMode('loop', down)` | b_repeat_off / b_repeat_on | "Repeat On" / "Repeat Off" |
| Volume | customslider, pltop 81,94 (wms:223-238) | 269,164 → 269,94 | 121×11 | volume 0..100 | progress_volume.gif (16 frames) + map | "Volume Controls" |
| PL slide (top half) | pltop 147,111 | 335,181 → 335,111 | 54×27 | `movePL()` | pltop_slidebutton.jpg | none until first use |
| PL slide (bottom half) | plbottom 147,0 | 335,208 → 335,278 | 54×27 | `movePL()` | plbottom_slidebutton.jpg | none until first use |
| Shuffle | plbottom 10,22 | 198,230 (under the ball) → 198,300 | 31×31 | sticky; `setMode('shuffle', down)` | b_shuffle_off / _on | "Shuffle On" / "Shuffle Off" |
| Seek | customslider, plbottom 81,32 (wms:318-335) | 269,240 → 269,310 | 121×11 | max duration, seek on drag end | progress_volume.gif + map | "Seek" |
| Load Item | plbottom 10,92 | 198,300 → 198,370 | 31×31 | `player.URL = theme.openDialog(...)` | b_load_* | "Load Item" |
| Video mode | plbottom 56,86 | 244,294 → 244,364 | 27×27 | `theme.currentViewID = 'video'` | b_video_* | "Switch to Video Mode" |
| EQ slide (top half) | eqtop 10,76 | 60,188 → 10,138 | 41×20 | `moveEQ()` | eqtop_slidebutton.jpg | none until first use |
| Vis toggle | eqtop 69,60 | 119,172 (under the ball) → 69,122 | 27×27 | sticky, `Vistoggle()`: show/hide the round visualization in the ball | b_vis_off / b_vis_on | "Visualization On" / "Visualization Off" |
| EQ slide (bottom half) | eqbottom 10,0 | 60,208 → 10,258 | 41×20 | `moveEQ()` | eqbottom_slidebutton.jpg | none until first use |
| Designer's site | eqbottom 69,9 | 119,217 (under the ball) → 69,267 | 27×27 | `player.launchURL('http://infinil.gfxsites.net')` | b_infinil_* | "Visit Designer's Webpage" |
| Playlist | in `pl`, 82,0 | 270,138 | 135×140 | bg pl_back.gif, text #666666, playing #FFFFFF on #333333, `columnsVisible=false`, Name + Time columns, drop-down and edit buttons visible (wms:454-469) | | |
| EQ preset name | text in pane 6,71 | 66,229 → 6,229 | w45 | `wmpprop:eq.currentPresetTitle`, Verdana 7 pt #808080, centred | | |
| EQ reset / prev / next | buttongroup in pane 53,60 (wms:496-517) | 113,218 → 53,218 | 50×37 | map #FF0000 reset, #FF00FF previous preset, #FFFF00 next preset | b_eqset_off, hover b_eqset_on, down b_eqset_off | "Reset Equalizer", "Previous Equalizer Preset", "Next Equalizer Preset" |
| EQ bands | customsliders eq1..eq10 in pane 4+10n,3 (wms:521-667) | | 9×52 | `eq.gainLevelN`, **min −4, max 4** | eq_percent.gif (12 frames) + map | "Equalizer Control" (eq5: "Graphic Equalizer Control") |

## 7. Media features

- Transport, volume, seek, repeat, shuffle, EQ (10 bands, presets), playlist with drop-down, visualization (in the ball, or in the video view), video (video view).
- No title, time or status display in the audio view at all (a scrolling title over the progress bar is commented out, wms:336-353). The video view shows the elapsed time and a scrolling title.
- Video view title: `wmpprop:player.currentmedia.name`, Verdana 7 pt #808080, scrolls (3 px per step; `scrollingDelay="3"` is under WMP's 30 ms minimum, so 85 ms) only when wider than its 100 px. Time: `currentPositionString`, 7 pt #808080, but its font attribute is spelled `FontType` (wms:954), so it renders in WMP's default Tahoma.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, timers, click counters or random behaviour. Hidden things:

1. **Secret buttons under the nucleus.** Four buttons live in the drawer halves at spots covered by the ball while the drawers are shut: Repeat (pltop), Shuffle (plbottom), the visualization toggle (eqtop) and the designer's link (eqbottom). They only appear when the drawers slide out. Trigger: open the playlist drawer (right ◆) or the EQ drawer (left ◆).
2. **Living nucleus.** The vis toggle (EQ drawer, top half) shows a circular visualization clipped inside the brass ball (vis_clip.gif, wms:37-48); click it to step through presets. The skin asks for WMP's Ambience visualization (`currentEffectType="ambience"`).
3. **Designer's link.** "Visit Designer's Webpage" opens http://infinil.gfxsites.net (wms:436-440), also hidden until the EQ drawer is open.
4. **The hidden video mode.** "Switch to Video Mode" (b_video, lower drawer) swaps the whole player for a small 258×139 console with a screen; "Switch to Audio Mode" (the tiny ◘ at the bottom of the console) swaps back. For audio, the screen shows the visualization.
5. **Black screen trap.** The console decides once, when it opens, whether to show the visualization: only if the player is playing or paused at that moment (video.js:65). Switch to video mode while stopped and the screen stays black until you switch back and forth again.
6. **Broken video snapping.** The video view's size attributes lack `jscript:` (wms:695-696) and `videostart()` / `videoend()` call `SnaptoVideo()` instead of `SnapToVideo()` (video.js:61, 67), so the console never resizes to fit a video. Clicking a playing video (`ZoomVideo()`, video.js:8-29) does resize the view through the correctly-spelled function, cycling 50 / 100 / 200 % zoom, then throws at `vidinfo.value` (no such element). Double-clicking calls `VideoWin.fullScreen` (wrong id; the element is `vidwin`) and does nothing. Video only.
7. **Silent slide buttons.** The four drawer buttons have no tooltip until they are first clicked; only `moveEQ()` / `movePL()` set their `upToolTip`.
8. **±4 dB equalizer.** The band sliders run from −4 to +4 (wms:529-530; the others copy eq1's range), a fifth of WMP's ±20 dB. A preset or band value outside ±4 is rejected by the slider (WMP ignores out-of-range values), so the slider stays where it was.
9. **EQ pane pops.** Opening the EQ shows the pane at once while it slides 60 px out from behind the ball with the drawer halves; closing hides it at once, so the halves close over an empty gap. The playlist pane does the same (without moving).
10. **Write-only `startupView`.** Every view switch sets a global `startupView` (wms:51, 295, 925) that is never saved or read: the skin always starts in the audio view.
11. **Unused images**: `b_vis_off_hover.gif`, `b_vis_off_down.jpg`, `b_vis_on_hover.gif`, `b_vis_on_down.jpg`: hover and pressed states for both faces of the vis toggle, never wired (its buttongroup sets only `image` and `downImage`, wms:382-397), so the vis toggle is the only button without a green hover glow.
12. **Cut title display** (wms:336-353): a `small_metadata` text over the progress bar, commented out.
13. `foregroundProgress` / `useForegroundProgress` on the seek customsliders (wms:333-334, 946-947) aren't CUSTOMSLIDER attributes: ignored.
14. `<equalizerSettings id="eq" enable="true">` (wms:519): `enable` is not an EQUALIZERSETTINGS attribute, so it is ignored.

## 9. Runtime requirements

- `player`: `playState`, `controls.currentPosition` / `currentPositionString`, `currentMedia.name` / `duration` / `imageSourceWidth/Height`, `settings.volume`, `getMode/setMode('loop'|'shuffle')`, `launchURL`, `URL`.
- `theme.currentViewID` (view switching), `theme.openDialog`, `view.Minimize/Close/returnToMediaCenter` (case-insensitive method names), `view.width/height`.
- `mediacenter.videoZoom/videoStretchToFit/videoShrinkToFit` (video only).
- EQUALIZERSETTINGS `gainLevel1..10`, `currentPresetTitle`, `reset/previousPreset/nextPreset`.
- CUSTOMSLIDER with strips and grey maps; out-of-range values rejected.
- `clippingImage` on EFFECTS (circular vis) and on disabled BUTTONs (the clipped JPG art).
- `jscript:` attributes evaluated once (eq2..eq10 positions and ranges copied from eq1).

## 10. Web port notes

- The drawers are plain CSS moves (no end events used).
- Port the video view as a second window mode (it's reachable without video and shows the visualization); size 258×139.
- The kit's visualizer has no Ambience; the vis shows whichever (global) preset is current.
- "Load Item" opens the playlist drawer (the library).
- infinil.gfxsites.net → Internet Archive.

## Port notes

Hand-ported to `components/skins/protozoa/` (2026-12-01): `index.tsx` (view switching), `audio-view.tsx` (the audio view and protozoa.js, function for function), `video-view.tsx` (the video view and video.js), `mapped-button.tsx` (one-button buttongroups drawn only inside their map region). Shared helpers (`ClippedArt`, `MiniPlaylist`) come from `components/skins/gorillaz/extras.tsx`.

Album window: `album-view.tsx`, the video mode's console (`video-view.tsx` `Console`, pulled out of `VideoView` unchanged) grown to a bigger, resizable screen (invisible grip in the corner): its volume knob, play/pause, stop and seek work as in the console, "Load Item" opens the playlist drawer (a request counter the audio view watches; from video mode it switches back as the console's does), the ✕ closes the window, the small "player" button flips between the info page and the art and the title display names artist and album; 360×300 (min 258×200), right of the pod in either view (under it on phones). The audio view has no track title, so it is opened by clicking the nucleus (a round click area under the drawer buttons; while the nucleus visualization shows, that keeps its click); in video mode the console's title toggles it too. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button).

**Ported**
- Audio view: the pod (base.jpg cut to base_clip.gif), the four drawer halves (JPGs cut to their clip GIFs) sliding with linear moves (playlist 100 ms, EQ 300 ms) from behind the pod, and both panes popping in and out at once as in the script. Transport with green one-shot hover glows and blank "nil" disabled states, pause covering play, minimize / full mode (skin chooser) / close, repeat and shuffle (sticky), volume and seek strips, the playlist pane (the library: album drop-down and tracks, grey #666666 on pl_back.gif, playing white on #333333), the EQ pane (10 strip sliders, preset name, reset / previous / next with the hover-lit plate).
- Video view at 258×139: frame pieces, console art, volume knob, play/pause, stop (with nil state), load, close, "Switch to Audio Mode", seek strip, Tahoma time and a scrolling Verdana title, and the visualization screen.
- Each view switch opens the other view fresh, like `theme.currentViewID`; the skin always starts in the audio view.

**Easter eggs / hidden behaviours implemented**
1. Repeat, shuffle, the vis toggle and the designer's link sit under the ball until their drawer is open.
2. The round visualization inside the nucleus (vis toggle in the EQ drawer); click it for the next preset.
3. "Visit Designer's Webpage" opens infinil.gfxsites.net via the Internet Archive (2001).
4. The hidden video mode (b_video in the lower playlist half) and its tiny "Switch to Audio Mode" button.
5. Black-screen trap: the console shows the visualization only if the player was playing or paused when it opened.
6. Slide buttons have no tooltip until first clicked, then "View/Hide Playlist" / "View/Hide Equalizer".
7. ±4 dB EQ sliders: a preset value outside ±4 is rejected and the slider stays put (at the bottom before any accepted value).
8. The vis toggle has no hover glow (its hover/pressed images were never wired).

**Deviations**
- "Load Item" opens the playlist drawer (the library); in the video view it switches back to the audio view with the drawer open.
- The visualizations are the kit's simulated presets (global), not WMP's Ambience.
- No video, so ZoomVideo / full screen / the auto-switch on video start are left out.
- The video view opens centred over where the audio view started (WMP opened it at its own remembered position).
- The console's volume knob is cut to the console shape (WMP 7 window region); WMP 9+ might have shown the knob strip's grey corners.
- The playlist has no edit buttons (`editbuttonsvisible="true"`).
- Chooser preview composed from the skin's parts with both drawers open (`public/previews/protozoa.png`).

**Not verified**: the video view's size when its width/height attributes fail to parse (taken as its 258×139 minimum, which the art fits); the 100 ms hover-glow frames against WMP's 1/64 s ticks (~109 ms).

### Kit migration

Now on the shared kit (2026-12-01): drawer moves `useMover` + `showNow` (`components/wmp/motion`, previously headspace's copies), the clipped pod and drawer art `Clipped` (`wmp/clip`, previously gorillaz' `ClippedArt`; also the volume knob's cut to the console shape), `MiniPlaylist` (`wmp/playlist`) and the ±4 dB EQ's `useAcceptedValues` (`wmp/sliders`). `mapped-button.tsx` is gone: the round one-button groups are the kit `ButtonGroup`, whose default `showBackground={false}` draws the base image only inside the element's region, exactly as MappedButton did. Nothing kept local. The kit mover lets a pending onEndMove timer run after unmount and ignores it (headspace's cleared it); nothing visible changes.
