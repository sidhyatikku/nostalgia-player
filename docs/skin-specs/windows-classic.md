# Windows Classic (WMP 8 / Windows XP skin) — implementation spec

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/windows-classic/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `windows-classic.wmz` → `professional.wms` (402 lines, dated Aug 2001), `professional.js` (131 lines), 41 BMPs (Jan 2001). No animated GIFs, no sounds, no cursors. The internal file names say **"Professional"**: that was the skin's working title before it shipped with Windows Media Player for Windows XP (WMP 8, Aug 2001) as "Windows Classic".

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Windows Classic` (wms:6) |
| author | `Microsoft Corporation` |
| copyright | `(C)2001 Microsoft Corporation. All rights reserved.` (wms:8); the js header says `©2000` (js:2) |
| scriptFile | `professional.js;res://wmploc/RT_TEXT/#132` (wms:15; note `wmploc` without `.dll`, the constants file) |
| view events | `onLoad="OnLoad();"` (wms:18), `timerInterval="6000" onTimer="UpdateMetadata(false);"` (wms:16-17) |
| player events | `playState_onchange="UpdateMetadata(true);"` (wms:21) |

**One view**, 400×364, `backgroundImage="background.bmp"`, `transparencyColor="#FF00FF"` (the window shape), `titleBar="false"`. Never resized. Everything (visualization, playlist, equalizer) shares the one screen as **panes**; there are no drawers or extra windows.

Element tree (all positions are view coordinates):

| id | element (wms) | pos | size | notes |
|---|---|---|---|---|
| – | `<buttongroup>` (24-46) | 346,162 | 43×111 | close / return / minimize, right of the screen |
| – | `<buttongroup>` (48-78) | 9,162 | 46×111 | the sidebar: `bgPl`, `bgVis`, `bgEq`, `bgVid` |
| `metadata` | `<text>` (81-87) | 136,241 | w140 | status / track name, in the green LCD strip |
| – | `<currentPositionText>` (89-94) | 65,243 | w47 | elapsed time (right-justified by default) |
| – | `<seekSlider>` (96-105) | 157,267 | 170×10 | green groove under the LCD |
| – | `<buttongroup>` (108-127) | 56,277 | 184×66 | transport: big round play/stop button, prev, next |
| – | `<pausebutton>` (129-139) | 57,280 | 50×60 | zIndex 2, only while pause is available |
| `mute` | `<mutebutton>` (141-146) | 255,289 | 18×18 | speaker icon |
| – | `<volumeSlider>` (148-154) | 277,287 | 55×21 | chrome ball on a groove |
| `visEffects` | `<effects>` (156-163) | 75,36 | 250×188 | zIndex 1; the screen |
| `vid` | `<video>` (164-169) | 75,36 | 250×188 | hidden |
| `sPl` | `<subview>` (170-186) | 75,36 | 250×184 | hidden; holds `pl` (`<itemsPlaylist>`, 1,1, 247×177) |
| `sEq` | `<subview>` (187-379) | 103,5 | 250×215 | no `visible` attribute (visible at parse time, hidden by `OnLoad`); the graphic equalizer pane |
| `xPl`, `xEq`, `xVis`, `xVid` | `<text>` (382-400) | – | – | invisible, disabled: a **string table** for tooltips |

## 2. Look

The classic **silver Windows XP-era player**: a brushed-aluminium shell with a big rounded black screen, a pale-green LCD strip under it (status text in the middle, elapsed time on the left, a small Windows flag "™" logo on the right), and a thin green seek groove. Three round chrome buttons sit on each side of the screen: on the left an asterisk (visualizations), a bar graph (equalizer) and a list (playlist); on the right × (close), two overlapping windows (return to full mode) and – (minimize). At the bottom left a large round **ring of rivets** holds the play/pause disc with a crescent-shaped stop button cut into its right side; next to it two pill-shaped prev/next buttons and a speaker icon with a volume groove and chrome ball.

Button states: icons are **steel blue** at rest, **yellow** on hover, **darker yellow** when pressed (`*_HOVER` / `*_DOWN` sheets). The play/pause disc lights its ▶ in **blue** on hover and **green** when pressed; the pause crescent lights its ‖ the same way.

| asset | size | use |
|---|---|---|
| background.bmp | 400×364 | the shell; magenta outside = not window |
| closeminimizebtnset_default / hover / down / map | 43×111 | × / ⧉ / – (map: red, yellow, green) |
| closeminimizebtnset_disabled | 43×111 | **unused** (greyed icons) |
| sidebar_default / hover / down / disabled / map | 46×111 | ✲ / bars / list (map: red, yellow, green) |
| transportbtns_default / hover / down / map | 184×66 | play disc (blue #0000FF), stop crescent (magenta #FF00FF), prev (red), next (green) |
| transportbtns_disabled | 184×66 | **unused** (greyed transport: the group has no `disabledImage`) |
| pause_01_df / 02_rv / 03_dwn / 04_dis | 50×60 | the ▶/‖ half of the disc with ‖ lit; magenta corners (clippingImage) |
| soundon_up / hover | 18×18 | speaker with waves (blue / yellow) |
| muteon_down | 18×18 | speaker without waves, dark yellow (muted) |
| soundon_down, muteon_up, muteon_hover | 18×18 | **unused** (see §8) |
| volumesliderbar / volumethumb | 55×21 / 17×21 | groove / chrome ball |
| seek / seek_fill / seek_thumb | 170×10 / 10×10 / 9×10 | mostly transparent groove ends / green capsule tile / green pill |
| eqbar / audiothumb_up / hover / down | 7×132 / 7×16 | green vertical EQ track / green, blue, dark-blue thumbs |
| balancebar / balancethumb (+ hover, down) | 189×7 / 16×7 | green horizontal track / thumb (also the **Reset button**) |

Mapping images: the sidebar and close groups' maps have a magenta (#FF00FF) background that no element claims; the transport map has a slate (#313C44) background.

## 3. States & modes

Globals (js:5-12): `visPane=0, vidPane=1, plPane=2, eqPane=3, currentPane=0, vidIsRunning=false, update=false`.

### 3.1 Panes — `SetPane(newPane)` (js:48-121)

Exactly one of `visEffects` / `vid` / `sPl`+`pl` / `sEq` is visible, switched **instantly** (no animation). Each branch also rewrites the sidebar tooltips from the string table:

| pane | shows | bgVis tip | bgPl tip | bgEq tip | bgVid |
|---|---|---|---|---|---|
| visPane (52-62) | visEffects | `xVis.toolTip` "Next visualization" | "Playlist" | "Graphic equalizer" | tip "" |
| vidPane (63-75) | vid | "" | "Playlist" | "Graphic equalizer" | tip "", **disabled** |
| plPane (76-96) | sPl + pl | `xVis.value` "Return to visualization" (or "" while video runs) | `xPl.value` "Close playlist" | "Graphic equalizer" | tip "" (or "Return to video" + enabled while video runs) |
| eqPane (97-117) | sEq | "Return to visualization" (or "") | "Playlist" | `xEq.value` "Close graphic equalizer" | as plPane |

`OnLoad()` (js:14-23): column resize modes for `pl`, `SetPane(visPane)`, `vidIsRunning = (openState==osMediaOpen && ImageSourceWidth>0)`, then `StartVideo()` or `EndVideo()`, then `UpdateMetadata(false)`.

### 3.2 Sidebar actions (wms:57-77)

- **Playlist** `bgPl` (#00FF00): `SetPane(currentPane==plPane ? (vidIsRunning ? vidPane : visPane) : plPane)` — a toggle.
- **Visualization** `bgVis` (#FF0000): `if(currentPane==visPane) visEffects.next(); else SetPane(visPane);` — the first click returns to the visualization, then every click is the next preset.
- **Equalizer** `bgEq` (#FFFF00): same toggle as the playlist, with `eqPane`.
- **Video** `bgVid` (#0000FF): `if(currentPane!=vidPane) SetPane(vidPane);` — see §8.2: it can never be clicked.

### 3.3 Video

`StartVideo()` (js:25-33): `vidIsRunning = bgVid.enabled = true`, `bgVis.enabled = false`, `SetPane(vidPane)`. `EndVideo()` (js:35-46): the reverse, and back to `visPane` if the video pane was up. While video runs the asterisk is drawn from `sidebar_disabled.bmp` (greyed) and takes no clicks.

### 3.4 Metadata rotation — `UpdateMetadata(status)` (js:123-131)

```js
if(player.openState==osMediaOpen) {
    update = status ? true : !update;
    metadata.value = (update ? player.status : player.currentMedia.name);
}
```

- The **view timer** calls `UpdateMetadata(false)` every **6 s** (wms:16-17): the LCD flips between the play status ("Playing") and the track name.
- Every **play-state change** calls `UpdateMetadata(true)` (wms:21): the LCD shows the new status at once and the rotation continues from there (the next 6 s tick shows the name). The timer is not restarted, so the status stays up for anything between 0 and 6 s.
- `metadata.value` is a snapshot, not a binding: the text doesn't follow later status changes until the next call.
- Nothing is shown before media is open (the text starts empty).

## 4. Intro / outro & animations

None. No timers besides the 6 s metadata flip, no moves, fades, GIFs or sounds.

## 5. Sounds

None.

## 6. Controls map

| control | element (wms) | pos | hit area | action | images | tooltip |
|---|---|---|---|---|---|---|
| Close | buttonelement #FF0000 (41-45) | 346,162 | map top circle (13..42 × 1..30) | `view.close()` | closeminimizebtnset_default / hover / down | "Close" |
| Return to Full Mode | buttonelement #FFFF00 (36-40) | 346,162 | middle circle | `view.returnToMediaCenter()` | | "Return to Full Mode" |
| Minimize | buttonelement #00FF00 (31-35) | 346,162 | bottom circle | `view.minimize()` | | "Minimize" |
| Next visualization | `bgVis` #FF0000 (62-66) | 9,162 | top circle | §3.2 | sidebar_default / hover / down / disabled | §3.1 |
| Equalizer | `bgEq` #FFFF00 (67-71) | | middle circle | §3.2 | | wms says "Audio Settings", §3.1 overrides |
| Playlist | `bgPl` #00FF00 (57-61) | | bottom circle | §3.2 | | §3.1 |
| Video | `bgVid` #0000FF (72-77) | | **none** | §3.2 | | "Switch to Video" |
| Play | `<playelement>` #0000FF (119-122) | 56,277 | the disc (0..51 × 2..62 of the map) | `controls.play()`; enabled when play is available | transportbtns_default / hover / down (no disabled sheet) | "Play" |
| Stop | `<stopelement>` #FF00FF (125-126) | | the crescent on the disc's right | `controls.stop()` | | "Stop" |
| Previous | `<prevelement>` #FF0000 (115-116) | | left pill | `controls.previous()` | | "Previous" |
| Next | `<nextelement>` #00FF00 (117-118) | | right pill | `controls.next()` | | "Next" |
| (Pause element) | `<pauseelement>` #FFFF00 (123-124) | | **none** (the map has no yellow) | – | | |
| Pause | `<pausebutton>` (129-139), zIndex 2 | 57,280 | 50×60, clipped by its own magenta (`clippingImage`) | `controls.pause()`; `visible="wmpenabled:player.controls.pause"` | pause_01_df / 02_rv / 03_dwn / 04_dis | "Pause" |
| Mute | `<mutebutton>` (141-146) | 255,289 | 18×18 | sticky, `settings.mute = down` | soundOn_up / soundOn_hover / MuteOn_down | "Mute" / "Sound" |
| Volume | `<volumeSlider>` (148-154) | 277,287 | 55×21, borderSize 8 | volume 0..100, un-mutes | VolumeSliderBar / volumethumb | "Volume" |
| Seek | `<seekSlider>` (96-105) | 157,267 | 170×10, borderSize 4, tiled | seeks on release | seek / seek_fill (`useForegroundProgress="false"`: the fill grows to the thumb) / seek_thumb | "Seek" |
| Elapsed | `<currentPositionText>` (89-94) | 65,243 w47 | – | `currentPositionString`, right-justified | | |
| Status / name | `metadata` (81-87) | 136,241 w140, centred | – | §3.4 | #003300, 8 pt | full text when truncated |
| Screen | `visEffects` (156-163) | 75,36 | 250×188 | **no click action** | | |

**Equalizer pane** `sEq` (wms:187-379; positions relative to `sEq` at 103,5):

| control | element | rel pos | notes |
|---|---|---|---|
| "Graphic Equalizer" | text (208-213) | 5,35 | #999999 7 pt |
| "Reset" | text (214-220) | 120,35 w52, right-justified | #999999 7 pt; just a label |
| Reset | `<button>` (221-229) | 174,38 | **the balance thumb used as a button** (balancethumb / _HOVER / _DOWN); `eq.reset()`; "Reset equalizer settings" |
| Bands 1–10 | `<slider id="eq1..eq10">` (230-378) | eq1 at 5,50; `left="jscript:eqN-1.left+20;"`, `top="jscript:eq1.top;"` → x 5,25,…,185 | vertical, EQBar.bmp 7×132 (size from the image), AudioThumb_UP / HOVER / DOWN, borderSize 8, −14..14, bound two-way to `eq.gainLevelN`; tooltip "Graphic equalizer control" |
| "Balance" | text (192-197) | 5,190 | #999999 7 pt |
| Balance | `<balanceSlider>` (198-207), zIndex 1 | 5,205 | BalanceBar.bmp 189×7, balancethumb + hover + down, borderSize 7, −100..100 |

**Playlist pane** `sPl`/`pl` (wms:170-186): black background, #CCCCCC text, `fontSize="7" fontType="Tahoma"`, `columnsVisible="false"`, columns `name=Name;Duration=Time`, drop-down visible.

Mapping-image semantics: a buttongroup paints, for each element, only that element's mapped pixels from the sheet for its state; unclaimed map colours are neither drawn nor clickable (`showBackground` defaults to false). The shell art in background.bmp already shows every button at rest.

## 7. Media features

- **Visualization** on the 250×188 screen, two-way bound to `mediacenter.effectType/effectPreset` (wms:158-161), so the choice is global and persists. Changed only by the asterisk (next preset).
- **Playlist** pane (itemsPlaylist with drop-down) and **graphic equalizer** pane (10 bands with spline tension, balance, reset).
- **Seek** with a growing green fill; **volume** + **mute**; elapsed time; status/name rotation.
- **Video** in the screen (`vid`), switched in automatically by `OnVideoStart`.

## 8. Easter eggs & hidden behaviours (exhaustive)

No key handlers, click counts, random behaviour, preferences or secret URLs. Hidden or quirky behaviour:

1. **The LCD flips every 6 seconds** between the play status and the track name (`UpdateMetadata`, js:123-131, wms:16-17, 21). A play-state change shows the status straight away; the flip keeps its 6 s rhythm.
2. **A video button nobody can press.** `bgVid` ("Switch to Video", #0000FF, wms:72-77) has no pixels in `sidebar_map.bmp` (its colours are only magenta, red, yellow and green), and the sidebar art has no fourth button. The script still enables it and gives it the "Return to video" tooltip while a video runs (js:80-82, 101-103); it can never be hovered or clicked. Getting back to the video goes through the playlist / equalizer toggles instead.
3. **A pause element without a home.** The transport group declares `<pauseelement mappingColor="#FFFF00">` (wms:123-124) but `transportbtns_map.bmp` has no yellow, so pausing is done by the separate `<pausebutton>`: a 50×60 crescent showing the disc's "▶/‖" half that **appears over the play disc only while pause is available** (wms:129-139), with the ‖ glowing blue on hover and green when pressed.
4. **The Reset button is a balance thumb**: the reset control in the equalizer is `balancethumb.bmp` and its hover/down images re-used as a button (wms:221-229), sitting after a right-aligned "Reset" label. It resets the bands only (`eq.reset()`), not the balance.
5. **Spline tension.** `<equalizerSettings id="eq" enableSplineTension="true"/>` (wms:191): with spline tension on (tension 3 by default) **dragging one band drags its neighbours** in a smooth curve. Because `equalizerSettings` is one global object, loading the skin also switches spline tension on for every other skin.
6. **Tooltip that never shows.** `bgEq`'s `upToolTip="Audio Settings"` (wms:68) is overwritten by `OnLoad → SetPane(visPane)` with "Graphic equalizer" before anyone can hover it.
7. **The asterisk changes meaning**: "Next visualization" on the visualization pane, "Return to visualization" on the others (and "" while a video runs).
8. **Unused art** (all from the importer's report, checked against the script: no image name is built at run time):
   - `closeminimizebtnset_disabled.bmp` (greyed ×/⧉/–): never wired (the group has no `disabledImage`).
   - `transportbtns_disabled.bmp` (greyed transport): never wired, so disabled transport buttons simply look normal and ignore clicks.
   - `muteon_up_btn.bmp`, `muteon_hover_btn.bmp`: the muted speaker at rest (blue) and on hover (yellow). The mute button only names `downImage="MuteOn_down_btn.bmp"`, and a sticky button that is down shows `hoverDownImage → downImage`, so **while muted the speaker stays dark yellow** whether or not you hover it.
   - `soundon_down_btn.bmp`: the speaker-with-waves pressed state, superseded by MuteOn_down.
9. **Invalid `fontType` attributes** (wms:85, 92, 178, 195, 211, 218): WMP's attribute is `fontFace`, so every text uses the default face (Tahoma anyway).
10. **`sEq` starts visible**: it is the only pane without `visible="false"` (wms:187-190); `OnLoad` hides it immediately.
11. **Working title**: the files are `professional.wms` / `professional.js`.

## 9. Runtime requirements

- `player.openState`, `player.status`, `player.currentMedia.name`, `ImageSourceWidth`, controls availability (play/pause/stop/prev/next), `currentPositionString`, `currentPosition`, duration, `settings.volume/mute/balance`.
- `mediacenter.effectType/effectPreset` (two-way, with `_onchange` handlers).
- `view.minimize()`, `view.close()`, `view.returnToMediaCenter()`; view timer with an `onTimer` handler; `playState_onchange` on `<player>`.
- Element `visible`, `enabled`, `tabStop`, `upToolTip` on buttonelements; hidden TEXT `toolTip`/`value` read as strings.
- `jscript:` attribute expressions referencing earlier sliders (`eq1.left+20`), evaluated in document order.
- `eq.gainLevel1..10` (two-way), `eq.reset()`, `enableSplineTension`.
- Built-in elements: `<seekSlider>`, `<volumeSlider>`, `<balanceSlider>`, `<mutebutton>`, `<pausebutton>`, `<currentPositionText>`, `<itemsPlaylist>`, `<playelement>` / `<stopelement>` / `<prevelement>` / `<nextelement>` / `<pauseelement>` (semantics as in `cerulean.md` §9).
- Slider `tiled` + `borderSize`: the first and last `borderSize` pixels of a tiled image are caps, the middle repeats (the seek fill is a 10×10 tile that becomes a rounded capsule of any length).

## 10. Web-port notes

- Single 400×364 view; panes switch instantly, so the compact layout needs nothing special.
- Music plays as audio: leave out `vid`; `vidIsRunning` stays false, so the asterisk is never greyed and `bgVid` stays disabled (and unreachable anyway).
- Draw button groups with `showBackground=false` semantics (only mapped regions), otherwise the transport's slate map background would paint the sheet's corners.
- The playlist pane is the library browser (album drop-down + tracks), in the skin's black/#CCCCCC.
- Spline tension needs a coupling curve (WMP never published it); store `enableSplineTension` in the shared EQ state.

## Port notes

Hand-ported to `components/skins/windows-classic/` (2026-12-01): `index.tsx` (window), `main-view.tsx` (the view and professional.js, function for function), `extras.tsx` (local kit gaps, shared with the da-vinci, claw and aquarium ports).

Album window: `album-view.tsx`, built from background.bmp (one-pixel profiles of the silver bezel's top and sides, stretched, mitred and rounded; the green LCD strip carrying the album title; the screen's black) with the close knob from the close / restore / minimize pod on the right bezel; 320x300, resizable, right of the player (under it on phones), opened by clicking the LCD text.

**Ported**
- The shell with its window shape; close / return to full mode / minimize; the sidebar with `SetPane` (instant pane switches and the string-table tooltips); transport with the separate pause crescent; mute; volume (un-mutes); seek with the green capsule fill (4 px caps, middle tile repeated, pulled along by the thumb); elapsed time; the LCD text.
- Panes: visualization (app-wide preset, no click action), playlist (the music library, black / #CCCCCC, Tahoma 7 pt) and the graphic equalizer (ten bands, balance, the balance-thumb Reset button).
- Button groups paint only their mapped regions (`MappedGroup`), as WMP's default `showBackground="false"` does.

**Easter eggs / hidden behaviours implemented**
1. The LCD flips between the play status and the track name every 6 s; any play-state change shows the status at once without restarting the 6 s rhythm. Trigger: just watch the LCD, or press play/pause/stop.
2. Spline tension: dragging an EQ band pulls its neighbours along (tension 3; WMP's real curve is unknown, so neighbours follow with a linear fall-off, ±2 bands). Loading the skin switches the shared `eqEnableSplineTension` setting on, as the global `equalizerSettings` did.
3. The unpressable "Switch to Video" button: declared, given tooltips, but it has no map pixels, so it is neither drawn nor clickable (as in WMP).
4. The pause crescent appears over the play disc only while playing; its magenta part is click-through (clippingImage), so the stop crescent next to it still works.
5. The Reset button is the balance thumb; it resets the bands only.
6. The asterisk's double role (next visualization / return to visualization) and the never-seen "Audio Settings" tooltip.
7. The mute button keeps the dark-yellow muted speaker under the mouse (no hoverDownImage), leaving `muteon_up` / `muteon_hover` unused as in WMP.

**Deviations**
- No video: `vid` and `StartVideo` / `EndVideo` are left out; the asterisk is therefore never greyed.
- The seek and position texts read the YouTube player's position; the seek tooltip is WMP's "Seek".
- The playlist shows the kit's header and footer rows (WMP had `columnsVisible="false"`); columns are Title and Length.
- The pause button's click shape is computed at run time from the pause image's opaque pixels (`useOpaqueRegion`), so for the first few milliseconds after load its whole box takes clicks.

**Kit gaps worked around** (`extras.tsx`): `MappedGroup`, `WmpSlider` / `CapStrip` (tiled caps, foreground slide / reveal, pressed thumb, vertical), `WmpText` (ellipsis + tooltip, underline, click), `useOpaqueRegion` (clippingImage), `useSplineTension` / `coupledGains` / `enableSplineTension`. `writeGains` is imported from `age-of-kings/extras.tsx`.

**Verified in the browser**: panes and tooltips, EQ coupling (dragging band 3 to +10 gave 1, 6, 10, 6, 1), reset, the pause crescent while playing and the stop crescent through it, mute, the LCD flip. **Not verified**: keyboard focus order.

### Kit migration

Phase 2 (2026-12-01): `extras.tsx` is gone; this supersedes the "Kit gaps worked around" list above.
- `MappedGroup` → kit `ButtonGroup` (its default `showBackground={false}` paints the sheet only inside the elements' regions, exactly as MappedGroup did).
- `WmpSlider` / `CapStrip` → kit `WmpSlider` with `snap="start" thumbSize="base" tiled="caps" foregroundWhenDisabled={false}` (the `SLIDER` preset in `main-view.tsx`). No call site here has a vertical foreground, so the kit's bottom anchoring of non-tiled vertical foregrounds (the old code anchored at the top) never applies.
- `WmpText` → kit `WmpText`; `useOpaqueRegion` → kit `components/wmp/clip`; `useSplineTension` / `coupledGains` / `enableSplineTension` and `writeGains` → kit `components/wmp/equalizer` (same preference keys, clamp and curve).
- da-vinci, claw and aquarium, which imported `MappedGroup` / `WmpSlider` / `WmpText` from here, now import the kit directly (each with the same `SLIDER` preset), so no re-exports were kept.
- Verified in the browser: seek capsule fill (4 px caps, 2 px middle tiles) and drag, no fill while disabled, EQ coupling (band 5 dragged to +10 gave 1, 6, 10, 6, 1; ArrowDown then 1, 5, 9, 5, 1), balance keys, the pause crescent's opaque-region clip, sidebar panes, no console errors.
