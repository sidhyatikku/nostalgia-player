# Catwoman — "Catwoman" WMP skin (TheSkinsFactory, 2004)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/catwoman/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files analysed: `catwoman.wms` (401 lines), `catwoman.js` (1016 lines; the preview handler lives in it). Assets: 125 images (25 animated GIFs), 9 hit maps, 6 slider maps, 3 sounds. `docs/skin-history.md` has no entry for this skin; everything below comes from the code.

TheSkinsFactory's 2004 controller-view + preference-mailbox template (same family as Half-Life 2, `docs/skin-specs/half-life-2.md`): an invisible `controlView` opens the windows recorded in `xxxViewer` preferences and polls `remoteCallXxx` mailboxes every 100 ms. It is the direct ancestor of the Batman Begins skin (2005), whose script still carries Catwoman's speaker images, video drawer and `vidCheck` code. Every button state is an **animated GIF** (glyphs that flash once when shown), and the screen hides behind a **cat's-eye shutter**.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Catwoman` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2004 Warner Bros. Entertainment Inc.` |
| Header comments | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / Catwoman" (wms:1-7, js:1-7) |

**Main window: 368 × 288** (`mainView`, wms:19; `resizAble="true"` but no grip). `m_back.png` 368×288, magenta-keyed (window shape). `preview.png` 518×432 shows the main window overlapping the EQ.

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `previewView` (wms:11) | bg `preview.png` | 0×0 | chooser thumbnail; `onLoadSkinPreview()` (js:49-56) → `controlView` | WMP | – |
| `controlView` (wms:13-16) | – | invisible | `onLoadSkin()` (js:61-88): `vidViewer=false`, `exitView=false`, reopens pl/eq/vis/info whose pref is "true", opens `mainView`; 100 ms `checkRemoteViewStatus()` (js:97-138); auto-opens `videoView` for video (js:141-159) | theme load | `exitView` |
| `mainView` (wms:19-123) | 368×288 | 368×288 | the gadget: a black leather-and-chrome body around a round display | always | Close |
| `plView` (wms:126-163) | 297×201, min 380×201, resizable | saved `plWidth/plHeight` else 380×201 | playlist | ☰ → `remoteCallPl` | × / toggle |
| `visView` (wms:166-203) | 297×201, min 297×201, resizable | saved `visWidth/visHeight` else 297×201 | visualization; `timerInterval=6000` → `hideVisText()` | ✲ → `remoteCallVis` | × / toggle / auto-close for video |
| `eqView` (wms:206-268) | 297×201, min 414×211 | forced 414×211 (`onLoadEq`, js:661-676); no grip | EQ + SRS + skin-sound toggle | III → `remoteCallEq` | × / toggle |
| `videoView` (wms:271-335) | 297×316 | video × zoom + (49,174); 329×359 idle | video + slide-out video-settings drawer | **auto** for video | × (**stops playback**) |
| `infoView` (wms:338-400) | 297×201, min 349×282 | forced 349×282 (`onLoadInfo`, js:916-921); no grip | "Catwoman Information" | the "i" knuckle → `remoteCallInfo` | × / toggle |

---

## 2. Look

- **Main window**: a sculpted black-leather and chrome body (stitched hide, rivets, a chrome rim) shaped like a cat's head in profile. Centre: a round **display** with a blue glow, "HALLE BERRY / CATWOMAN" logo (the O is a cat's eye), a black text bar, a dark LCD for the clock, a ring of **blue dots** (the volume arc on the left, the seek arc on the right, labelled VOL / SEEK) and a small speaker (mute) at the bottom. Lower-left: a curved row of **chrome knuckle buttons** with blue glyphs (open, shutter ◎, info "i" on the inner row; previous, play, stop, next on the outer row). Right: three knuckles (✲ vis, ☰ playlist, III EQ). Top right: –, ⧉, × tabs.
- Text: metadata in **white Georgia 8 bold**; clock digits are bitmaps (`time.png`, "0123456789" in 11 px cells, `time_sign.png` ":", `time_dash.png` "-").
- `m_font_cover.png` (148×51, semi-transparent dark glass) sits over the text bar and clock at z 20.
- **Closed state** (`m_shutter_static.png`, 181×181 at 91,57): a brushed-steel disc engraved with the chrome Catwoman eye emblem covering the whole display.
- **Secondary windows**: black leather frames with chrome piping and rivets (`f_*` pieces, magenta-keyed corners), chrome arrow/close tabs top-right, a black content pane, a chrome resize corner.
- **EQ** (`eq_back.png` 374×162): black panel with ten columns of blue LED dots (`eq_slider.png`, 17 frames), a BALANCE dot row, three chrome buttons (III reset, heartbeat skin sounds, ⤨ crossfade), SRS WOW / speaker buttons, TruBass and WOW dot rows; labels are small bitmaps.
- **Info** (`c_back.jpg` 300×226): blue-tinted Catwoman artwork with a white serif menu "GALLERY / TRAILER / ABOUT THE STORY / WEB DESTINATIONS".

---

## 3. States & modes

### 3.1 Main view layers

| Layer | Element | Pos / size | z |
|---|---|---|---|
| Body | `mainBack` (wms:26) `m_back.png` | full view | 0 |
| Glass | `m_font_cover.png` (wms:28), passThrough | 108,133 · 148×51 | 20 |
| Group 1 (wms:30-50) | metadata, transport knuckles, pause | full view | 6 |
| Group 2 (wms:52-77) | logo, volume, mute, seek, vis/pl/eq knuckles, min/full/close | full view | 5 |
| Clock (wms:79-102) | subview at 149,157 | | 10 |
| Shutter | `shutterSub` (wms:104) `m_shutter_static.png`, passThrough | 91,57 · 181×181 | 20 (after the glass) |
| Shutter still | `shutterStatic` child (wms:105), `visible=false` | same | 19 (under the parent's picture) |

### 3.2 Shutter state machine (`toggleShutter`, js:21-43)

`shutterStatus=false` (js:19). The main view's `timerInterval="1000"` runs `introStart()` (js:13-17) once: `toggleShutter(); view.timerInterval = 0`.

| From | Trigger | Actions |
|---|---|---|
| closed (`false`) | intro tick at 1 s, or shutter knuckle | `shutterSub.backgroundImage = "m_shutter_open.gif"`; `shutterStatic.visible=false`; logo, volume, mute, seek **visible**; `shutterStatus=true`; tooltip "Close Shutter"; **`shutter2.wav`** |
| open (`true`) | shutter knuckle | `shutterSub.backgroundImage = "m_shutter_close.gif"`; `shutterStatic.visible=true`; logo, volume, mute, seek **hidden**; `shutterStatus=false`; tooltip "Open Shutter"; **`shutter.wav`** |

No lock: clicking during an animation restarts the other GIF. Both GIFs end on a fully transparent frame; the close GIF uncovers `shutterStatic` beneath it (the HL2 stacking quirk: the still belongs *under* the animation). The metadata, clock, transport and window knuckles stay active while closed (the clock and text are just covered by the disc). Before the intro fires, the logo/volume/mute/seek are visible but under the passThrough disc, so they can be clicked through it.

### 3.3 Elapsed / remaining clock (`drawSeekDigits` js:235-258, `SetTimeShowState` js:260-279)

Clock subview at (149,157): `timeDash` (0,0 · 7×17, hidden), `time1` (7) and `time2` (18) minutes, `time_sign.png` ":" (29), `time3` (36) and `time4` (47) seconds; each an 11×17 clip box holding the 110×17 strip, offset `-digit*11`. `time1` = tens of minutes **without** a mod (100+ minutes run off the strip and show blank).

`seekStatus` (true = elapsed). `onLoadMain` (js:165-186) loads the pref **inverted** (`'true'` → false, missing → true) and then calls `SetTimeShowState()`, which toggles it: so a fresh install starts in **remaining-time mode with the "-" dash shown** (tooltips "Click to show elapsed time"), and the saved value round-trips through `onCloseMain` (js:189-192). Clicking any digit toggles; the dash shows only in remaining mode.

### 3.4 No colour themes, no mini mode. The video window has a slide-out settings drawer (out of scope).

---

## 4. Intro/outro & animations

### 4.1 Intro (every main-view load)
- t=0: steel emblem disc over the display. Every button's `*_no.gif` plays once (5 frames × 100 ms): the knuckle glyphs **flash bright blue and dim**, the logo glints, the window tabs light up — a "power-on" shimmer.
- t=1.0 s: `m_shutter_open.gif` (181×181, **48 frames, ≈3.3 s**: 80 ms frames with a 40 ms burst in the middle): three **claw slashes** tear across the steel emblem, revealing a **yellow cat's eye** whose slit pupil dilates until it fills the eye, then the black pupil fades into the display, which lights up blue with the logo. Last frame transparent. `shutter2.wav` (4.2 s).

### 4.2 Close
`m_shutter_close.gif` (48 frames, ≈3.3 s): the display fades into the cat's eye, the pupil narrows to a slit, a claw swipe, and the chrome emblem disc slams back (last frame transparent, the still underneath). `shutter.wav` (5.1 s).

### 4.3 Button GIFs (all play once)
| Image | Frames | Element |
|---|---|---|
| `m_trans_no/hov.gif` (143×107) | 5 × 100 ms | transport + open/shutter/info knuckles; `m_trans_do.gif` 2 frames |
| `m_pause_*` (32×37) | 5 / 2 | pause |
| `m_logo_*` (135×43) | 5 / 2 | logo |
| `m_mute_*` (22×27) | 5 / 2 | mute |
| `m_set_*` (60×101) | 5 / 2 | vis / pl / eq knuckles |
| `m_min_*` (115×36) | 5 / 2 | min / full / close tabs |
| `pl_set_*`, `vis_set_*` (65×23), `f_close_*` (34×33), `eq_set_*` (133×19), `eq_srs_*`, `eq_speaker_*` (33×21), `vid_*` | 4 × 100 ms | window buttons |

Hover GIFs glow in (dim → bright); the `_no` GIF replays when a single button goes back to normal (a glow-out); in button groups only the hovered region shows the hover sheet.

### 4.4 EQ SRS labels
`setSrsEffect()` (js:701-719): speaker image and TruBass/WOW labels `alphaBlendTo(255,300)` on / `(100,300)` off; sliders shown/hidden. `onLoadEq` applies the off state instantly (`alphaBlendTo(100,0)`).

### 4.5 Vis caption
`onChangeVis()` (js:646-650) shows "Effect: Preset"; the view's free-running 6 s timer (`hideVisText`, js:652-655) hides it. Both functions also write `visView.timerInterval` — a view id, not a script variable — so those lines throw after the visible/value assignments, and the caption hides on the next 6 s tick (0–6 s after the change). The caption is visible from load (bound to `currentEffectTitle`) until the first tick.

### 4.6 Info pages
`showInfo` / `infoNavNext` / `infoNavPrev` / `navCheck` / `endAlphaBlend` (js:927-1014), identical to Batman Begins: `alphaBlend=50` → page → `alphaBlendTo(255,400)`; menu return `alphaBlendTo(0,500)`; finished pages become the background.

---

## 5. Sounds

`checkSoundPref(file)` (js:226-230), pref `soundFX` (default "true", `loadSoundPref` js:219-224).

| File | Duration | When |
|---|---|---|
| `shutter2.wav` | 4.19 s | shutter opens (intro at 1 s, and on click) |
| `shutter.wav` | 5.07 s | shutter closes |
| `win.wav` | 0.61 s | vis / playlist / EQ / info toggles |

No button-click sounds. Toggle: the EQ's middle chrome button (heartbeat, `btnSoundFx`, wms:244), sticky, "Turn Off Skin Sounds" / "Turn On Skin Sounds".

---

## 6. Controls map

### mainView

| Control | Pos / size | Action |
|---|---|---|
| `metadata` | 121,128 · 123×30 | Georgia 8 bold white, centred, marquee 2 px / 80 ms when wider |
| Knuckle cluster (two identical buttongroups, `m_trans_*`, map `m_trans_map.png`) | 24,174 · 143×107, z 2 | outer row: #0000ff previous, #0033ff play, #0066ff stop, #0099ff next; inner row: #00ccff **open** ("Open Media File" → file dialog), #00ffff **shutter** (`toggleShutter`, "Close Shutter"/"Open Shutter"), #00ffcc **info** (`win.wav`, mailbox, "Show/Hide Catwoman Information") |
| Pause | 75,207 · 32×37, z 3 | over play, `visible="wmpenabled:player.controls.pause"` |
| `btnLogo` | 113,76 · 135×43 | "HALLE BERRY CATWOMAN" → `launchURL('http://catwoman.warnerbros.com/')`, "Visit the Catwoman website" |
| `volume` customSlider | 92,141 · 76×93 (`volume.png` 11 frames) | ↔ volume, unmutes; tooltip = value while dragging; `onVolKeyPress` (js:400-424): **← / ↑ louder, → / ↓ quieter** (±5), unmutes |
| `mute` | 169,207 · 22×27 | sticky `m_mute_*`; "Mute"/"Sound" |
| `seek` customSlider | 195,141 · 75×93 (`seek.png` 11 frames) | max = duration; mouse-up seeks; tooltip "mm:ss / duration" while dragging; `onSeekKeyPress` (js:426-450): ←/↓ −10 s, →/↑ +10 s |
| Window knuckles (`m_set_*`, map) | 255,60 · 60×101 | #0000ff vis, #0033ff playlist, #0066ff EQ (`win.wav`; "Show/Hide …") |
| Window tabs (`m_min_*`, map) | 249,10 · 115×36 | #0000ff Minimize, #0033ff Return To Full Mode, #0066ff Close |
| Clock | 149,157 | §3.3 |

### plView (380×201 min)
Frame (§7 geometry): `f_top_left` (0,0), `f_left_tile` (6,104 → h−83), `f_bot_left` (0,h−83), `f_bot_tile` (117,h−77 → w−119), `f_bot_right` (w−119,h−77), `f_right_tile` (w−162,77 → h−77), `f_top_right` (w−162,5), `f_top_tile` (127,5 → w−162). Button strip at (w−99,5) on a `pl_set_do.png` backing: #0000ff shuffle, #0033ff repeat (sticky, `pl_set_*`); × at (w−34,5) (`f_close_*` on an `f_close_do.png` backing). `playlist1` in `plFrame` (28,33 · w−49 × h−59): colours #fbfbfb on #1b1a21, playing #fbfbfb on #375a82, disabled #b4b4c1; columns #, Title, Artist, Album, Type, Length; **drop-down visible** (art `pl_dropdown*.png` missing); status "Selected: %SelectedDuration%" / "Total Time: %duration%". Grip (w−22,h−27, `f_resize.png`), arrow keys ±20.

### visView (297×201 min)
Same frame; strip (w−99,5, `vis_set_*`, map `pl_set_map`): ◀ "Previous Visualization", ▶ "Next Visualization" (`onChangeVis`). `visFrame` (28,33 · w−49 × h−59, black, z 15) with `visEffects` and the caption strip (bottom 20 px, Verdana 8 bold white, at the left: `horizontalAlignment` without a width). Grip.

### eqView (414×211), children of `eq_back.png` at 22,26
| Control | Pos (rel.) | Action |
|---|---|---|
| Strip (w−99,5) | | ◀ "Previous Equalizer Preset", ▶ "Next Equalizer Preset" |
| `eq1..eq10` customSliders | x 25, 42, 60, 77, 94, 111, 127, 144, 162, 179; y 20 · 16×113 | `eq_slider.png` (17 frames), −14..14; tooltips 31hz…16khz; `onEqKeyPress` ↑/→ +1, ↓/← −1 |
| `eq_set` group | 228,9 · 133×19 | #0000ff "Reset Equalizer" (`eq.reset(); balance=0`); #0033ff skin sounds (sticky); #0066ff crossfade (sticky, window 7000) |
| `balance` customSlider | 228,46 · 132×18 | **vertical film strip** `bal_slider.png` 132×306 (17 frames); −100..100; tooltip value while dragging; ←/↓ −10, →/↑ +10 |
| SRS | 220,83 | sticky `eq_srs_*`, `down=wmpprop:eq.enhancedAudio` → `setSrsEffect()` |
| Speaker | 220,111 | `toggleSpeaker()` cycles 0→1→2 and swaps `speakerText.image` to `speaker_<n>.png`; enabled = SRS on |
| `truBass` / `wowEffect` | 71,140 / 264,140 · 98×13 | vertical strip `srs_slider.png` 98×234 (18 frames); 0..100; enabled = SRS on, hidden when off; keys ±6 |
| Labels (disabled buttons with tooltips) | `txtEqPreset` (69,6 · 92, Impact 8 bold #6D7175, centred); `speakerText` (259,113, `speaker_N.png`, tooltip = speaker name); `trubass_text.png` (34,143); `wow_text.png` (215,143); `balance_text.png` (278,33); `srs_text.png` (260,89) |

### infoView (349×282)
Frame with `info_top_right.png`; × only. `menuBack` (28,32, `c_back.jpg` 300×226); menu buttongroup (25,73 · 155×141): #0000ff **Gallery** (8 pages, nav), #0033ff **Trailer**, #0066ff **About The Story** (3 pages, nav), #0099ff **Web Destinations**. `link1` (menuBack+61,+73 · 178×81): 56K / 100K / 300K / 500K → `openMediaFile('http://raincloud.warnerbros.com/wbmovies/catwoman/trailer/windowsmediaskin/trailer_<rate>.asx')`. `link2` (menuBack+28,+92 · 245×44): "Catwoman Downloads" → `http://catwoman.warnerbros.com/html/downloads.html`; "Enjoy Music & Video Windows Media Player" (art: "Windows Media Player 9 Series") → `http://www.microsoft.com/windowsxp/windowsmediaplayer`. Nav: ◀ (menuBack+22,+203), MENU (+123,+207), ▶ (+253,+203).

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:281-319): media open → `"<status> - <author> - <title>"`; playlist change while not open → `"<author> - <title>"`; **bug**: a playlist change while media is open appends the title again ("… - TitleTitle"). Marquee when wider than 123 px.
- **Clock**: remaining by default, with dash; elapsed on click; seek tooltip.
- **Playlist**: WMP playlist control with its drop-down (playlist/library chooser), shuffle/repeat, selected/total duration status. No search, no library listbox.
- **EQ**: 10 bands, presets, reset (+balance), balance, crossfade, SRS WOW, speaker size (picture), TruBass, WOW.
- **Visualization**: `mediacenter.effectType/effectPreset` restored/saved; caption on change; closes itself for video.
- **Video**: auto window, zoom (75/100/150/200 % snap), drawer with brightness/contrast/hue/saturation (`toggleVidDrawer`, 500 ms slides, `drawerStatus` saved inverted).

---

## 8. Easter eggs & hidden behaviours

1. **Cat's-eye intro.** One second after the main window opens, claws rip through the steel Catwoman emblem and a yellow cat's eye dilates into the display, with a growl-and-slash sound (`shutter2.wav`) (js:13-43, §4.1). Trigger: load the skin.
2. **Power-on shimmer.** Every button's normal-state GIF plays once at load, so the whole body's glyphs and tabs flash blue and settle (§4.1).
3. **Shutter knuckle.** The ◎ knuckle in the inner row (wms:46, colour #00ffff) re-closes the eye over the display ("Close Shutter", `shutter.wav`) and hides the logo, volume, seek and mute; click again to replay the opening. Transport, metadata and clock keep running under the disc.
4. **Clickable clock, remaining-time default.** The clock starts in **remaining** mode (with a "-") because `onLoadMain` loads the preference inverted and then toggles it; click the digits to switch; the mode is saved on close (js:165-192, 260-279).
5. **Logo button**: "HALLE BERRY CATWOMAN" on the display opens `catwoman.warnerbros.com` (wms:54).
6. **Hotkeys** (`onHotKeyPress`, js:506-535, every view): **Z** previous, **X** play, **C** pause, **V** stop, **B** next; **L is dead** (`openMediaFile()` without `'file'`).
7. **Inverted volume keys**: on the focused volume arc, **Left and Up raise** the volume and Right/Down lower it (js:404-421) — the reverse of the seek arc and of Batman Begins.
8. **Keyboard on EQ**: focused band ↑/→ +1, ↓/← −1; balance ±10; TruBass/WOW ±6; grips ±20 px.
9. **Hidden skin-sound toggle**: the EQ's heartbeat button.
10. **Speaker-size pictures**: the speaker name is a bitmap (`speaker_0/1/2.png`, "small/medium/large speakers") swapped by `toggleSpeaker` via `eval` — the importer lists `speaker_1/2.png` as unreferenced, but they are reached by concatenation (js:667, 698). No truly unused images.
11. **Info window**: an 8-still gallery (Patience and Tom Lone's basketball game, Laurel Hedare in furs, Patience with tousled hair, Ophelia, Laurel at her desk, Catwoman in her mask), a 3-page synopsis, a trailer page with four bandwidth choices streaming `.asx` trailers from `raincloud.warnerbros.com`, and web links (Catwoman downloads page, Windows Media Player 9 Series). Hotspots appear only after the page fade completes.
12. **Through-the-shutter clicks**: before the intro opens the shutter (first second), the logo, volume, seek and mute are live underneath the passThrough disc.
13. **Quirks**: `visView.timerInterval` lines throw (§4.5); `updateMetadata` title duplication (§7); `navCheck` tests `infoMode==infoMode`; `onChangeMainPlayerState` is an empty shell; `vidCheck` pref written but never read; missing `pl_dropdown.png` / `pl_dropdown_back.png`; the speaker label's `upToolTip="wmpprop:eq.currentSpeakerName"`; both transport buttongroups use identical art at the same spot (split only to give the second group custom elements).

---

## 9. Runtime requirements

- Same object model as HL2 §9 (no media-library APIs).
- `view.timerInterval` as a one-shot (1000 → 0); view-id writes from script throw.
- Animated GIFs for **every** button state (play-once), inside buttongroups too; GIFs restart on state change.
- `customSlider` film strips **vertical** as well as horizontal (balance 132×306 / 18, TruBass/WOW 98×234 / 13), with `transparencyColor`.
- `button` with `enabled=false` used as tooltip-bearing labels; `alphaBlendTo` on buttons.
- `eval` for image swaps.
- Fonts: Georgia 8 bold, Impact 8 bold, Verdana 8 bold.

---

## 10. Web-port notes

1. Gate the intro on the first click (the shutter sound starts at 1 s) and replay the button shimmer then.
2. Vertical custom-slider strips need support the shared `CustomSlider` doesn't have.
3. Dead links (`catwoman.warnerbros.com`, the WMP 9 page, `.asx` trailers) → Internet Archive.
4. The playlist's drop-down maps onto `PlaylistControl`'s album selector.
5. Video window and drawer out of scope.

---

## Port notes

Ported in `components/skins/catwoman/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `info-view.tsx`, `extras.tsx`), 2026-12-01.

Album window: the black-leather frame with the visualization window's ◀ ▶ tab (flips between the info page and the zoomed cover), close tab and grip (`side-views.tsx` `AlbumView`), 360×290 (min 297×201) left of the player (where the closed-by-default info window also opens), opened by clicking the display's scrolling metadata. That text's click area is cut to its line (13 px of WMP's 30) so the volume and seek arcs under it keep their drags. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**What's ported**
- **Main window**: keyed body shape, glass font cover, metadata marquee (Georgia 8 bold white), the seven-button knuckle cluster (two identical WMP buttongroups merged into one), pause over play, logo, volume and seek arcs (kit `CustomSlider`, 11-frame strips), mute, vis/playlist/EQ knuckles, min/full/close tabs, the bitmap clock with dash, Z/X/C/V/B hotkeys, arrow keys on the focused arcs (volume keys inverted as in the original).
- **Shutter**: `introStart` / `toggleShutter` ported statement for statement; the steel emblem shows until the first click, then the 1 s view timer opens the cat's eye with `shutter2.wav`; the ◎ knuckle closes/reopens it (`shutter.wav`), hiding the logo, volume, seek and mute while closed. The closed still sits under the closing GIF.
- **Playlist**: eight-piece leather frame, shuffle/repeat strip on its `pl_set_do` backing, kit `PlaylistControl` (its album drop-down stands in for `dropDownVisible="true"`) in #fbfbfb on #1b1a21 with the #375a82 playing row, resize grip, saved `plWidth/plHeight`.
- **Visualization**: `Visualizer`, prev/next, caption ("Effect: Preset") hidden by a free-running 6 s timer like the original, saved `visWidth/visHeight`.
- **EQ** (414×211): ten LED-strip bands, presets, reset (+balance), skin-sound switch, crossfade, balance and TruBass/WOW as **vertical film strips** (local `StripSlider`), SRS toggle with the speaker picture and TruBass/WOW labels fading to 100/255 over 300 ms (instant on open), speaker-size pictures, keyboard steps (bands ±1, balance ±10, SRS ±6).
- **Info** (349×282): Gallery (8), Trailer, About The Story (3), Web Destinations, 400/500 ms fades, hotspots after the fade.
- Sounds: `shutter2.wav` / `shutter.wav` / `win.wav`, all behind the EQ's skin-sound switch.

**Easter eggs implemented (how to trigger)**
1. Cat's-eye intro: click to power on; one second later the claws rip the emblem open.
2. Power-on shimmer: the button GIFs play once at load and again at power-on.
3. Shutter knuckle: the round knuckle in the inner row (between the folder and the "i") closes and reopens the eye.
4. Remaining-time clock by default; click the digits (or the dash) to switch; saved.
5. Logo → Catwoman site (Internet Archive, 2004).
6. Inverted volume keys (← / ↑ louder) on the focused volume arc.
7. Skin-sound switch: the EQ's middle (heartbeat) button.
8. Speaker-size pictures in the EQ.
9. L hotkey kept dead, as in the original.

**Deviations**
- The intro waits for the first click (browser audio policy); before it, the closed emblem shows.
- The `updateMetadata` title-duplication bug isn't reproduced.
- Trailer `.asx` links and web links open Internet Archive captures (2004).
- Left out: video window and drawer, file-open dialog (Open shows the library).
- Before power-on, the logo/volume/seek/mute under the passThrough emblem are clickable, as in the original.

**Not verified**
- Sound timing against the original; the compact layout; the EQ and info windows were only checked by code review (the main window's intro and open state were checked in the browser).

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- The local `StripSlider` → kit `CustomSlider` (balance, TruBass, WOW: its `layout="auto"` stacks these strips exactly as the old `img.h >= pos.h * 2` rule did). `extras.tsx` is gone (nothing else imported it).
- The info window's and the logo's Internet Archive links go through kit `openArchived(2004, url)`.
- Kept local: `clockDigits` (hours strip), `seekTip`, the frame and `sliderKey` helpers.
- Checked in the browser: volume / seek frames, EQ bands (horizontal), balance and SRS strips (vertical) at their values, a TruBass drag and arrow key; no console errors.
