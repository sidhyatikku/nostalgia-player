# Frostbite — "Frostbite" WMP skin (TheSkinsFactory for Microsoft, 2003)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/frostbite/source/` (`frostbite.wms`, 297 lines; `frostbite.js`, 769 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 94 files: 78 images (one animated GIF), 6 hit maps, 13 slider maps (ten EQ bands, seek, volume, video), no sounds, no cursors (`public/skins/frostbite/`, manifest `components/skins/frostbite/assets.gen.ts`). File dates 2003-10-11 … 10-17 (`frostbite.wms` / `.js` 2003-10-17 21:02 / 21:15).

A winter-themed skin from TheSkinsFactory's autumn-2003 WMP 9 template (the same controller-view + preference-mailbox pattern as Half-Life 2), copyrighted to Microsoft: a frosted white-and-ice-blue pod with a black glass "screen" carrying a dot-matrix EQ, a seven-button transport cluster, a spinning snowflake and a frost rim painted over everything. Playlist, visualization and video windows share one frame. No sounds.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Frostbite` (wms:7) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2003, Microsoft Corporation. All Rights Reserved.` |
| Header comments | wms:1-5 and js:1-5 "http://www.theskinsfactory.com / info@theskinsfactory.com / Frostbite WMP skin"; js:8-11 "Copyright © 2003. The Skins Factory, Inc. All Rights Reserved. This code may not be reproduced…" |

**Main window: 270 × 297** (`mainView`, `main_back.png` 270×297, magenta-keyed). Preview `preview.png` 270×297 (playing state: "-00:00" countdown, "Rock" EQ preset, lit dot matrix).

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mediaSwitcherView` (wms:9) | bg `preview.png` | 0×0 | chooser thumbnail; `onLoadPreview()` (js:13-19) → `currentViewID = "controlView"` | WMP | – |
| `controlView` (wms:11-14) | – | invisible | controller: `onLoadSkin()` (js:21-48) reopens views whose `xxxViewer` pref is "true", opens `mainView`; `timerInterval=100` → `checkViewStatus()` (js:50-78) polls the mailbox prefs `remoteCallPl/Eq/Vis`, `minimizeView`, `exitView`; player state → open `videoView` for video (js:85-104); hotkeys | theme load | `exitView` |
| `mainView` (wms:16-123) | 270×297 | 270×297 | main player | always | Close (`exitView`) |
| `plView` (wms:126-172) | 194×259, **min 300×290**, resizable | saved `plWidth/plHeight`, else 300×290 (`autoSizeView`, js:441-460) | playlist + shuffle / repeat / **crossfade** | ☰ (trans group #0000ff) → `remoteCallPl` | its × / ☰ |
| `visView` (wms:175-221) | 194×259, min 194×259, resizable | saved `visWidth/visHeight`, else 194×259 | visualization; `timerInterval=6000` → `hideVisText()` | ✲ (trans group #0033ff) → `remoteCallVis` | its × / ✲ / auto-close on video |
| `videoView` (wms:224-294) | 194×259, min 194×259, resizable | snaps to video × zoom + (28,147) | video + slide-down settings drawer | **auto** when video plays | its × (**stops playback**) / auto-close for audio |

`onLoadSkin` also reopens `eqView` and `infoView` (js:30-43) and the controller polls `remoteCallEq` (js:57-61): **neither view exists in this skin** (template leftovers; the EQ lives in the main window). Mailbox protocol as in Half-Life 2: buttons write `remoteCallPl/Vis` = "true", the 100 ms controller timer toggles the view (`toggleView`, js:418-427) and resets the mailbox; each view's `onLoad` saves its `xxxViewer` = "true"; `closeView(id)` (js:429-439) saves "false" and closes (and stops playback for video).

---

## 2. Look

- **Main window**: a rounded, guitar-pick-shaped pod of frosted white plastic with a pale-blue rim. Left: a recessed oval holding the **transport cluster** (seven pill buttons: ☰ playlist, ✲ visualizations, ⏮, big ▶, ⏭, 📁 open, ■ stop), a speaker (mute) and a round chrome **volume knob** labelled VOLUME. A silver **seek** track arcs up from a dot labelled SEEK at the bottom to the top of the pod, a chrome ball riding it. Right: a black glass panel behind a curved silver rail carrying five tiny round buttons (× – ⧉ i ◎). On the black glass: a snowflake, a blue LCD **clock** ("-00:00"), the scrolling title, a **dot-matrix EQ** (ten diagonal rows of blue LED dots, a parallelogram following the rail), the preset name and ◀ EQ ▶ / III buttons.
- **`m_frost.png`** (236×281, z 30, passThrough) paints a ring of **frost crystals** over everything: around the transport oval and down the inside of the rail.
- Text colour **#647FA6** (Arial 7 bold); clock digits `time.png` (9×26 cells, pale blue).
- **Secondary windows**: a white frosted frame with a bevelled tab at the top left (holding round icon buttons: ⇅ ⟲ ⤨ in the playlist, ◀ ▶ in the vis window, ⊕ zoom in the video window), a × tab top right, a black screen, a pale-blue pill bar along the bottom and a dotted resize grip. The frame's bottom 77 px are empty: it's the room the video window's settings drawer slides into.
- Playlist colours: bg #000000, text #647FA6, playing row #ffffff on #647FA6, disabled #556382.

---

## 3. States & modes

### 3.1 Snowflake (main)
`snowflakeAnim` (wms:87; 230,75, z22) shows `m_snowflake.png` (still) and switches to `m_snowflake_anim.gif` (20 frames × 7 cs, looping: the flake spins) while playing or paused (`checkPlayerState`, js:116-141, on load and every PlayState / OpenState change). It goes back to the still when Stop becomes unavailable; buffering keeps whichever was showing.

### 3.2 Clock (main)
Four 9×26 digit cells at 216+{5,14,28,37}, 106 (z25) showing `time.png` at `left = −digit × 9` (`drawSeekDigits`, js:187-210), plus a 5×7 `time_dash.png` at (216,116) for remaining time; the colon is painted in `main_back.png`.
- `seekStatus` true = elapsed, false = remaining (`duration − position`, dash shown).
- Clicking any digit or the dash → `SetTimeShowState()` (js:212-228) toggles and redraws.
- Redrawn on every `seek.value` change (`value_onchange`, wms:57): the seek slider's value follows `currentPosition` during playback, and **follows the drag** while the user scrubs.
- `loadMainPrefs()` (js:472-486) reads pref `seekStatus` (inverted) and then toggles once, but **nothing ever saves `seekStatus`**, so it always reads "--", sets true and toggles to false: **the clock starts as a countdown on every load** (as in the preview).
- `drawSeekDigits` returns early when the playlist is empty. Past 99 minutes the tens-of-minutes cell asks for glyph ≥ 10 and draws nothing.

### 3.3 Window toggles
pl and vis buttons toggle their windows through the mailbox; their tooltips are recomputed on mouse-over from the pref (`updateToolTip`, js:294-304, strings in the hidden `locSub` texts, wms:113-121): "Show Playlist" / "Hide Playlist", "Show Visualizations" / "Hide Visualizations". `locShowEq` / `locHideEq` exist but nothing uses them.

### 3.4 Visualization caption
`visEffectsSub` (two white Arial 10 bold lines at the bottom-left of the vis screen: effect title, preset title) is shown by `displayVisText()` (js:580-584) on prev / next and whenever the player starts playing or pauses (`checkVisualsPlayerState`, js:558-578), and hidden by the 6 s view timer (`hideVisText`, js:586-589), which also runs 6 s after the window opens. The vis window closes itself if a video starts.

### 3.5 Video window (not ported)
Opens for video only (`checkControlPlayerState`); snaps to the video size × zoom (75 / 100 / 150 / 200 %, ⊕ button, `videoZoom`, js:642-657, tooltip "Change Video Size - Current: N% - Next: M%", or "Click To Set Video Size" once the user resized it); a 118×192 drawer with hue / saturation / brightness / contrast sliders slides down 500 ms below the frame (`toggleVidDrawer`, js:735-745; state saved as `drawerStatus`); clicking a slider's label (or Enter on it) resets it; closing stops playback; it shrinks back to 194×259 when stopped.

---

## 4. Intro / animations

No intro and no sounds. The only animation is the snowflake (§3.1): 20 × 7 cs (≈1.56 s per turn at WMP's 1/64 s tick). The buttons have static hover / pressed art.

---

## 5. Sounds

None.

---

## 6. Controls map

### mainView (`mainBackFrame`, z10, unless noted)
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| trans group (z12) | 23,17 · 110×103 | `m_trans_no/hov/do/dis.png`, `m_trans_map.png` | #0000ff ☰ → toggle playlist; #0033ff ✲ → toggle vis (live Show/Hide tooltips); #0066ff ⏮ prev; #0099ff ⏭ next; #00ccff ■ stop; #00ffff 📁 `openFile()` "Open Media File"; #00ffcc ▶ play (stock elements: enabled by `wmpenabled`, disabled art `m_trans_dis.png`) |
| pause group (z13) | 55,46 · 46×46 | `m_pause_*`, map | pause; `visible=wmpenabled:player.controls.pause` (covers ▶) |
| `mute` | 36,131 · 18×18 | `m_mute_no/hov/do`, **hoverDown `m_mute_do_hov`** | sticky; "Mute" / "Sound" |
| `volume` customSlider (z12) | 51,137 · 39×39 | `volume.png` 19 frames, **hover `volume_hov.png`, down `volume_do.png`**, `volume_map.png` (round knob) | volume, **unmutes**; tooltip shows the number while it changes, "Volume" on mouse-up; `volKey` arrows ±5 |
| `seek` customSlider (z11) | 58,38 · 123×206 | `seek.png` 23 frames (a chrome ball along the arc), `seek_map.png` | max = duration; mouse-up seeks; tooltip "m:ss / duration" (h:mm:ss past an hour) while dragged, "Seek" after; `seekKey` arrows ±10 s; redraws the clock (§3.2) |
| set group (z12) | 176,50 · 35×83 | `m_set_*`, map | #0000ff × Close (`exitView`); #0033ff – Minimize (`minimizeView`); #0066ff ⧉ Return To Full Mode; #0099ff ⓘ "Learn more about Windows Media Player" → `go.microsoft.com/fwlink/?LinkId=20217`; **#00ccff ◎: painted, no element** (§8) |
| `metadata` text | 203,136 · 60×30 | Arial 7 bold #647FA6, centred, scrolling 80 ms / 2 px when wider than the box | §7 |
| EQ bands `eq1..eq10` | eq1 198,153 · 62×7 … eq10 153,216 · 76×7 (each row 7 px lower and ~5 px further left) | `eqN_slider.png`: **11 frames stacked vertically** (0-10 lit dots), `eqN_slider_map.png` | gain −14..14; tooltips 31hz … 16khz; `eqKey` arrows ±1 |
| `eqPresetText` | 165,228 · 58 | Arial 7 bold #647FA6, centred | `eq.currentPresetTitle` |
| EQ group | 175,240 · 38×26 | `m_eq_*`, map | #0000ff ◀ "Previous Equalizer Preset"; #0033ff ▶ "Next Equalizer Preset"; #0066ff III "Reset Equalizer" (**also resets balance**, which has no control) |
| `snowflakeAnim` (z22) | 230,75 · 23×25 | §3.1 | – |
| clock (z25) | 216,106 | §3.2 | click → elapsed / remaining |
| `m_frost.png` (z30) | 11,7 · 236×281, passThrough | frost overlay | – |

### plView / visView / videoView frame (W×H)
`*_top_left.png` (0,0; 117×93; z5), `f_top_s` (117,0, tiled to W−67), `f_top_right` (W−67,0), `f_left_s` (0,93; 127 wide, tiled down to H−164), `f_right_s` (W−67,93), `f_bot_left` (0,H−164; 69×87), `f_bot_s1` (69,H−164, tiled to W−117), `f_bot_right` (W−117,H−164; 117×87); the pill bar: `f_bot_s2` (29,H−96, 3 + (W−194) wide), `f_bot_mid` (130×19, horizontally **centred**, z11) and `f_bot_s3` from the centre piece's left, `W/2 + 48` wide (`checkPlViewSize` / `checkVisViewSize`, js:520-522, 591-593). Black screen (`*Outline`, z10) at 14,35 · W−28×H−147. × at W−48,14; resize grip `f_resize.png` at W−25,H−102 ("Resize - Use Mouse or Arrow Keys", cursor sizenwse, `viewResizer` arrows ±20 px, js:275-292).

| View | Top-left buttons (27,14) | Content |
|---|---|---|
| plView | `pl_set_*` (54×20): #0000ff ⇅ shuffle, #0033ff ⟲ repeat (sticky, synced by `updateShuffRep`), **#0066ff ⤨ crossfade** (sticky, `eq2.crossFade`, window 7000 ms) | `playlist1`: columns #, Title, Artist, Album, Type, Length; drop-down; status "Selected: …" / "Total Time: …"; drop-down art `pl_dropdown.png` / `pl_dropdown_back.png` **missing from the archive** |
| visView | `vis_set_*` (37×20): ◀ "Previous Visualization", ▶ "Next Visualization" | `visEffects` (bound to `mediacenter.effectType/effectPreset`, saved back on close) + caption (§3.4) |
| videoView | ⊕ `vid_zoom_*` (zoom) | video, drawer (§3.5), `vid_back.png` idle art, `vid_bot_mid.png` bar |

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:145-183): on `status` change with media open: "status - author - name" (e.g. "Playing - Artist - Title"); on playlist change (not open): "author - name". If the playlist changes while media is open, the name is appended to the old text (the duplicate-title bug HL2 shares). Scrolls only when wider than 60 px.
- Transport, open file (`openDialog` then play), mute, volume (unmutes), seek, shuffle / repeat / crossfade (playlist window).
- 10-band EQ as a dot matrix with presets and reset; no balance, SRS or speaker controls.
- Visualizations in their own window; video window.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Countdown clock by default**: the clock always starts showing remaining time with a dash (§3.2), because the `seekStatus` preference it loads is never saved. Click the digits to switch to elapsed time; it forgets again on reload.
2. **Scrub preview**: dragging the seek ball redraws the clock live (`value_onchange = drawSeekDigits(value)`), in whichever mode it is in.
3. **Spinning snowflake** while playing or paused (§3.1).
4. **Dead ◎ button**: the set group's art has a fifth round button (◎, mapping colour #00ccff) under the ⓘ, with no `buttonelement`: no hover, no click. Probably meant for the info or EQ view the template still tries to open (`infoViewer` / `eqViewer`, js:30-43).
5. **ⓘ is "Learn more about Windows Media Player"** (go.microsoft.com fwlink 20217), the Microsoft-required link, not skin info.
6. **Hidden crossfade toggle**: the third round button in the playlist window's tab (⤨) turns on crossfading with a 7 s window.
7. **Reset also zeroes the balance** (wms:82), though the skin has no balance control.
8. **Winamp hotkeys** in every view (`viewHotKeys`, js:244-273, `event.keycode`): 122/90 `z`/`Z` previous, 120/88 `x`/`X` play, 99/67 `c`/`C` pause, 118/86 `v`/`V` stop, 98/66 `b`/`B` next, 108/76 **`l`/`L` open file**.
9. **Keyboard on focused controls**: volume arrows ±5 (39/38 up, 37/40 down; always unmutes), seek arrows ±10 s, each EQ band arrows ±1 dB, resize grips arrows ±20 px.
10. **Live tooltips**: the volume knob shows the volume number while it changes ("Volume" again on mouse-up); the seek shows "m:ss / duration" while dragged; pl / vis tooltips say Show or Hide.
11. **Label-shaped reset buttons** in the video drawer: HUE / SATURATION / BRIGHTNESS / CONTRAST texts reset their slider on click or Enter; the 52×6 `shim.png` buttons that were meant for this are commented out (wms:255-267).
12. **A label that is a JScript label**: the volume's `value_onchange` starts with `wmpprop:player.settings.volume = value;` (wms:52). In script context `wmpprop:` parses as a statement label, so the assignment still runs.
13. **Template leftovers**: `eqView` / `infoView` / `remoteCallEq` (no such views), unused `locShowEq` / `locHideEq` strings, commented-out vis auto-close in two places (js:95-99, 124-131), `checkVidDrawer`'s no-op `drawerStatus = drawerStatus` (js:748), `onLoadPreview`'s empty `if(player){}`. The playlist's `pl_dropdown.png` / `pl_dropdown_back.png` (copied from the T3 / HL2 template) are not in the archive, so WMP draws its default drop-down.
14. **Empty bottom margin**: every secondary window is 77 px taller than its frame; the gap is the video drawer's slide-out room, kept (transparent) in the playlist and vis windows.
15. **Unreferenced images**: none (`shim.png` is only in the commented-out buttons).

---

## 9. Runtime requirements

- Controller view + preference mailbox (as Half-Life 2); `theme.openView/closeView`, prefs `plViewer`, `visViewer`, `vidViewer`, `plWidth/plHeight`, `visWidth/visHeight`, `videoWidth/videoHeight`, `vidSnapper`, `drawerStatus`.
- `customSlider` with `hoverImage` / `downImage` strips, horizontal and **vertical** strips (EQ), knob-shaped and arc-shaped position maps.
- Buttons inside 9-px clipped subviews with negative `left` (clock glyphs).
- `buttongroup` with `disabledImage` and stock transport elements.
- `horizontalAlignment="center"` (the bar's centre piece snaps to the window centre), stretch / right / bottom alignments, `backgroundTiled`.
- `view.timerInterval` set from another view's script (`visView.timerInterval`).
- `player.launchURL`, `theme.openDialog`, `eq.*`, `mediacenter.*`, `vidset.*`.

---

## 10. Web-port notes

1. No sounds and no intro: nothing waits for `powered`.
2. The EQ bands and the volume / seek need a strip slider with vertical strips and hover / down strips (the kit's `CustomSlider` has neither).
3. The frost overlay goes above every control and must not take the mouse.
4. Keep `seekStatus` unsaved so the clock starts as a countdown every time.
5. Centre piece of the bottom bar: `left = (W − 130) / 2`; that makes the bar meet the corner pieces at any width.
6. Video window: leave out. `openFile` (📁, L) → the library (playlist window).
7. The fwlink → `https://web.archive.org/web/2003/http://go.microsoft.com/fwlink/?LinkId=20217`.

---

## Port notes

Ported 2026-12-01 to `components/skins/frostbite/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `art.ts`), using `StripSlider`, `wmpTimed` and `openLink` from `components/skins/the-unit/extras.tsx`.

Album window: the visualization window's frame (`side-views.tsx` `AlbumView`; its ◀ ▶ tab flips between info and art, its × closes, resizable), 330×280 left of the main window, the playlist being on the right (under it on phones, album first), opened by clicking the scrolling metadata.

**Ported**
- Main window (270×297) with every control: the seven-element transport group (disabled art for unavailable elements), pause overlay, mute with its hover-down art, the volume knob (hover and pressed strips, unmutes, live numeric tooltip, arrow keys ±5), the seek arc (23-frame chrome ball, seeks on release, live "m:ss / duration" tooltip, arrow keys ±10 s), the set group (Close / Minimize / Return To Full Mode = skin chooser / Learn more), the scrolling "status - artist - title" text, the dot-matrix EQ (ten vertical 11-frame strips, arrow keys ±1 dB), preset ◀ ▶, reset (+ balance), the preset name, and the frost overlay over everything (click-through).
- The glyph clock (`drawSeekDigits` arithmetic; out-of-range digits draw nothing), its countdown-by-default quirk, the dash, click-to-toggle, and the scrub preview while dragging the seek ball.
- The snowflake (`checkPlayerState`): spins while playing or paused, still once stopped, unchanged while buffering; GIF re-timed to WMP's tick.
- Playlist (library) and visualization windows on the shared frame: tiled sides, the centred pill bar, shuffle / repeat / crossfade, prev / next visualization with the two-line caption (6 s after opening, prev / next, play / pause), bottom-right resize with mouse or arrow keys (±20 px), Show / Hide tooltips on the main buttons. Open state persists (`plViewer`, `visViewer`); the playlist starts open because it is the library.
- Hotkeys Z X C V B, and L (opens the library).

**Easter eggs implemented (how to trigger)**
1. Countdown clock: reload; the clock shows "-mm:ss" remaining. Click the digits for elapsed; it forgets on reload.
2. Scrub preview: drag the chrome ball on the seek arc; the clock follows.
3. Spinning snowflake: press play (top right of the black panel).
4. Dead ◎ button: the fifth round button on the rail does nothing, as in the original.
5. Hidden crossfade: third button in the playlist window's tab.
6. Reset (III under the EQ) also zeroes the balance.
7. Hotkeys and the keyboard on focused sliders and the resize grip.

**Deviations**
- Video window left out (and with it the drawer, zoom and video auto-open / auto-close); 📁 and L open the library instead of a file dialog.
- The controller view's mailbox is plain React state; the template's `eqView` / `infoView` leftovers do nothing, as in WMP.
- The secondary windows' boxes leave out the empty 77-px drawer strip under each frame (the art overhangs the box by that much), so window placement doesn't reserve dead space; saved window sizes (`plWidth`…) aren't persisted. Window placement is mine.
- Metadata is derived from the player state, so the duplicate-title bug on a playlist change isn't reproduced. The playlist uses the kit's drop-down (the skin's own drop-down art is missing from the archive anyway).
- The visualization's `clippingColor="#ffffff"` (white pixels see-through) isn't reproduced.

**Kit gaps worked around**: `StripSlider` (vertical strips plus hover / down strips) in `the-unit/extras.tsx`; the frame's empty drawer strip handled in `side-views.tsx`.

**Not verified**: exact hit shapes of the volume knob and seek arc by hand (checked through the position maps only); compact layout leaves the playlist overlapping the EQ buttons on short phones; the fwlink's archived target.

### Kit migration

No longer imports from `the-unit`: `StripSlider` → kit `CustomSlider` (EQ bands pass `layout="vertical"` explicitly, as their strip is picked at run time), `wmpTimed` → `gif-timing` `wmpTimedImages`, `openLink` → `links` `openLink`. The clock's `drawSeekDigits()` arithmetic and its glyph cells are the kit's `seekDigits` / `DigitCell` (digits.tsx; same arithmetic, same clipped windows). Kept local: the frame and its resize grip (the grip art is drawn unclipped under a separate hit area, which the kit `ResizeGrip` doesn't do).
