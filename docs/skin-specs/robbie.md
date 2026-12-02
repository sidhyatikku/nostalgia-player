# Robbie (WMP 7 skin) — implementation spec

> Research notes written on 2026-12-02 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/robbie/source/` (`robbie.wms`, 617 lines; `robbie.js`, 312 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `robbie.wmz` (61 images: 25 BMPs, 36 GIFs of which 10 are animated; the .wms and one .js). No sounds, no cursors, no hotkeys, no timers.

---

## 1. Identity

| Field | Value |
|---|---|
| theme id | `Robbie Williams` (wms:13) |
| author | `Hypnosis ::: www.hypnosismedia.com` (wms:14); header comment: art **Dave Wild**, programming **Rob Curle**, Oct 2000 (wms:1-11, js:1-9) |
| copyright | `Hypnosis 2000© All rights reserved.` |
| authorVersion | 1.1 (the button GIFs and `inner_head.bmp` are dated 16 Feb 2001, the .wms 2 Apr 2001; the head art Oct 2000) |
| currentViewID | `Robbie` |
| scriptFile | `robbie.js;res://wmploc.dll/RT_TEXT/#132;` (wms:23) |
| view events | `onLoad="JScript:init();"`, `onClose="JScript:savePreferences();"` (wms:24-25) |
| player events | `PlayState_onchange="playStateChange();"`, `OpenState_onchange="openStateChange();"` (wms:27-30) |

A WMP 7 promotional skin for Robbie Williams (the RW button links to robbiewilliams.com). **One view**, `Robbie`, 673×419, `backgroundColor="none"`, no title bar, not resizable. The view has no background of its own: the window is only the head and whatever has slid out of it.

Element tree (abs = view coordinates with everything closed):

| id | parent | rel pos | abs | size | z | notes |
|---|---|---|---|---|---|---|
| `right_ear` | view | 211,0 | 211,0 | 238×419 | 50 | `robbie_ear_right.bmp`, key #FF0000, `onEndMove="setRightEarState()"` (wms:491-498) |
| `screen` | right_ear | 0,85 | 211,85 | 204×184 | **40** | `screen.bmp` (key #FF0000, none present). z 40 < its parent's 50, so it draws **under** the ear picture (wms:500-505) |
| `left_ear` | view | 190,0 | 190,0 | 204×419 | 60 | `robbie_ear_left.bmp`, key #FF0000, `onEndMove="showPlaylist()"` (wms:221-228) |
| `eq_pl` | left_ear | 34,67 | 224,67 | 170×223 | 61 | `eq_playlist.bmp` (wms:248-253) |
| `controls` | view | 299,20 | 299,20 | 40×396 | 80 | `inner_head.bmp`, the control panel inside the head (wms:33-39) |
| `left_door` | view | 224,0 | 224,0 | 95×419 | 100 | `robbie_head_left.bmp`, `clippingColor="#FF0000"` (wms:129-135) |
| `right_door` | view | 319,0 | 319,0 | 96×419 | 110 | `robbie_head_right.bmp`, `clippingColor="#FF0000"` (wms:162-168) |

## 2. Look

A photographic head of a shouting man, face painted with the **St George's cross** (England football colours): white face, red stripe down the nose and across the eyes, dark hair. The head is split down the middle into two "doors". Behind them, a 40-px black-and-red **control panel** with chrome pill buttons. Each **ear** is the front of a sliding drawer: the left ear pulls out a brushed-steel **equalizer / playlist** plate, the right ear a chrome-bezelled **screen** (visualization, repeat / shuffle, title, time, seek). The window controls are three hand-drawn boxes ("_ □ X") on the forehead. Hovering an eye turns **both eyes demon-red**, and they stay red while the head is open.

Buttons: dark chrome pills with grey icons; hover = an animated GIF (4 frames, 0 cs, looping) with the icon in **orange #F39200** and a pulsing glow. Screen and EQ buttons: grey metal, orange on hover (repeat / shuffle: orange when on).

Colour keys:

| Key | Where | Effect |
|---|---|---|
| #FF0000 | `clippingColor` of both doors; `transparencyColor` of both ears, `eq_pl`, `screen` and all panel buttons; `playback_slider` | the doors' outline (clipped and click-through), the ears' outline; the buttons and panels contain no pure red, so nothing else is keyed |
| #0000FF | both eye subviews and eye buttons | the almond eye shape |
| #FF00FF | volume and EQ sliders | the EQ thumb (9×7) and volume thumb (3×3) are **entirely** magenta: invisible thumbs. The volume art (`vol_*.bmp`) uses #FF0000 for its matte instead, outside the ear's silhouette, where WMP cut the window away (the importer keys it via `extraKeys`) |

Texts:

| id | font | colour | notes |
|---|---|---|---|
| `media_name` | Arial 7 pt, smoothing | #FFFFFF | `enabled="false"`, left, 84 wide; set by script (§3.4) |
| `time` | Arial 7 pt | #FFFFFF | `enabled="false"`, centred, 46 wide, `currentPositionString` |
| `eq_curpreset` | Verdana 6 pt | #000000 | centred, 62 wide, `equal.currentPresetTitle`, scrolls only when too wide |
| playlist | (system font) | #7C8296 on #000000, playing #F69700, disabled #C0C0C0 | `columnsVisible="false"`, `dropDownVisible="true"`, columns Name / Time |

## 3. States & modes

robbie.js globals (js:12-14): `bDoorsOpen`, `bLeftEarOpen`, `bRightEarOpen`, all false. Three independent drawers; the doors offset the ears' positions.

### 3.1 Positions

| | doors closed | doors open |
|---|---|---|
| `left_door.left` | 224 | 204 |
| `right_door.left` | 319 | 339 |
| `left_ear.left`, ear shut / out | 190 / 20 | 170 / 0 |
| `right_ear.left`, ear shut / out | 211 / 415 | 231 / 435 |

The control panel (299-339) is exactly the 40-px gap the doors open. With everything out the view is used edge to edge (left ear art at 0, right ear art ends at 667).

### 3.2 The doors: `moveDoors()` (js:55-105)

Bound to both eye buttons (`operateDoorsL` / `operateDoorsR`, sticky, `cursor="hand"`). **No animation**: each half and each ear jumps 20 px (direct `.left` assignments), ears to the position for their current state (table above). Sets both eyes' `downToolTip` ("Close Control Panel" when opening, "Open Control Panel" when closing) and `down` (true when open), flips `bDoorsOpen`, then `enableMidControls()`.

`enableMidControls()` (js:107-120): `open.enabled = bDoorsOpen`, then **`hypnosis.enabled = bDoorsOpen` throws**: there is no element `hypnosis` (§8.1). WMP swallows the error, so `play`, `pause`, `stop`, `RW`, `next`, `prev`, `vis` and `PL` are never disabled. Only `open` follows the doors.

### 3.3 The ears

`moveLeftEar()` (js:176-204), from `PL` and `eq_close`: `left_ear.moveTo(target, 0, 500)` to the shut / out position for the current door state, **flipping `bLeftEarOpen` at once**; when closing it also calls `showPlaylist()` straight away (the playlist vanishes before the plate slides in). Sets `PL.upTooltip` to "Close Playlist / Equalizer" / "Open Playlist / Equalizer", then `enableLeftControls()` (js:122-141: the ten EQ sliders, `eq_close`, preset ‹ ›, the preset text, reset and the playlist get `enabled = bLeftEarOpen`). `onEndMove` → `showPlaylist()` (js:304-311): `pl_view.visible = bLeftEarOpen`.

`moveRightEar()` (js:207-230), from `vis` and `close_screen`: decides by the **old** `bRightEarOpen`; when closing it first hides `visavid`, `video` and `effects`; `right_ear.moveTo(target, 0, 500)`; sets `vis.upTooltip` "Close Visualization / Video" / "Open Visualization / Video". It does **not** touch `bRightEarOpen`: `onEndMove` → `setRightEarState()` (js:261-272) sets it from where the ear ended up (`left == 435 || left == 415`), then `showVisuals()` (js:292-302: `visavid` and `effects` visible, `video` only for video media) and `enableRightControls()` (js:143-157: `visavid`, `close_screen`, `repeat`, `shuffle`, `playback_slider` enabled = `bRightEarOpen`; `repeat.down = true` if loop mode is on, `shuffle.down = true` if shuffle is on; never sets them false).

So the visualization appears only once the screen has finished sliding out, and disappears before it slides back.

### 3.4 Player events

`playStateChange()` (js:242-258): if playing / buffering / waiting / connecting and the media has video and the right ear is shut → `moveRightEar()`. Then `media_name.value` = `currentMedia.name`, `scrolling = true` while playing; `player.status`, `scrolling = false` otherwise. The value is assigned, not bound: the status text only changes at play-state changes. Its `textwidth_onchange` (`scrolling = textwidth > width`) runs first and is overwritten, so **the name scrolls all the time while playing, even when it fits**.

`openStateChange()` (js:233-240): on MediaOpen with the right ear out, `video.visible` = has video, `effects.visible` = the opposite.

`showVideo()` (js:275-289, the video's `onVideoStart`): opens the doors and the right ear for a video. `onVideoEnd` → `showVisuals()`.

### 3.5 Preferences and `init()` (js:17-42)

`savePreferences()` (onClose, js:44-52) stores `DoorsOpen`, `LeftOpen`, `RightOpen` (the booleans, compared later with `'True'`), `Repeat` / `Shuffle` (`getMode`) and `mediacenter.effectType` / `effectPreset`.

`init()` reads them back in order, and stops at the first error:

1. `DoorsOpen == 'True'` → `moveDoors()` → `enableMidControls()` throws: **init ends here**, so a head saved open comes back open with both ears shut.
2. `LeftOpen` / `RightOpen` → `moveLeftEar()` / `moveRightEar()`: the ears slide out over 500 ms on load.
3. `Repeat` / `Shuffle == 'True'` → `player.settings.setMode('loop', down)`: `down` is undefined in a script function → throws, init ends (harmless: WMP keeps loop / shuffle itself).
4. `effects.currentEffectType / currentPreset = mediacenter.*`.
5. `enableLeftControls()`, then `enableMidControls()` throws. **`enableRightControls()` and `playStateChange()` never run at load**: the right ear's controls stay enabled and `media_name` stays empty until the first play-state change.

Boolean stringification by `savePreference` is not settled (docs/wmp-engine-semantics.md B.17 #6); the author's `== 'True'` suggests WMP wrote "True" / "False", and the port assumes so.

## 4. Intro/outro & animations

| What | Timing |
|---|---|
| Ear drawers | `moveTo(x, 0, 500)`: linear, 500 ms (left ear 170 px, right ear 204 px) |
| Doors and the ears riding with them | instant 20 px jumps |
| Visualization | appears at the right ear's onEndMove (500 ms), hides at once on close |
| Playlist | appears at the left ear's onEndMove, hides at once on close |
| Button hovers (`open`, `play`, `pause`, `stop`, `RW`, `next`, `prev`, `vis`, `PL`, unused `eq`) | 4 frames × 0 cs, loop forever: WMP's minimum 3 ticks ≈ 46.9 ms per frame, 187.5 ms per cycle (the importer stores 100 ms) |
| `media_name`, `eq_curpreset` marquees | `scrollingAmount="3"`, `scrollingDelay="6"`: below WMP's 30 ms minimum, so the default 85 ms: 3 px every 85 ms |

No intro: on load the head is closed, unless `init()` restores a drawer (§3.5), which slides out in 500 ms.

## 5. Sounds

None.

## 6. Controls map (absolute coordinates, everything closed)

**Control panel** (`controls` at 299,20; all `transparencyColor="#FF0000"`, hover GIFs, no down images; abs y = 20 + rel):

| id | rel | size | images | tooltip | action |
|---|---|---|---|---|---|
| `open` | 0,22 | 40×37 | open.gif / open_over.gif | "Open File" | `player.URL = theme.openDialog('FILE_OPEN','FILES_ALL')`; enabled only with the doors open |
| `play` (playbutton) | 0,87 | 40×26 | play / play_over | Play | play; `wmpenabled` |
| `pause` (pausebutton, z 113) | 0,87 | 40×26 | pause / pause_over | Pause | pause; `visible="wmpenabled:player.controls.pause"`: covers play while playing |
| `stop` | 0,117 | 40×24 | stop / stop_over | Stop | stop |
| `RW` | 8,165 | 23×23 | rw / rw_over (the "RW" logo, lighting up white) | "www.robbiewilliams.com" | `player.launchURL('http://www.robbiewilliams.com')`, hand cursor |
| `next` | 0,215 | 40×26 | next / next_over | Next | next (above prev) |
| `prev` | 0,245 | 40×25 | prev / prev_over | Previous | previous |
| `vis` | 0,301 | 40×35 | vis / vis_over (✱) | "Open Visualization / Video" | `moveRightEar()` |
| `PL` | 0,340 | 40×33 | pl / pl_over (page icon) | "Open Playlist" | `moveLeftEar()` |

**Doors**: `left_eye` subview at 22,201 (abs 246,201), 42×14; `right_eye` at 26,197 (abs 345,197), 41×17. Each holds a sticky button of its own size, image `*_eye.bmp`, hover `*_eye_h.bmp` (red, glowing), no down image, `downToolTip` only, `cursor="hand"`, `onClick="moveDoors()"`, `onMouseOver="eyesOver()"`, `onMouseOut="eyesOut()"`.

**Window buttons**: buttongroup on `right_door` at 12,113 (abs 331,113), 75×23, `close.bmp` / hover `close_over.bmp` (the boxes inked darker), map `close_map.bmp`, `cursor="system"`: #FF00FF "Minimize" → `view.minimize()`; #00FFFF "Maximize" → `view.returnToMediaCenter()`; #FFCC00 "Close" → `view.close()`.

**Left ear** (`left_ear` at 190,0):

| id | rel | abs | size | notes |
|---|---|---|---|---|
| `vol` | 0,193 | 190,193 | 26×71 | vertical slider on the ear itself, 0-100, `slide="false"`, `tiled="false"`, `borderSize="0"`: `vol_empty.bmp` (gold bars), foreground `vol_full.bmp` (silver bars) revealed from the bottom, `foregroundHoverImage="vol_over.bmp"` (amber bars while hovered), invisible thumb. `value_onchange` sets only the volume (no un-mute). No tooltip |
| `eq1`..`eq10` | eq_pl 15+15i, 15 | 239+15i, 82 | 9×67 | vertical, −20..20 bound to `equal.gainLevelN`, `eq_empty.bmp` / foreground `eq_full.bmp` (orange LED ladder) revealed from the bottom, invisible thumb, no tooltips |
| `eq_close` | eq_pl 9,89 | 233,156 | 18×18 | eq_close / _over | "Close" → `moveLeftEar()` |
| `preset_prev` | eq_pl 27,89 | 251,156 | 14×14 | eq_back / _over | "Previous Preset" → `equal.previousPreset()` |
| `eq_curpreset` | eq_pl 45,92 | 269,159 | 62×8 | text (§2) |
| `preset_next` | eq_pl 111,89 | 335,156 | 15×14 | eq_next / _over | "Next Preset" → `equal.nextPreset()` |
| `eq_reset` | eq_pl 125,89 | 349,156 | 38×14 | eq_reset / _over | `uptooltip="Click to reset"` **and** `upTooltip="Reset Equalizer"` (the same attribute twice; the later one wins) → `equal.reset()` |
| `pl_view` / `playlist` | eq_pl 14,114 | 238,181 | 145×90 | hidden until the ear is out (§3.3) |

**Right ear** (`right_ear` at 211,0; `screen` at 0,85):

| id | screen rel | abs | size | notes |
|---|---|---|---|---|
| `visavid` | 4,12 | 215,97 | 175×144 | black subview, hidden until the ear is out; holds `effects` (click: `effects.next()`; double-click: `visEffects.settings()`, §8) and `video` |
| `close_screen` | 179,70 | 390,155 | 22×20 | screen_close / _over | "Close" → `moveRightEar()` |
| `repeat` | 179,117 | 390,202 | 22×18 | sticky; screen_repeat / down screen_repeat_over (orange), no hover | up "Repeat mode ON", down "Reapeat mode OFF" (sic); `down` from `getMode('loop')` at load; `setMode('loop', down)` |
| `shuffle` | 179,138 | 390,223 | 22×18 | same with screen_shuffle | "Shuffle mode ON" / "Shuffle mode OFF" |
| `media_name` | 8,161 | 219,246 | 84×12 | §3.4 |
| `time` | 130,161 | 341,246 | 46×12 | currentPositionString |
| `playback_slider` | 4,176 | 215,261 | 178×7 | `playback_track.bmp` (its top and bottom rows are the #FF0000 key), thumb `playback_slider.bmp` / hover `_over` (orange), `borderSize="7"`, tooltip "Seek", seeks on drag end |

## 7. Media features

- **Playlist**: one `<playlist>` in the left drawer, black with blue-grey items and an orange playing item, drop-down on, no column headers.
- **Equalizer**: ten vertical bands (±20), preset ‹ name ›, reset. `<equalizerSettings id="equal" enable="true">`: `enable` is not an EQUALIZERSETTINGS attribute.
- **Visualization**: windowless `effects` in the screen, global `mediacenter` preset, click = next preset.
- **Video**: a stretched `video` in the same screen; a video opens the head and the screen by itself (`showVideo()`, `playStateChange()`).
- **Metadata**: the track name (playing) or status on the screen, and the elapsed time.

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **The ghost `hypnosis` button.** `enableMidControls()` disables a control called `hypnosis` that no longer exists. In v1.1 the panel was redrawn (Feb 2001) and the RW button took the slot of what was presumably a Hypnosis logo link; the script kept the line. Its error means only `open` is ever disabled, and it ends `init()` on every load (§3.5). The function's own comment: "couldn't seem to disable groups of control... say a complete subview".
2. **Demon eyes.** `eyesOver()` / `eyesOut()` (js:160-173) set *both* sticky eye buttons down while either is hovered (head closed), and `moveDoors()` keeps them down while the head is open, so both eyes glow red together, and stay red while the panel is out. The trick also makes the eyes' only tooltip, a `downToolTip`, appear on hover: "Open Control Panel" / "Close Control Panel".
3. **The head splits without animating**: the halves jump 20 px apart, and any open ear jumps with them.
4. **A saved open head forgets the ears**: closing the skin with the head and ears open brings back the head open and the ears shut (§3.5 step 1). With the head saved shut, saved ears slide out on load.
5. **The two ears keep their state differently.** The left ear flips its flag when it starts moving, the right ear only when it stops (`setRightEarState()` reads its final `left`). So clicking ✱ again during the screen's slide re-issues the same move instead of reversing it (the left drawer reverses mid-slide), and opening or closing the head mid-slide puts the screen back where its old state belongs; if that `.left` assignment cancels the running move (as in the port), the slide is undone (an opening screen stays shut, a closing one stays open).
6. **The equalizer empties as it closes**: disabled sliders draw no foreground, and `enableLeftControls()` runs at the start of the slide.
7. **The name never stops scrolling while playing**, even when short; otherwise the screen shows the status at the last play-state change (and nothing at all until the first one, §3.5).
8. **Double-click on the visualization** was meant to open its settings (`visEffects.settings()`), but the element is called `effects`: the double-click does nothing beyond the first click's next preset.
9. **Tooltips**: the playlist button says "Open Playlist" until first used, then "Open / Close Playlist / Equalizer"; "Reapeat mode OFF"; the □ box is "Maximize" and returns to full mode; `eq_reset` declares two tooltips.
10. **RW** in the panel is Robbie Williams' logo and links to www.robbiewilliams.com.
11. **Repeat / shuffle restore** throws (`down` undefined in `init()`), harmless because WMP keeps both modes.
12. **The volume is the ear**: the bars on the left ear's lobe are the volume slider; they turn amber under the mouse.
13. **Unused art** (no reference in the .wms or .js, which build no file names):
    - `eq.gif` / `eq_over.gif` (40×36, bar-graph icon, same style as the panel buttons): a separate Equalizer button for the panel, dropped when `PL` became "Playlist / Equalizer" (Oct 2000 art; there is no slot for it in the Feb 2001 `inner_head.bmp`).
    - `screen_last.gif` / `screen_last_over.gif` (◀) and `screen_next.gif` / `screen_next_over.gif` (▶), 19×20/21, grey with orange hover like the screen's other buttons: previous / next buttons for the screen's side column, dropped when `screen.bmp` was redrawn (Jan 2001) with only three slots (close, repeat, shuffle); clicking the visualization took over "next".

## 9. Runtime requirements

- `useMover` (moveTo with timer-driven onEndMove, `jump` for `.left =`, `current()` for `setRightEarState`).
- `ImageButton` (sticky `isDown`, `downTooltip`), `ButtonGroup` with the hit map, `WmpSlider` (vertical revealed foregrounds, hover foreground, invisible thumbs, `borderSize`, no foreground while disabled), `MiniPlaylist`, `Visualizer` + `useVisPreset`, `useEqualizer`, `zeroCs`.
- Prefs `DoorsOpen`, `LeftOpen`, `RightOpen`, `Repeat`, `Shuffle` through the kit's preference store.
- Player: play state, status, position / duration, volume, repeat / shuffle.

## 10. Web port notes

- Port the script literally, including its errors: a JScript error ends the handler (WMP swallows it), modelled with a thrown `JScriptError` caught per handler.
- Video is out (music is audio): `ImageSourceWidth` is always 0, so `showVideo()` and the auto-open branch never run.
- `open` opens the library (the left drawer) instead of a file dialog.
- `media_name` is `enabled="false"` and the window has no title: it becomes the album toggle.
- Main window 673×419 at the stage origin; the drawers live inside it, so there are no side windows.

## Port notes

- **Script errors** are reproduced: `enableMidControls()` throws after `open.enabled` (the missing `hypnosis`), so `init()` stops there on every load (`enableRightControls()` / `playStateChange()` never run at load, the screen's name stays empty until the first play-state change, and a saved open head skips the ears), and restoring Repeat / Shuffle throws on `down`. Each handler catches the error (`wmpHandler`), as WMP did. `visavid.enabled` (a subview has no `enabled`) is assumed not to throw; nothing visible depends on it.
- **Eyes**: a down button without a `downImage` is drawn with its hover art, so both eyes glow while either is hovered and stay red with the head open. The engine notes say down falls back to `image`, which would make the eye script pointless (the red-eye art would never show), so the port follows the script's evident intent; the panel, EQ and window buttons get the same rule (their hover art while pressed).
- **Preferences** are saved as "True" / "False" on unmount and on page hide (WMP's onClose). Repeat / shuffle themselves are the player's, as in WMP; the buttons' `down` is the script's own copy.
- **media_name** always scrolls while playing, left-justified, 3 px / 85 ms: a small local marquee (`NameMarquee`), because the kit's `Marquee` starts centred and takes no clicks. The text is `enabled="false"` in the original; its box is the album toggle (even while empty).
- **Visualization**: click = next preset on odd clicks only (the second click of a double-click is the no-op `ondblclick`); a tooltip names the preset (not in the original).
- **open** ("Open File") slides the left drawer out (the library) when it is shut, instead of a file dialog.
- **RW** opens www.robbiewilliams.com in a new tab (the site is live).
- **Window buttons**: _ = minimize (nothing), □ "Maximize" = Return to Full Mode (home), X = close. The group's `cursor="system"` shows the kit's pointer, as do the panel buttons.
- **Importer**: `vol_*.bmp` get `extraKeys` #FF0000 (their matte lies outside the ear, where WMP cut the window).
- Not ported: the video element and `showVideo()` / the video branch of `playStateChange()` (music plays as audio).

Album window: the screen's chrome bezel (`screen.bmp` sliced with `Cut` into a resizable frame: corners, stretched rim, the right column's close slot and two lower slots, the bottom bar with its long pill stretched) around a black panel in the playlist's colours; the screen's own close button (`screen_close`) in the top slot, the unused ◀ / ▶ (`screen_last` / `screen_next`, clipped to their round buttons) in the lower slots for info / cover, the album name and year in the two pills; right of the 673-px view, vertically centred, its square panel 221-300 px depending on the room the stage leaves (at least 221, so it overlaps at most the open screen's ear tip); under the view on phones, larger and with zoomed text. Open by default, toggled by the screen's track-name text (and View Album), closed by its X.
