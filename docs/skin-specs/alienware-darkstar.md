# Alienware Darkstar — "Alienware Darkstar" WMP skin (TheSkinsFactory, 2005)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/alienware-darkstar/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files: `aw_dark.wms` (388 lines), `dark.js` (1366 lines). No separate preview.js (`onLoadPreview()` lives in dark.js). Assets: 206 files in `public/skins/alienware-darkstar/`, about 2.7 MB; the 78 intro frames (`shutter_f1..f78`, 295×297) were shipped as PNG and converted to WebP by the importer (1.4 MB), and the manifest keeps the `.png` keys. Sounds: `click.wav` (0.46 s), `shutter_open.wav` (4.73 s, converted to MP3).

The third Alienware skin by TSF, after Teleport (2004) and Invader (2005). It uses TSF's 2005 multi-window template (the same controlView + preference mailboxes, playlist, vis overlay and video window code as World of Warcraft, S.T.A.L.K.E.R. and Invader), with a much simpler main window: a 78-frame script-driven shutter and a pulsing playback animation. Alienware's 2005 Invader page mentions "Darkstar" alongside AlienMorph and ALXMorph (docs/skin-history.md §5); nothing else about this skin is documented online.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `Alienware Darkstar` (wms:9) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2005. Alienware Corporation. All Rights Reserved.` |
| Header comments | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / Alienware Darkstar" (wms:1-7, js:1-7) |

**Main window: 456 × 456** (`main_back.png` 456×456, magenta cut-out = window shape). Preview `preview.png` 454×453 (the closed state: the alien-head plate over the centre).

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mediaSwitcherView` (wms:12) | bg `preview.png` | 0×0 | chooser thumbnail; `onLoadPreview()` (js:9-16) zeroes the view and sets `theme.currentViewID="controlView"` | WMP | – |
| `controlView` (wms:14-17) | – | invisible | controller: `onLoadSkin()` (js:18-47) resets `vidViewer`/`exitView`, reopens views whose `xxxViewer` pref is "true" (pl, eq, vis, **info: no such view**), opens `mainView`, sets pref `shutter="idle"`; 100 ms timer `checkViewStatus()` (js:51-92) polls `remoteCallPl/Eq/Vis/Info`, `minimizeView`, `exitView`; first tick runs `checkControlPlayerState()` (js:99-114: auto-opens `videoView` for video media); hidden `<video>`; `onKeyPress=viewHotKeys()` | theme load | pref `exitView` |
| `mainView` (wms:19-132) | 456×456 | 456×456 | the four-pointed "dark star" player; `timerInterval=1500`, `onTimer=timerEvent()` (intro + shutter sequencer) | always | its Close (`exitView`); `mainShutDown()` (js:708-710) saves `exitView=true` and `seekStatus` |
| `eqView` (wms:136-191) | 278×181, min 325×235, resizable | **forced 325×235** by `loadEQPrefs()` (js:786-803); no resize grip | EQ, balance, SRS WOW, skin-sound switch | ||| arm button → `remoteCallEq` | its × / toggle |
| `visView` (wms:194-277) | 278×181, min 340×181, resizable | saved `visWidth/visHeight` else 340×181 (`onLoadVis`, js:1170-1181) | visualization + hover overlays | ✱ arm button → `remoteCallVis` | its × / toggle / **auto-closes when video plays** (js:1190-1214) |
| `plView` (wms:281-321) | 278×181, min 380×220, resizable | saved `plWidth/plHeight` else 380×220 (`loadPlPrefs`, js:714-729) | playlist | ≡ arm button → `remoteCallPl` | its × / toggle |
| `videoView` (wms:325-385) | 278×296, min 278×296 | snaps to video×zoom + (26,165); 304×333 idle | video + slide-out video-settings drawer | **auto** by controlView for video media | its × (**stops playback**, js:622-632) / auto-closes for audio |

There is **no `infoView`** although the script handles one everywhere (see §8.6).

Mailbox protocol (identical to WoW/STALKER): buttons write `remoteCallX="true"`; the controller's 100 ms tick calls `toggleView(view, pref)` (js:611-620: close and clear the pref if open, else open) and clears the mailbox; every view's onLoad saves `xxxViewer="true"`; `closeView(id)` (js:622-632) saves "false" and closes (and stops playback for the video window).

---

## 2. Look

- **Main window**: a black, four-pointed throwing-star / shuriken shape with brushed-steel blade edges (top-left, top-right, bottom-left, bottom-right points), ribbed armour plates and red indicator lights. In the centre a black glass control panel:
  - top row of five pill buttons (`m_top`, 151,140): speaker (mute), folder (open), ⧉ (return to full mode), − (minimize), × (close);
  - a trapezoid display holding a tiny red scrolling title (`metadata`, Arial 7, #FF1425) and red seven-segment-style digits for the clock (`time.png`, 15 px per digit);
  - the chrome Alienware alien head in concentric rings; red `ALIENWARE` wordmark under it (a link button);
  - bottom row of four pills: ⏮ ⏹ (`m_left`) and ▶ ⏭ (`m_right`), with a ⏸ overlay over ▶ while playing;
  - left and right vertical red LED bars labelled VOL and SEEK (customSliders, 31 frames each).
- **Arm buttons** (round, 27×27, on the star's armour): ≡ playlist (81,128, left arm), ||| EQ (299,81, top arm), ◎ shutter (331,227, right arm, 25×25), ✱ vis (347,301, right-lower arm), i (127,348, bottom arm). Each has a red "on" light next to it (`m_pl_on`, `m_eq_on`, `vis_on`, `info_on`) that lights while its window is open.
- **Shutter closed** (= `preview.png`, `shutter_static.png`, frame 1): a black square plate with a big brushed-chrome alien head covering the whole control panel.
- **Playback animation** (`m_playback_anim.gif`, 143×109, 19 frames × 100 ms, looping): red light pulses running round the rings beside the alien head.
- **Side windows** (pl/vis/eq frame): dark gunmetal 9-slice frame with chrome vertical rails at the edges, a × tab top-right (`f_close`), resize grip bottom-right (`f_resize`, pl/vis only), and a black 2-button pill set top-left (shuffle/repeat on the playlist, ◀ ▶ on vis).
- **EQ** (`eq_back.png` 306×192): ten red LED-ladder band sliders, BALANCE L/R ladder, "SRS WOW EFFECTS", TRUBASS and WOW EFFECT ladders; preset name and speaker size as **bitmap labels** (`eq_0..eq_21.png` "DEFAULT" … "CUSTOM"; `speaker_0..2.png` "HEADPHONES" / "NORMAL SPEAKERS" / "LARGE SPEAKERS"); white text on black pills.
- Colours: Alienware red `#FF1425` (title, playlist highlight), `#c3c3c3` playlist text, `#c85c1f` under the vis overlay art (template default).

---

## 3. States & modes

### 3.1 Main view

| Element | Pos / size | zIndex | Initial |
|---|---|---|---|
| `mainBack` | 0,0 456×456 | 1 | visible (window shape) |
| `mainBackFrame` (display, transport, volume, seek, top row, logo) | full view | 10 | **hidden** |
| `playBackAnim` | 155,170 143×109, passThrough | 29 | alphaBlend 0 |
| time digits subview | 189,176 | 30 | visible (under the shutter) |
| `shutterAnim` | 80,80 295×297, passThrough, `onEndAlphaBlend=onEndShutterBlend()` | 30 (after the digits in document order, so above them) | `shutter_static.png`, alpha 255 |
| `mainBackSet1` (pl, eq buttons + their lights) | full view | 50 | **hidden** |
| `mainBackSet2` (info, vis, shutter buttons + lights) | full view | 50 | **hidden** |

The arm buttons sit above the shutter (z 50 > 30); the shutter frames paint the same icons underneath so they look identical while hidden.

### 3.2 Intro / shutter state machine (`timerEvent()`, js:116-170; `toggleShutter()`, js:203-232; `onEndShutterBlend()`, js:234-242)

Globals: `introStatus=false`, `animIndex=1`, `shutterStatus=false` (false = open/opening), `shutterCheck=false`; preference `shutter` ∈ {"idle", "true" (closing), "false" (opening)}, reset to "idle" by `onLoadSkin`.

| State | Trigger | Actions | Timer |
|---|---|---|---|
| Load | – | plate (frame 1) over the panel, everything else hidden | 1500 ms |
| Intro | first tick | `shutter_open.wav` (animIndex==1); animIndex 2; frame f2 | → **50 ms** (never set back) |
| Intro | ticks | animIndex++ → `shutter_f{n}.png` | 50 ms |
| Intro end | animIndex reaches 78 | introStatus=true; `shutterAnim.alphaBlendTo(0,500)`; display + arm buttons visible | 50 ms, keeps running |
| Open, idle | every tick | `checkOnState()` (lights), pref `shutter`=="idle" → nothing | 50 ms |
| Open | click ◎ "Close Shutter" | `shutterAnim.alphaBlendTo(255,500)` (frame 78 fades back in); tooltip → "Open Shutter"; display + arm buttons hidden; shutterStatus=true; shutterCheck=true | |
| Closing | fade ends at 255 (`onEndShutterBlend`) | pref `shutter`="true"; **`shutter_open.wav`**; shutterCheck=false | |
| Closing | ticks | animIndex-- (78 → 1), frame swaps | 50 ms |
| Closed | animIndex reaches 1 | pref `shutter`="idle"; **arm buttons visible again** (display stays hidden) | |
| Closed | click ◎ "Open Shutter" | display + arm buttons hidden (already); tooltip → "Close Shutter"; shutterStatus=false; pref `shutter`="false"; **`shutter_open.wav`**; shutterCheck=true | |
| Opening | ticks | animIndex++ (1 → 78) | 50 ms |
| Open | animIndex reaches 78 | pref "idle"; `alphaBlendTo(0,500)`; display + arm buttons visible; the fade's end runs `onEndShutterBlend` with alpha 0 → shutterCheck=false | |

So: closing = 0.5 s fade-in of the last frame, then the sound and the 78 frames backwards (3.85 s); opening = sound and 77 frames forwards (3.85 s), then a 0.5 s fade-out. While a sequence runs every arm button (including ◎) is hidden, so it can't be interrupted. In the **closed** state only the arm buttons work: transport, volume, seek, the window buttons (close, minimize, return) and the logo are hidden under the plate.

### 3.3 Time display (`drawSeekDigits`, js:359-383; `SetTimeShowState`, js:385-407; `setTimeStatus`, js:255-278)

Four digit windows (15×12) over the 150×11 strip `time.png` (digits 0-9), shifted with `left = -digit*15`: minutes tens at x 5, units at 20, `time_sign.png` colon at 36, seconds tens at 41, units at 57 (all relative to 189,176). Driven by the seek slider's `value_onchange`, which the view sets from `currentPosition_onchange`, so the digits also **follow a seek drag**. Returns early with an empty playlist (digits stay at 00:00). Minutes ≥ 100 push the tens digit off the strip (blank).

Pref `seekStatus` "true" = remaining time (`duration - position`), "false" = elapsed. Clicking any digit toggles it (tooltips: elapsed mode "Click to show remaining time", remaining mode "Click to show elapsed time" — the `locSub` ids are named the other way round, wms:128-129).

### 3.4 Playback animation (`checkPlayerState`, js:280-315)
playState 2 (paused) → `playBackAnim.alphaBlendTo(0,500)`; 3 (playing) → `alphaBlendTo(255,500)`; Stop unavailable → `alphaBlendTo(0,500)`. The GIF loops all the time; only its alpha changes.

### 3.5 EQ SRS state
`setSrsEffect()` (js:737-749) toggles `eq.enhancedAudio`; `setSrsOn()` fades TruBass and WOW sliders to 255 (500 ms), `setSrsOff(speed)` to **100** (500 ms; 0 ms on window load), and swaps their cursor. The speaker button is `enabled="wmpprop:eq.enhancedAudio"`.

### 3.6 No colour modes, no mini mode.

---

## 4. Intro/outro & animations

- **Intro** (every load): 1.5 s still plate, then 77 frames at 50 ms = **3.85 s** with `shutter_open.wav` (4.73 s) starting at the first frame, then a 0.5 s fade. Total ≈ 5.85 s. The frames: the chrome alien-head plate tilts back on its lower edge, showing an "ALIENWARE" engraved edge, folds flat, spins round a corner while red lights strobe in the armour behind it, then swings back up as the control panel (frames ~62-69), whose trapezoid flashes **"MAGNETIC ANCHOR ENGAGED"** in red (frames 70-77, ≈0.4 s) before settling on the plain panel (frame 78).
- **Close** = intro reversed (fade-in of f78, then f78 → f1 with the same sound); **open** = intro without the 1.5 s wait.
- **Hover glows**: every main-window button has a 6-frame × 100 ms hover GIF (`m_*_hov.gif`, loop 0 = repeats while hovered). The side windows use static hover PNGs.
- **Vis overlays**: artist/title band and rating fade in (200 ms) on mouse move, out (400 ms) on mouse-out once media is open; effect-name band fades in (200 ms) over the ◀ ▶ pills and out (500 ms).
- **SRS sliders** fade 500 ms (§3.5).

---

## 5. Sounds

`checkSoundPref(file)` (js:417-421) plays only when pref `soundFX`=="true" (defaulted by `loadSoundPrefValue()`, js:410-415, in `mainStartUp`).

| File | Duration | When |
|---|---|---|
| `shutter_open.wav` | 4.73 s | first intro frame (js:125); shutter re-open click (js:229); close, when the fade-in of the panel completes (js:239) |
| `click.wav` | 0.46 s | pl/EQ/vis arm buttons, mute, open, prev, stop, pause, play, next (wms), EQ nav/reset/skin-sound/crossfade/SRS/speaker, playlist shuffle/repeat, vis prev/next, video zoom/drawer |

Not clicking: shutter, info, logo, return to full mode, minimize, close, window × buttons, sliders. The EQ skin-sound switch plays its click *before* toggling, so turning sounds off clicks and turning them on is silent.

---

## 6. Controls map

### mainView
| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| `plButton` (Set1) | 81,128 · 27×27 | `m_pl_no/hov.gif/do` | click + `remoteCallPl`; tooltip Show/Hide Playlist (`updateToolTip` on mouse-over) |
| `eqButton` (Set1) | 299,81 | `m_eq_*` | `remoteCallEq`; Show/Hide Equalizer |
| `eqOn` / `plOn` lights | 290,117 / 118,152 · 14×14 | `m_eq_on`, `m_pl_on` | visible while `eqViewer`/`plViewer` (`checkOnState`, js:172-201) |
| `metadata` | 176,165 · 101×30 | Arial 7 #FF1425, centred, scrolling 80 ms / 2 px, passThrough | §7 |
| `volume` | 136,153 · 15×143 | `volume.png` 31 frames, `volume_map.png` | ↔ volume, unmutes, tooltip = value; `volKey` |
| Top group | 151,140 · 154×25 | `m_top_no/hov.gif/do/do_hov`, `m_top_map.png` | #0000ff mute (sticky, Mute/Sound, click); #0033ff "Open Media File" (`openFile()`, click); #0066ff "Return To Full Mode"; #0099ff "Minimize" (pref `minimizeView`); #00ccff "Close" (pref `exitView`) |
| Logo | 164,260 · 127×24 | `m_logo_*` | `player.launchURL('http://www.alienware.com/')`, "Visit Alienware.com" |
| Left group | 151,284 · 73×32 | `m_left_*`, disabled `m_left_dis.png`, map | #0000ff prevelement, #0033ff stopelement (+ click) |
| `pausebutton` | 224,284 · 42×32, z 22 | `m_pause_*` | visible = `wmpenabled:player.controls.pause` (while playing) |
| Right group | 224,284 · 81×32 | `m_right_*`, disabled `m_right_dis.png`, map | #0000ff playelement, #0033ff nextelement (+ click) |
| `seek` | 304,153 · 15×143 | `seek.png` 31 frames, `seek_map.png` | max = duration; mouse-up seeks; tooltip "m:ss / duration" (`updateSeekToolTip`); `seekKey`; `value_onchange=drawSeekDigits(value)` |
| `infoButton` (Set2) | 127,348 | `m_info_*` | **`player.launchURL('http://www.alienware.com/')`**, "Visit Alienware.com" |
| `visButton` (Set2) | 347,301 | `m_vis_*` | `remoteCallVis`; Show/Hide Visualizations |
| `shutterButton` (Set2) | 331,227 · 25×25 | `m_shutter_*` | `toggleShutter()`; "Close Shutter" / "Open Shutter" |
| `visOn` / `infoOn` | 323,291 / 114,292 | `vis_on`, `info_on` | lights |
| Time digits | 189,176 | `time.png`, `time_sign.png`, `time_dash.png` | click toggles elapsed/remaining |

### plView (w×h, default 380×220)
Frame (§2); pill group at 12,0 (`pl_set_*`, `pl_set_map.png`): #0000ff shuffle, #0033ff repeat (sticky, "Turn Shuffle On/Off", "Turn Repeat On/Off", click); × at w−40,0 → `closeView('plViewer')`; `playlist1` in `plFrame` at 13,25 · (w−26)×(h−50): bg #000000, text #c3c3c3, playing #ffffff on #FF1425, disabled #556382, columns `# / Title / Artist / Album / Type / Length`, drop-down visible (art `pl_dropdown.png`/`pl_dropdown_back.png` **missing**), status "Selected: %SelectedDuration%" / "Total Time: %duration%"; resize grip `f_resize.png` at w−30,h−22 ("Resize - Use Mouse or Arrow Keys", `viewResizer` ±20 px). Size saved on close (`savePlPrefs`).

### visView (default 340×181)
Pill group at 12,0 (`vis_nav_*`, `pl_set_map.png`): "Previous Visualization" / "Next Visualization" (click); mouse-move/focus → `showVisEffectsText()`, mouse-out/blur → `hideVisEffectsText()`. × at w−40. `visFrame` at 13,25 · (w−26)×(h−50): `visMeta` (artist 12 pt, title 14 pt bold, white), `visRating` (5 stars, "Rate Song" / "Rated" / "Rating" / "Auto Rated", `vis_star_big` when the playlist is empty), `visName` band (effect − preset), windowless effects. Grip at w−30,h−22. Size and effect saved on close.

### eqView (325×235; content in `eq_back.png` at 10,22)
| Control | Pos (in eq_back) | Action |
|---|---|---|
| `eq1..eq10` | 16+15(n−1), 8 · 15×131 | `eq_slider.png` 25 frames; −14..14 ↔ `gainLevelN`; `setPresetText()`; `eqKey` ±1 |
| Nav group | 10,140 · 166×23 | Previous / Next Equalizer Preset (click) |
| `presetText` | 49,145 | `eq_<currentPreset>.png` (0 DEFAULT … 20, 21 CUSTOM); tooltip = preset title |
| Buttons group | 186,10 · 113×29 | #0000ff Reset (eq + balance 0); #0033ff skin sounds (sticky); #0066ff crossfade (sticky, window 7000 ms) |
| `balance` | 193,59 · 99×14 | `eq_balance.png` **19 frames stacked vertically** (top = L); −100..100; tooltip = value; ±10 |
| SRS group | 186,96 · 38×67 | #0000ff SRS WOW (sticky); #0033ff "Next Speaker Size" (enabled with SRS), `toggleSpeaker()` |
| `speakerText` | 224,139 | `speaker_<size>.png`, disabled, tooltip = speaker name |
| `truBass` / `wowEffect` | 76,170 / 227,170 · 65×15 | `eq_slider2.png` **12 frames stacked vertically** (top = 0); enabled with SRS; alpha 255/100; ±9 |
× at w−40. No resize grip.

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:319-357): on `status_onChange` with media open: "status - author - title"; on `currentPlaylist_onChange` with media not open: "author - title"; scrolling only when the text is wider than 101 px.
- **Clock**: custom digit bitmaps, elapsed or remaining (§3.3); seek tooltip "m:ss / duration".
- **Playlist**: WMP playlist control with drop-down, shuffle/repeat, size remembered.
- **EQ / SRS / balance / crossfade** as above, plus the skin-sound switch.
- **Visualization**: shared `mediacenter.effectType/effectPreset`; ratings write `UserRating`.
- **Video**: auto-opening window with zoom (100 → 150 → 200 → 75 %), snap-to-video, and a slide-out drawer of four sliders (contrast/brightness/saturation/hue, each with an invisible `shim.png` "Reset" button on its label). Closing it stops playback.

---

## 8. Easter eggs & hidden behaviours

1. **"MAGNETIC ANCHOR ENGAGED"**: a red message hidden in intro frames 70-77 (`shutter_f70..f77`), visible for about 0.4 s as the control panel locks into place. It flashes on every intro and every re-open, and (backwards) at the start of every close. Trigger: load the skin, or close and reopen the shutter. Nothing in the script refers to it; it lives only in the frame art.
2. **The shutter** (◎, 331,227 on the right arm; wms:76, js:203-242): closes the alien-head plate over the panel (0.5 s fade, then sound + 78 frames backwards); click again to replay the opening sequence. While closed, only the arm buttons work: you cannot stop, pause, close or minimize from the main window.
3. **Clickable clock** (wms:83-106, js:385-407): click the red digits to switch between elapsed and remaining time.
4. **The missing minus sign** (wms:85-87): remaining-time mode sets `timeDash.visible=true`, but the dash's parent subview is `visible="false"`, so the "−" never appears and remaining time looks exactly like elapsed time (only the tooltip tells them apart).
5. **The clock flips mode on every launch** (js:690-706, 703-706): `loadMainPrefs()` stores the *inverse* of the saved `seekStatus` in a global and then calls `SetTimeShowState()`, which toggles the preference; `mainShutDown()` saves that global back. Net effect: the first launch shows remaining time, the next elapsed, then remaining… and a click during a session is forgotten at shutdown.
6. **The cut "Alienware Information" window**: the script carries a whole info-window implementation for a view that does not exist — `locShowInfo`/`locHideInfo` "Show/Hide Alienware Information" (wms:124-125), `remoteCallInfo` (js:75-79), `infoViewer` in `onLoadSkin`/`checkOnState`, `loadInfoPrefs`, `showInfo`, `infoNavNext/Prev`, `navCheck`, `endAlphaBlend` with a 7-page gallery and a web page (js:1075-1160) — copied from Alienware Teleport's info view. The **i** arm button was repointed at `http://www.alienware.com/` instead ("Visit Alienware.com", wms:72), so the skin has **two** alienware.com links (the red ALIENWARE logo is the other), and the red `info_on.png` light next to the i button can never light up.
7. **Window lights**: the red dots beside ≡, ||| and ✱ light up while their window is open (polled every 50 ms once the intro has finished).
8. **Seek-scrub preview**: dragging the SEEK bar runs the clock to the drag position before you let go.
9. **Playback pulse**: red light pulses circle the alien head while playing; fade out on pause/stop.
10. **Winamp hotkeys** (`viewHotKeys`, js:437-466, on every view): Z previous, X play, C pause, V stop, B next, **L open file** (works: `openFile()` opens the file dialog).
11. **Keyboard on focused controls**: volume Right/Up +5, Left/Down −5 (clamped, unmutes; js:557-581); seek **Left/Down −10 s, Right/Up +10 s** (js:583-607); EQ bands ±1 dB; balance ±10; TruBass/WOW ±9 (`sliderKey`); resize grips ±20 px.
12. **Hidden skin-sound switch**: the middle pill (waveform) of the EQ's top button group ("Turn Off Skin Sounds").
13. **Bitmap labels**: the EQ preset name and speaker size are pictures (`eq_0..21.png`, `speaker_0..2.png`), not text; speaker size 0 is labelled "HEADPHONES".
14. **Self-managing windows**: the video window opens itself for video, the vis window closes itself for video, closing the video window stops playback.
15. **Template leftovers and bugs**:
    - `<effects visible="wmppprop:visFrame.visible">` (typo, wms:261) and `visMeta`/`visRating` `visible="wmpprop:mainModeVis.visible"` (no such element, wms:223/228).
    - `loadVisPrefs`, `saveVisPrefs`, `checkVisualsPlayerState`, `displayVisText`, `hideVisText` (js:863-904) are dead (the view uses `onLoadVis`/`onCloseVis`; `visEffectsText` doesn't exist).
    - The main view's timer never stops: after the intro it runs every 50 ms for the life of the skin.
    - `checkVideoPlayerState`'s `!player.currentMedia.ImageSourceWidth>0` precedence bug (js:1018).
16. **Unreferenced images** (importer report): `m_left_hov.png`, `m_right_hov.png`, `m_pause_hov.png`, `m_top_hov.png` (static, un-animated hover states, superseded by the GIFs), `vid_drawer_sub.png` (43×23, fully transparent). Referenced but never visible: `info_on.png` (§8.6), `time_dash.png` (§8.4). Referenced but missing: `pl_dropdown.png`, `pl_dropdown_back.png`. Video only: `vid_*`, `shim.png`.
17. **Preferences**: `plViewer, eqViewer, visViewer, infoViewer, vidViewer, vidCheck`; mailboxes `remoteCallPl/Eq/Vis/Info, minimizeView, exitView`; `shutter`; `seekStatus`; `soundFX`; `plWidth, plHeight, visWidth, visHeight, videoWidth, videoHeight`; `vidSnapper`; `drawerStatus`.

---

## 9. Runtime requirements

- TSF 2005 template object model (see world-of-warcraft.md §9): player/controls/settings/currentMedia/currentPlaylist, `theme.openView/closeView/loadPreference("--")/savePreference/playSound/openDialog`, `view.timerInterval/minimize/close/size/returnToMediaCenter`, `mediacenter.effectType/effectPreset/videoZoom`, `eq.*`, `vidset.*`, `getItemInfo/setItemInfo("UserRating")`.
- `view.timerInterval` re-programmed from 1500 to 50 inside `onTimer`.
- `subview.backgroundImage` swapped every 50 ms through 78 numbered PNGs; `alphaBlendTo` with `onEndAlphaBlend` that reads `alphaBlend`.
- customSliders with horizontal strips (volume, seek, EQ bands) and **vertically stacked** strips (balance, TruBass, WOW), all with grayscale position maps.
- Buttons inside an invisible subview stay invisible even when their own `visible` is set (§8.4).
- `transparencyColor="#ff00ff"` on the main background, shutter and digit windows.

---

## 10. Web-port notes

- The 78 WebP frames (1.4 MB) must be decoded before the intro starts or the swaps flash: preload them behind the closed plate (the first tick is 1.5 s after power-on anyway) and draw them on a canvas.
- `shutter_open.wav` plays 1.5 s after load: gate the intro on the first click.
- `launchURL('http://www.alienware.com/')` → Internet Archive snapshot from 2005.
- `openFile()` (open pill, L key) → show the playlist/library.
- Drop the video window (music plays as audio) and the controlView's video auto-open.
- The EQ's balance/TruBass/WOW strips are vertical stacks the kit's `CustomSlider` doesn't handle (Halo 2's `StripSlider` does).

---

## Port notes

Hand-port in `components/skins/alienware-darkstar/`: `index.tsx` (controlView mailboxes, window state and sizes, skin sounds, hotkeys), `main-view.tsx` (the star: shutter state machine, playback pulse, digit clock, transport), `side-views.tsx` (playlist, visualization, equalizer and their shared 8-slice frame), `extras.tsx` (the shutter frame loader and canvas). Template pieces are imported from `components/skins/world-of-warcraft/tsf-template.tsx` (`useControlView`, `remoteCall`, `useAlphaBlend`, `ResizeGrip`, `useSaveViewSize`, `loadViewSize`, `VisScreen`) and the vertical-strip slider from `components/skins/halo-2/extras.tsx` (`StripSlider`).

Album window: the visualization window's 8-slice frame, × and resize grip with its ◀ ▶ strip flipping between info and art (`side-views.tsx` `AlbumView`), 360×300 (min 340×220) left of the star (where the visualization window, closed by default, also opens), open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the title marquee (through a new `remoteCallAlbum` mailbox).

**Ported**
- Main window: shaped star, control panel (title marquee in Arial 7 #FF1425, VOL and SEEK LED bars, top pill row with sticky mute and its hover-down art, logo, prev/stop and play/next groups with their disabled art, pause overlay while playing), the five arm buttons with Show/Hide tooltips and their red window lights, every animated hover GIF.
- Intro / shutter (`timerEvent()`, `toggleShutter()`, `onEndShutterBlend()`, statement for statement): the plate waits for the first click (and for the 78 frames, which load in the background behind it), then 1.5 s later `shutter_open.wav` and frames f2..f78 every 50 ms, then a 500 ms fade. Close = 500 ms fade-in of f78, then the sound and f78..f1; open = sound and f1..f78, then the fade. The arm buttons hide during a sequence; only they come back when closed. The view timer keeps running at 50 ms afterwards, as in WMP.
- Playback pulse (`checkPlayerState()`): fades in over 500 ms while playing, out on pause/stop.
- Digit clock (`drawSeekDigits()`): `time.png` digits, follows a seek drag, click toggles elapsed/remaining with the original tooltips; the launch-to-launch flip of `seekStatus` (loadMainPrefs/saveMainPrefs); the minus sign stays hidden (its subview is invisible).
- Sounds: `click.wav` and `shutter_open.wav` exactly where `checkSoundPref()` is called; the `soundFX` preference is read at play time and defaults to on.
- controlView mailboxes (`remoteCallPl/Eq/Vis/Info`, `minimizeView`, `exitView`) polled every 100 ms; open windows persist; playlist and vis sizes persist.
- Playlist: music library (`PlaylistControl`, #c3c3c3 on black, playing row white on #FF1425), shuffle/repeat, resize grip (mouse or arrow keys).
- Visualization: simulated effect, prev/next with the effect-name band, artist/title and rating overlays (shared template code), resize grip.
- Equalizer (325×235): 10 LED-ladder bands (±1 dB on arrow keys), preset prev/next with the **bitmap preset name** (`eq_N.png`, 21 = CUSTOM), reset (+ balance), skin-sound switch (clicks before toggling), crossfade, balance (19-frame vertical strip, ±10), SRS WOW, speaker size with its bitmap label (`speaker_N.png`), TruBass/WOW (12-frame vertical strips, ±9) fading to alpha 100 when SRS is off.
- Hotkeys Z/X/C/V/B and L (opens the playlist/library).

**Easter eggs and how to trigger them**
1. **"MAGNETIC ANCHOR ENGAGED"**: watch the end of the intro (or reopen the shutter): the red message flashes in the trapezoid for ~0.4 s as the panel locks in.
2. **Shutter**: the round ◎ button on the right arm. Closing replays the intro backwards under the alien-head plate; only the arm buttons work while closed. Click again to reopen.
3. **Clickable clock**: click the red digits to switch elapsed/remaining (no minus sign, as in the original; the tooltip says which mode you're in).
4. **Clock mode flips every launch**: reload the page; the first visit shows remaining time, the next elapsed, and so on, whatever you clicked.
5. **Scrub preview**: drag the SEEK bar and watch the digits.
6. **Playback pulse**: press play; red pulses circle the alien head.
7. **Two alienware.com links**: the red ALIENWARE wordmark and the **i** arm button (the cut info window's button) both open the 2005 Internet Archive snapshot of alienware.com. The **i** light never comes on.
8. **Window lights**: open the playlist, EQ or vis window and the red dot beside its arm button lights.
9. **Hidden skin-sound switch**: EQ window, the waveform pill in the top button group.
10. **Keyboard**: Z/X/C/V/B, L; focused VOL ±5 (unmutes), SEEK ±10 s (Left/Down back), EQ bands ±1 dB, balance ±10, TruBass/WOW ±9, resize grips ±20 px.

**Deviations**
- Left out: the video window (with its zoom, snap-to-video and video-settings drawer), the controlView's video auto-open and the vis window's auto-close for video, the file-open dialog ("Open Media File" and L show the library).
- The `shutter` preference mailbox is a ref (only the main view reads it; `onLoadSkin` reset it to "idle" on every load anyway).
- `checkOnState()` is derived from the open windows rather than polled; the lights only show once the arm buttons do, so it looks the same.
- `mainShutDown()`'s `exitView=true` is not written (closing the main view alone doesn't exist here); its `seekStatus` save is.
- The intro additionally waits for the shutter frames to load (they normally arrive well within the 1.5 s first tick).
- Remaining time is clamped at 0 when the duration isn't known yet.
- The playlist has no "Type" column and no WMP status bar ("Selected:" / "Total Time:").
- `UserEffectiveRating` is 0 (no play counts), so the auto-rated stars never show.

**Kit gaps worked around locally**
- `extras.tsx`: a frame-sequence loader (`useShutterFrames`) and canvas player (`FrameCanvas`) for the 78 WebP frames; the kit has no progressive frame-sequence support.
- Vertical (stacked) customSlider strips: `StripSlider` from `halo-2/extras.tsx`.
- Bitmap labels with tooltips (presetText / speakerText) are plain `Picture`s with a `title`.

**Verified in the browser**: intro after the first click (ends on the open panel), close and reopen of the shutter, the playlist, EQ and vis windows open with their lights, no console errors.
**Not verified**: sounds (headless), the exact frame timing against a real WMP, hover GIFs, the clock's launch-to-launch flip (code-reviewed only), compact layout.

### Kit migration

- From the kit: `useControlView`, `remoteCall`, `loadViewSize` / `useSaveViewSize`, `VisScreen` (`components/wmp/tsf.tsx`), `useAlphaBlend` (`motion.tsx`), `ResizeGrip` (`window.tsx`); the EQ balance / TruBass / WOW strips are the kit `CustomSlider` (previously the same component through `halo-2/extras.tsx`'s re-export).
- Shutter frames: `extras.tsx` is now one `SHUTTER = new FrameSequence({ first: 1, last: 78, w: 295, h: 297, src })` (`frames.tsx`); `useShutterFrames()` → `useFramesLoaded(SHUTTER)` (same in-order streaming, six at a time, settled when all 78 arrived or failed), and the canvas is the kit `FrameCanvas seq={SHUTTER}` with `pointerEvents: "none"` (only rendered for frame ≥ 1, so its frame-0 clear never runs).
- Clock: the local `digitsOf()` was statement-for-statement the kit's `seekDigits()`, and each digit window is now a `DigitCell` (same 15×12 window, offset, tooltip, role and click). Both alienware.com links go through `openArchived(2005, …)` (same URL).
- Kept local: the vis prev/next group's wrapper div, because aw_dark.wms puts `onMouseMove` / `onMouseOut` / `onFocus` / `onBlur` on the buttongroup itself, not on its elements; `withClick`, the frame slices, the bitmap preset / speaker labels.
- Verified in the browser (2026-12-01): all 78 frames requested at load; the intro plays on the canvas and fades out; close (fade in, frames backwards to the alien head) and reopen; clock cells and the elapsed / remaining toggle; EQ strips and balance keys; vis band hover / leave; both alienware.com links; no console errors.
