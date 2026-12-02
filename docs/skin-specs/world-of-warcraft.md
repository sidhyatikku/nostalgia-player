# WoW — "World of Warcraft" WMP skin (TheSkinsFactory, 2005)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/world-of-warcraft/source/`. Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source files analysed (UTF-8 copies): `text/WoW/warcraft.wms` (538 lines), `text/WoW/warcraft.js` (2602 lines), `text/WoW/preview.js` (14 lines). Assets: `skins/WoW/` (235 files incl. 2 text files; **no .wav files**). Line numbers below refer to these copies (`wms:N`, `js:N`).

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `World of Warcraft` (wms:10) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2005, Blizzard Entertainment. All rights reserved.` |
| Header comment | "The Skins Factory / http://www.theskinsfactory.com / info@theskinsfactory.com / World of Warcraft" |
| Script copyright | js:680-683 "All scripts are Copyright © 2004. The Skins Factory, Inc." |
| Template | TSF multi-window template (shared with STALKER): an invisible `controlView` that opens/closes floating windows via preference "mailboxes". |

**Main window: 303 × 342** (`mainView`, background `main_back_1.png`/`main_back_2.png`, both 303×342, magenta #FF00FF = window cut-out).

### Views

| id | Declared size | Effective size | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `previewView` (wms:12) | none (bg `preview.png` 303×342) | 0×0 | Skin-chooser thumbnail. `onLoadSkinPreview()` (preview.js) sets `view.width=view.height=0`, clears bg, sets `theme.currentViewID="controlView"`. | WMP | immediately replaced |
| `controlView` (wms:14-17) | none | invisible | Controller. `onLoad=onLoadSkin()` opens persisted views + `mainView` (js:9-38). `timerInterval=100`, `onTimer=checkRemoteViewStatus()` polls preference mailboxes. Contains hidden `<video visible="false" enabled="true"/>`. Player `PlayState/OpenState_onchange=onChangeControlPlayerState()` auto-opens `videoView`. | theme load | `exitView` pref → `view.close()` |
| `mainView` (wms:20-97) | 303×342 | 303×342 | Main shield player. | `onLoadSkin` always | Close button (pref `exitView`) |
| `eqView` (wms:100-151) | 372×348, resizable attr `resizAble="true"` (no grip) | art is 353×219 (`eq_back_1/2.png`) | Equalizer + SRS WOW + balance | main left button lower (`btnEq`) → pref `remoteCallEq` | eq close button (`onViewClose('eqViewer')`) or toggle again |
| `plView` (wms:154-260) | 453×264, min 453×264, resizable | restored from prefs `plWidth/plHeight`, else min; height capped to 540 on load (js:1499) | Playlist + media-library listbox + search + CD rip | main left button upper (`btnPl`) → `remoteCallPl` | close button / toggle |
| `visView` (wms:263-354) | 347×264, **min 392×264** | 392×264 unless `visWidth/visHeight` saved (`autoSizeView`, js:599-618) | Visualization window with metadata + star rating overlay | main right button upper (`btnVis`) → `remoteCallVis` | close button / toggle / auto-closes when video media plays |
| `videoView` (wms:357-440) | 347×374, min 347×374 | snaps to video size × zoom + (81,183) | Video window + slide-out video-settings drawer | **auto-opened** by `controlView` when playState 2/3 and `currentMedia.ImageSourceWidth>0` and pref `vidViewer=="false"` (js:107-125) | close button (also **stops playback**, js:587-597) / auto-closes when media has no video |
| `infoView` (wms:443-533) | 347×264, **min 401×360** | forced to 401×360 in `onLoadInfo` (js:2495-2502) | "World of Warcraft Information" content browser (About / Awards / Screenshots / Web) | main right button lower (`btnInfo`) → `remoteCallInfo` | close button / toggle |

Template leftovers: `js:77-90` reference a `vidRemoteView` and prefs `remoteCallVidRemote`, `remoteCallVidRemoteStart`, `vidRemoteViewer` — **no such view exists in WoW** (it exists in STALKER). Harmless (prefs are never "true").

### View open/close protocol (must be emulated)
- Buttons in `mainView` never call `theme.openView` directly; they write a preference: `theme.savePreference('remoteCallPl','true')` etc. (wms:48-56).
- `controlView` timer (100 ms) `checkRemoteViewStatus()` (js:47-104): first tick only runs `onChangeControlPlayerState()` (toggles `controlStatus` once); every later tick checks `remoteCallPl/Eq/Vis/Info` → `toggleView(viewId, prefId)` then resets the mailbox to "false"; checks `minimizeView` → `view.minimize()`; checks `exitView` → `view.close()` (closes the controller = whole skin).
- `toggleView(name,id)` (js:576-585): if pref `id`=="true" → set "false" + `theme.closeView(name)`, else `theme.openView(name)`.
- Each view's `onLoad` sets its own `xxxViewer` pref to "true" (js:1398, 1495, 2105, 2309, 2497). `onViewClose(id)` sets it "false" and `view.close()`.
- On skin load, `onLoadSkin()` saves `vidViewer=false`, `exitView=false`, reopens `plView/eqView/visView/infoView` if their `xxxViewer` pref is "true", then `mainView` (so windows persist across sessions).
- `onCloseMain()` sets `exitView=true` → closing main by any means quits the skin.

---

## 2. Look

- **Main window**: a heraldic Alliance-style shield/crest: gilded metal body, blue-and-gold enamelled trim, five steel spikes (top, two upper sides, two lower), the "WORLD OF WARCRAFT" logo plate at top centre, a round smoked-glass "screen" in the middle (orange light streak) where metadata and time are printed in gold (#E7B91D Arial). Engraved icon buttons: top plate (minimise ⧉ / return-to-full-mode / ×), left pair (playlist ☰ / EQ III), right pair (visualisation / "i"), bottom transport bar (prev, open, play, stop, next) and a small round "colour" knob under the screen.
- Two complete colourways for everything: **`_1` = bronze/muted body** (`main_back_1.png`), **`_2` = bright gold body** (`main_back_2.png`). Default is bronze (pref `htcpID`=2).
- Volume and seek are invisible "ball" sliders: a small gold ball that travels along the lower-left (volume) and lower-right (seek) edges of the shield (31-frame filmstrips).
- **Secondary windows** (pl/vis/video/info): 8-piece gilded frames with blue enamel left edge (`pl_*`, `f_*`, `i_*`), dark inner panel; small gold pill buttons in the top-left bezel and an × at top-right; bottom-right resize grip.
- **EQ**: a gold plate (`eq_back_1.png` 353×219) with ten slotted vertical channels, three horizontal channels (WOW, TruBass, Balance), "WOW Effects" label.
- **Info view**: parchment-and-fire content pages 320×287 (`c_back.jpg`, `c_sub_*`), WoW logo header, Trajan-style gold text.
- Video idle splash `vid_back.jpg` (266×190) = black "Games for Windows / Microsoft Windows" logo.
- Preview thumbnail `preview.png` 303×342 (bronze shield showing "Waiting..." / "00:00").

---

## 3. States & modes

### 3.1 Colour mode (gold ⇄ bronze) — the skin's signature "mode"
Element ids: `mainBack1` (zIndex 1, `main_back_1.png`), `mainBack2` (zIndex 2, `main_back_2.png`, `alphaBlend="0"`, `onEndAlphaBlend="htcpCheck()"`) (wms:30-31).

- Trigger: `btnColor` (wms:52, 137,210, 29×20, tooltip "Change Skin Color") → `colorPlayer()` (js:685-690): save `htcpTimerStatus=true`, call `htcpMain()`, save `htcpTimerStatus=false`.
- `htcpMain()` (js:840-877):
  - if `mainStatus==1 && htcpStatus==0` → `mainBack2.alphaBlendTo(255, htcpTimer)` (gold fades in over **700 ms**), `mainStatus=2`, save `htcpID='1'`, swap all main button images to `_2` (`new_htcpMainButtons(2)`).
  - else if `mainStatus==2 && htcpStatus==1` → `mainBack2.alphaBlendTo(0, htcpTimer)`, `mainStatus=1`, save `htcpID='2'`, buttons → `_1`.
  - `metadata.foregroundColor` stays `#E7B91D` in both.
- `htcpCheck()` (js:879-890) on `mainBack2` blend end: `htcpStatus = (htcpStatus+1)%2` → acts as a debounce: clicks during the 700 ms fade are ignored.
- Fade duration pref `htcpTimer` (default 700, set by `htcpSetTimer`, js:742-749; no UI).
- Button image list swapped by `eval(mainButtons[x] + "_" + color + ".png'")` (js:807-838): `btnTop.image/hoverImage/downImage = m_top_{no,hov,do}_N.png`, `btnLeft` (`m_left_*`), `btnRight` (`m_right_*`), `btnTransport` (`m_trans_{no,hov,do,dis}_N`), `btnColor` (`m_color_*`), `volume.image=volume_N.png`, `seek.image=seek_N.png`, `btnPause` (`m_pause_*`).
- **Startup** `htcpStartup()` (js:782-804): reads `htcpID`; 1 → `mainBack2.alphaBlend=255; mainStatus=1; htcpStatus=0`; 2 → `mainBack2.alphaBlend=0; mainStatus=2; htcpStatus=1`; then `htcpMain()` (only acts if pref `htcpTimerStatus=="true"`), then saves `htcpTimerStatus=true`.
- **Quirk/bug to reproduce or fix**: because `colorPlayer` leaves `htcpTimerStatus="false"`, on the next skin load `htcpMain()` is skipped, so (a) after a fresh install or after any colour click in the previous session the **first click of the colour knob does nothing visible** (it "re-applies" the current colour, fading to the same alpha) and only the second click changes colour; (b) if the saved colour is gold, the main buttons load as `_1` (bronze) on the gold body until the first click. Recommended: apply the button set at startup and make the first click toggle.
- **Cross-window sync**: other views poll `htcpID` on their timers and crossfade their own frames:
  - `eqView` timer 500 ms → `htcpEq()` (js:957-983): `eqBack2.alphaBlendTo(255|0, htcpTimer)`, swap `eqButtons` list (`eqSet`, `btnSpeaker`, `btnSrs`, `wowEffect/truBass/balance.thumbImage=eq_thumb_N`, `btnLabelWowEffect=wow_text_N`, `btnLabelTruBass=trubass_text_N`) and all 10 `eqN.thumbImage=eq_thumb_N.png`.
  - `plView` timer 800 ms → `htcpPl()` (js:1106-1164): `blendFrameSlow('pl',2,255|0,htcpTimer)` = `eval("pl"+x+"_2.alphaBlendTo(...)")` for x=1..8; swap `plSet`, `btnPlClose`, `btnPlSearch` images.
  - `visView` 500 ms → `htcpVis()` (vis1_2..vis8_2; `btnVisClose`, `visSet`).
  - `videoView` 500 ms → `htcpVid()` (vid1_2..vid8_2; `btnVidClose`, `btnVidSet1`, `btnHue/Saturation/Contrast/Brightness` no+hov).
  - `infoView` 500 ms → `htcpInfo()` (info1_2..info8_2; `btnInfoClose`).
  - Each view's `htcpStartupX()` applies the current colour instantly with `blendFrameFast` (`.alphaBlend = '255'|'0'`).
  - **Bug**: the video drawer's gold layer `vidDrawerBack2` (`vid_drawer_2.png`) is never faded (not part of `vid1_2..vid8_2`), so the drawer stays bronze in gold mode. The drawer sliders' thumbs (`eq_thumb_1.png`) also never swap. EQ `speakerText` image (`speaker_S_C.png`) is not updated on colour change (only on EQ load / speaker click).
  - Note `setSpeaker()` (js:1431-1444) inverts the mapping: `htcpID "1"` (gold) → `speaker_S_2.png`, `"2"` → `speaker_S_1.png`.

### 3.2 Video settings drawer (videoView)
- Elements: `vidDrawer` subview (wms:400, zIndex 0 – *behind* the frame, `top=view.height-120`, 220×120, `onEndMove="checkVidDrawer()"`), children `vidDrawreBack1` (sic, `vid_drawer_1.png`), `vidDrawerBack2` (`vid_drawer_2.png`, alpha 0), `vidDrawerFrame` with `<videosettings id="vidset">` and the 4 slider rows.
- Toggle button `btnVidDrawer` (#0033ff in `vid_set_map.png`, sticky, "Show/Hide Video Settings") → `toggleVidDrawer('500')` (js:2469-2483):
  - opening (`drawerStatus==false`): `vidDrawer.moveTo(0, view.height-120, 500)`; `vidDrawerFrame.visible=true`; `btnVidDrawer.down=true`.
  - closing: `vidDrawer.moveTo(0, view.height-240, 500)` (slides up behind the frame).
  - `checkVidDrawer()` on end of move: `vidDrawerFrame.visible = drawerStatus` (controls hidden once closed).
- The frame's bottom pieces in video view sit at `view.height-255` (frame ends 110 px above the view bottom), so the open drawer is visible in the bottom 110 px strip under the frame.
- Persistence: `onCloseVid` saves `drawerStatus`; `onLoadVid` sets `drawerStatus = !(saved=="true")` (default true) then calls `toggleVidDrawer('0')` (instant) so the saved state is restored. Default = closed.
- Note: `moveTo(0, …)` sets `left=0` although the subview declares `horizontalAlignment="center"`; the drawer therefore sits at x=0 (left edge). Verify against a screenshot; if in doubt keep x as declared.

### 3.3 Info view navigation states — see §4.4.

### 3.4 Visualization overlays (visView)
- `visMeta` (artist/title band, left) and `visRating` (stars, right): `showVisElements()` → `alphaBlendTo(255,200)`; `hideVisElements()` → `alphaBlendTo(0,400)` only if `player.openState==13` (js:2290-2302). Triggered by `onMouseMove`/`onMouseOut` on the effects element and the star buttons.
- `visName` (bottom effect-name band, initial `alphaBlend="0"`): `showVisEffectsText()` → `alphaBlendTo(255,200)`; `hideVisEffectsText()` → `alphaBlendTo(0,500)` (js:2279-2288). Triggered by hovering/focusing the prev/next vis buttons.

### 3.5 Playlist modes (plView)
- Normal (Media Library): `playlist1` + `plListBox1` visible, `plLibText`="Media Library".
- CD Rip mode: `btnCdRip` (#0066ff in `pl_set_map`, sticky, "Rip Audio CD"/"Show Playlist") → `loadCopyPlaylist()` (js:2001-2033): hides `playlist1`/`plListBox1`, shows `playlist2` (checkbox columns incl. "Rip Status") and `plListBox2` (drives), shows `plCopySub` bar (bound `visible="wmpprop:playlist2.visible"`), `plLibText`="Rip Audio CD".

### 3.6 Mini/compact modes
None. Minimise = `view.minimize()` of the controller; "Return To Full Mode" = `view.returnToMediaCenter()`.

---

## 4. Intro/outro & animations

### 4.1 Intro — "Games for Windows" animation in the screen
- Element: anonymous `<subview zIndex="20" left="102" top="136" backgroundImage="m_intro.gif"/>` (wms:79) inside `mainBackGroup1`, covering the glass screen (98×74).
- `m_intro.gif`: 98×74, **134 frames**, frame 0 = 1000 ms (still of the glass screen), frames 1-133 = 30 ms each, **total ≈ 4.99 s**, **no NETSCAPE loop block → plays once**. All frames disposal=2, transparent index.
- Sequence (sampled): glass screen still (1 s) → fades to black → blue/green/orange light ribbons swirl → a ring and the "Games for Windows" badge forms ("Games for / Microsoft Windows") → badge dissolves into light streaks → black → the glass screen fades back in → **final frame is 100% transparent**, revealing the real screen (metadata "Waiting..." + time) underneath.
- Plays every time `mainView` loads. No sound. Nothing else is gated on it (controls are live immediately; the GIF just sits on top at zIndex 20; it has no passThrough attr but covers only the passThrough text area).
- Web: restart the GIF on every main-view mount (fresh `<img>` / cache-buster) or convert to a frame sequence; must end transparent.

### 4.2 Colour crossfade — 700 ms `alphaBlendTo` (see §3.1); other windows follow within ≤ 500/800 ms (their poll interval) with the same 700 ms fade.

### 4.3 Video window
- Idle splash: when nothing playable (`!player.controls.isAvailable("Stop")`): `videoFrame.visible=false`, `vidBack.visible=true; vidBack.alphaBlendTo(255,600)` (Games-for-Windows logo fades in over 600 ms), view resized to 347×374 (js:2453-2463).
- Drawer slide 500 ms (§3.2).

### 4.4 Info view page transitions
- `menuBack` (40,44, `c_back.jpg` 320×287 = logo + menu) with `menuBackButtons` buttongroup (17,144, `c_menu_*`, 4 rows).
- `infoSub` overlay (same rect, zIndex 22, `onEndAlphaBlend="endAlphaBlend()"`, passThrough).
- `showInfo(menu, nav, section)` (js:2508-2552): sets `infoMenuBack.visible=menu`, `infoNavSub/infoNavSub2.visible=nav` (string 'true'/'false' — must coerce!), hides menu buttons, resets `menuBack.backgroundImage="c_back.jpg"`; section 0 = return to menu (`menuBackButtons` visible, `infoSub.alphaBlendTo(0,500)`, hide link1-5); sections 1-4 set `infoMode`, `navGo=1`, `navLimit` (1→2 pages, 2→3, 3→10, 4→1) and call `infoNavNext()`.
- `infoNavNext()` / `infoNavPrev()` (js:2556-2570): `infoSub.alphaBlend=50; infoSub.backgroundImage="c_sub_"+infoMode+"_"+navGo+".jpg"; navCheck();` and hide link1-4. Buttons call `infoNavNext(navGo++)` / `infoNavPrev(navGo--)` — the **argument expression mutates the global `navGo`** before the page is built (wms:521, 529).
- `navCheck()` (js:2572-2585): enable/disable `navPrev`/`navNext` (`c_nav_*_dis.png`) at bounds, then `infoSub.alphaBlendTo(255,400)` → each page fades in from alpha 50 to 255 in **400 ms**.
- `endAlphaBlend()` (js:2589-2600): after a fade-in completes, shows the hotspot overlay for that page (see §8) and copies the page into `menuBack.backgroundImage` so the next page cross-fades over the previous one. After a fade-out (alpha 0) it returns early.
- Page image naming: `c_sub_<section>_<page>.jpg`, all 320×287:
  - 1 "About the Game": `c_sub_1_1` (MMO description text), `c_sub_1_2` (text + "Click here … Online Store").
  - 2 "Awards and Honors": `c_sub_2_1` (CGW GOTY, CGM GOTY, GameSpot GOTY badge), `c_sub_2_2` (GameSpy, IGN, ActionTrip), `c_sub_2_3` (Game Revolution, 1UP, "complete list").
  - 3 "Screenshots": `c_sub_3_1` … `c_sub_3_10` (in-game screenshots framed by fire borders: night-elf hunter with white tiger, gnome/dwarf scenes, Ironforge-like snow, Barrens/Durotar, mounts, Stormwind gryphon, etc.).
  - 4 "Web Destinations": `c_sub_4_1` (homepage / trailer / buy / Game with Windows XP).

### 4.5 SRS label fades (eqView)
`setSrsOn()` (js:1461-1473): `speakerText`, `btnLabelTruBass`, `btnLabelWowEffect` `alphaBlendTo(255,300)`; `truBass.visible=wowEffect.visible=true`; `btnSrs.down=true`; slider cursors "hand". `setSrsOff(speed)` (js:1475-1487): `speakerText→70`, labels→100 over `speed` ms (300 on click, 0 on load); sliders hidden; cursors "system".

### 4.6 Hover/press feedback
All hover/down states are static PNG swaps (no GIF hovers). "Rip Music"/"Abort Copy" text buttons nudge 1 px right/down while pressed (`onMouseDown="left=1;top=4"` / `onMouseUp/Out` restore) (wms:201-204).

### 4.7 Idle animations / pulsing
None (no timers on mainView). Scrolling metadata text only.

---

## 5. Sounds

- **The skin ships no .wav files.**
- Only sound calls: `checkSoundPref('button.wav')` on shuffle/repeat buttons (wms:181-182) → `checkSoundPref()` (js:286-290) plays only if pref `soundFX=="true"`. `loadSoundPref()` (which would default `soundFX` to "true") is **commented out** in `onLoadMain` (js:137), and there is no UI to set it → **no sound ever plays**. The EQ's third button graphic (the template's "skin sounds" toggle, see §8) is not wired.
- Port: no audio assets needed. If `soundFX` somehow is "true", `button.wav` is missing — ignore silently.

---

## 6. Controls map

Coordinates are view-relative (x,y). "map" = `mappingImage` colour.

### mainView (all inside `mainBackGroup1`, zIndex 10)
| Control | Pos / size | Images | Action / tooltip |
|---|---|---|---|
| `btnTop` buttongroup | 106,37 · 90×37 | `m_top_{no,hov,do}_N.png`, map `m_top_map.png` | #0000ff (left) **Minimize** → pref `minimizeView=true`; #0033ff (centre) **Return To Full Mode** → `view.returnToMediaCenter()`; #0066ff (right) **Close** → pref `exitView=true` |
| `btnLeft` | 55,132 · 28×68 | `m_left_*_N`, map `m_left_map` | #0000ff top `btnPl` → pref `remoteCallPl`; #0033ff bottom `btnEq` → `remoteCallEq`. Tooltips set on hover by `updateToolTip(prefId, btn, tipKey)` (js:436-446): "Show/Hide Playlist", "Show/Hide Equalizer" depending on `plViewer/eqViewer` pref |
| `btnRight` | 221,132 · 28×68 | `m_right_*_N`, map `m_right_map` | #0000ff top `btnVis` → `remoteCallVis` ("Show/Hide Visualizations"); #0033ff bottom `btnInfo` → `remoteCallInfo` ("Show/Hide World of Warcraft Information") |
| `btnColor` | 137,210 · 29×20 | `m_color_{no,hov,do}_N` | `colorPlayer()` — "Change Skin Color" |
| `volume` customSlider | 19,217 · 86×84 | `volume_N.png` 2666×84 = **31 frames** of 86 px (gold ball moving along the shield edge), `positionImage volume_map.png` (grayscale diagonal band: black bottom-right = 0, white top-left = 100; #0000ff = not clickable) | value ↔ `player.settings.volume`; on change: tooltip = volume number, unmute; `onMouseUp` tooltip "Volume"; `onKeyDown=onVolKeyPress(event)` |
| `btnTransport` | 81,233 · 139×42, zIndex 3 | `m_trans_{no,hov,do,dis}_N`, map `m_trans_map` | #0000ff `prevelement`; #0033ff **Open Media File** → `openMediaFile('file')` (`theme.openDialog('FILE_OPEN','FILES_ALLMEDIA')`, then `player.URL=…; play()`); #0066ff `playelement` (centre); #0099ff `stopelement`; #00ccff `nextelement` |
| `btnPause` | 129,233 · 44×39, zIndex 4 | `m_pause_*_N`, map `m_pause_map` (#0066ff) | `pauseelement`; group `visible="wmpenabled:player.controls.pause"` → covers the play button while playing |
| `seek` customSlider | 200,217 · 84×84 | `seek_N.png` 2604×84 = **31 frames**; `seek_map.png` (black bottom-left = 0 → white top-right = max) | `max=wmpprop:player.currentMedia.duration`; `onMouseUp`: `player.controls.currentPosition=seek.value`; `onPositionChange=updateSeekToolTip()` (tooltip "mm:ss / duration", hours prefix only if ≥1 h); `onKeyDown=onSeekKeyPress(event)`. Position kept in sync by `<controls currentPosition_onchange="seek.value=player.controls.currentPosition;">` (wms:26) |
| `metadata` text | 113,152 · 77×30 | Arial 10, #E7B91D, centred, `scrolling`, `scrollingDelay=40`, `scrollingAmount=1`, passThrough | see §7 |
| `time` text | 116,177 · 71 | Arial 11, #E7B91D, centred | `wmpprop:player.controls.currentPositionString` (elapsed only) |
| intro GIF | 102,136 | `m_intro.gif` | §4.1 |

`locSub` (wms:82-95): invisible text elements used as localisation string holders via their `toolTip`: `locShowPl/locHidePl/locShowEq/locHideEq/locShowVis/locHideVis/locShowInfo/locHideInfo`, `timeRemaining`("Click to show elapsed time"), `timeElapsed`("Click to show remaining time"), `locHideBars/locShowBars` (last four unused — template leftovers).

### eqView (inside `eqBackGroup1`)
| Control | Pos | Images | Action |
|---|---|---|---|
| `eqSet` buttongroup | 39,21 · 273×44 | `eq_set_{no,hov,do}_N`, map `eq_set_map.png` | #0000ff (III) **Reset Equalizer** → `eq.reset(); player.settings.balance=0; balance.toolTip='Balance'`; #0033ff (⤨) sticky **Turn On/Off Crossfading** → `eq.crossFade=!eq.crossFade; eq.crossFadeWindow=7000`, `down=wmpprop:eq.crossFade`; **#0066ff (third pill, "-\|-" icon) — NO buttonelement (dead button)**; #0099ff (×, far right) **Close** → `onViewClose('eqViewer')`; #00ccff (◄ under, x≈12) **Previous Equalizer Preset**; #00ffff (► x≈160) **Next Equalizer Preset** |
| `eq1`..`eq10` sliders | x = 42 + 16·(n-1), y 65, 17×113, vertical | thumb `eq_thumb_N.png` 17×18, `borderSize=9`, `slide=false` | `min -14 max 14`, ↔ `eq.gainLevelN`; tooltips 31hz, 63hz, 125hz, 250hz, 500hz, 1khz, 2khz, 4khz, 8khz, 16khz |
| `wowEffect` slider | 220,65 · 98×18 | thumb `eq_thumb_N` | 0-100, `onPositionChange` → `eq.wowLevel=value`; enabled `wmpprop:eq.enhancedAudio`; "WOW Effect" |
| `truBass` slider | 220,104 · 98×18 | idem | → `eq.truBassLevel`; "TruBass" |
| `balance` slider | 220,145 · 98×18 | idem | -100..100 ↔ `player.settings.balance`; tooltip = value while dragging, "Balance" on mouse up |
| `btnSpeaker` | 44,178 | `eq_speaker_{no,hov,do}_N` | `toggleSpeaker()` cycles `eq.speakerSize` 0→1→2→0 then `setSpeaker()`; enabled `wmpprop:eq.enhancedAudio`; "Next Speaker Size" |
| `btnSrs` | 214,178 | `eq_srs_*_N`, sticky | `setSrsEffect()` toggles `eq.enhancedAudio`; "Turn On SRS WOW Effects"/"Turn Off …" (attribute spelled `downToolTIp`) |
| `speakerText` (disabled button used as label) | 70,182 | `speaker_{0,1,2}_{1,2}.png` 90×14 (0 "Headphones", 1 "Normal Speakers", 2 "Large Speakers") | tooltip `wmpprop:eq.currentSpeakerName` |
| `btnLabelWowEffect` | 235,53 | `wow_text_N.png` | label |
| `btnLabelTruBass` | 244,90 | `trubass_text_N.png` | label |
| `eqPresetText` ×2 (**duplicate id**) | 75,49 #CEBB82 and 74,48 #000000 | Tahoma 8 bold, centred, w100 | `wmpprop:eq.currentPresetTitle` (gold text with 1-px dark offset copy) |

### plView
| Control | Pos | Action |
|---|---|---|
| `plSet` buttongroup (in subview 42,20, 109×22) | `pl_set_*_N`, map `pl_set_map` | #0000ff `btnShuffle` sticky "Turn Shuffle On/Off" → `player.settings.setMode('shuffle',down)` (+`checkSoundPref('button.wav')`); #0033ff `btnRepeat` → `setMode('loop',down)`; #0066ff `btnCdRip` sticky "Rip Audio CD"/"Show Playlist" → `loadCopyPlaylist()`. `down` initialised from `jscript:player.settings.getMode(...)`; kept in sync by player `modeChange=onShuffRepeatModeChange()` |
| `btnPlClose` | view.width-79, 21 | `pl_close_*_N` → `onViewClose('plViewer')` |
| `plSearchEdit` editbox | view.width-136, 44 · 70×15 | Verdana 8, bg #FFFFE0, text "Search..." (cleared on focus, restored on blur if empty); `onkeyup=searchMediaLb()`: Enter (13) → `onMlSearch(value)`; enables `btnPlSearch` when non-empty |
| `btnPlSearch` | +73 | `pl_search_*_N`, "Search Media Library", initially disabled |
| `playlist1` | in `plFrame` (40,44, w-187 × h-74) | columns `WM/TrackNumber= ;name=Title;artist=Artist;album=Album;UserRating=Rating;Bitrate=Bitrate;duration=Length;`, editing + sorting, `backgroundImage=pl_background.png`, `dropDownVisible=false`; colours via `setPlColor1()` (js:1006-1042): bg #2e2e2e, fg #000000, playing #000000 on #e7b91d, selected #ffffff on #335F90 (focus lost #437CBC), disabled #666666, status #fec017/#000000 |
| `playlist2` (CD) | top 20 | columns `WM/TrackNumber= ;name=Title;duration=Length;Status=Rip Status;artist=Artist;album=Album;Genre=Genre;`, `checkboxesVisible`, `pl_background2.png` |
| `plListBox1` | view.width-136, 81 · 95 wide | white bg, Arial 8. Items: "Now Playing", "Drive X: <cd name>" for each CD, then every playlist title from `player.playlistCollection.getAll()` (which in WMP includes auto-playlists such as "All Music", "All Video"). `selectedItem_onChange=getSelPlaylist()` shows that list in `playlist1`; `onDblClick=playSelPlaylist()` makes it the current playlist and plays. Height auto-fits items (14 px/item) up to the container (`resizeListBox`) |
| `plListBox2` | same | CD drives list for rip mode (`genCopyCdPlaylist`) |
| `plLibText` | view.width-133, 65 | Tahoma 8 bold #FFFFC9: "Media Library" / "Rip Audio CD" |
| `plNameText`, `plCountText` | hidden (`visible=false`) | "N Items in <list>", total size "x.yy MB/GB" (`calcPlSize`) — computed but never shown |
| `plCopySub` bar | 40,44, bg #203B59 | "Insert an audio CD and select tracks to rip..." + `txtRipMusic` ("Rip Music" → `playlist2.copy()`) + `txtAbortRip` ("Abort Copy" → `playlist2.abortCopy()`), gold #e7b91d, hover #F9E1D5, disabled #A84B1A. Images `pl_copy_left.png`/`pl_copy_right.png` are **missing** from the package |
| resize grip | view.width-37, view.height-32 (`pl_resize.png`) | `onMouseDown=view.size('bottomright')`; arrow keys when focused → `onViewResize` ±20 px |

### visView
| Control | Action |
|---|---|
| `visSet` (43,21, `vis_set_*_N`, map `vis_set_map`) | #0000ff "Previous Visualization" → `visEffects.previous(); setVisEffectsText(); showVisEffectsText()`; #0033ff "Next Visualization" → `.next()`; hover/focus shows effect-name band, mouse-out/blur hides it |
| `btnVisClose` | `onViewClose('visViewer')` |
| `visEffects` (effects, in `visFrame` 40,44, w-81 × h-73, windowed=false) | `currentEffectType/currentPreset` bound to `mediacenter.effectType/effectPreset`; `effectCanGoFullScreen=false`; mouse move → show overlays |
| Star rating (`visRating`, right 100×44): `blankRate1..5` (`vis_star_off.png`, hover `vis_star_on.png`), `rate1..5` (`vis_star_on`, hover `vis_star_hov`), `autoRate1..5` (`vis_star_auto`), `emptyRate` (`vis_star_big.png`, shown when playlist empty), `visRateText` | click star N → `rateSong(10/40/60/80/99)` = `currentMedia.setItemInfo("UserRating", v)`; text "Rate Song" / "Auto Rated" / "Rating" / "Rated" |
| resize grip `f_resize.png` | as above |

### videoView
| Control | Action |
|---|---|
| `btnVidSet1` (42,20, `vid_set_*_N`, map `vid_set_map`) | #00FFFF (left) `btnZoom` → `onVideoZoom()`; #0033ff (right) `btnVidDrawer` sticky → `toggleVidDrawer('500')` |
| `btnVidClose` | `onViewClose('vidViewer')` → **stops playback** |
| `videoWin` (`<video>` in `videoFrame` 40,44, w-81 × h-183) | `maintainAspectRatio`, `stretchToFit`, `shrinkToFit`, `fullScreen="true"` attr |
| Drawer: `btnContrast/btnBrightness/btnSaturation/btnHue` (20, 20/44/68/92; `vid_{contrast,bright,sat,hue}_{no,hov}_N.png` label images) | click → reset that setting to 0 ("Reset Contrast" …) |
| sliders `contrast/brightness/saturation/hue` (83, 16/40/64/88; 121×18; thumb `eq_thumb_1.png`) | -127..127 ↔ `vidset.*` |
| `btnVidResize` (`f_resize.png` at w-40, h-141) | `view.size('bottomright')`; arrow keys ±20 |

### infoView
| Control | Action |
|---|---|
| `menuBackButtons` (57,188 abs; `c_menu_{no,hov,do}.jpg` 287×106, map 4 horizontal bands) | #0000ff **About the Game** → `showInfo('true','true',1)`; #0033ff **Awards and Honors** (2); #0066ff **Screenshots** (3); #0099ff **Web Destinations** → `showInfo('true','false',4)` (no prev/next) |
| `navPrev` (menuBack+10, +246; `c_nav_prev_{no,hov,do,dis}.png` 30×30) | `infoNavPrev(navGo--)` |
| `infoMenuBack` (menuBack+128,+246; `c_menu_return_*` 72×30) | "Return To Menu" → `showInfo('false','false',0)` |
| `navNext` (menuBack+283,+246) | `infoNavNext(navGo++)` |
| `link1`…`link5` hotspot overlays | see §8 |
| `btnInfoClose` | `onViewClose('infoViewer')` |

---

## 7. Media features

- **Metadata (main screen)** `updateMetadata(type)` (js:366-434), driven by player `status_onChange` → 'status' and `currentPlaylist_onChange` → 'playlist':
  - if `openState != 13` (not MediaOpen): `"Waiting..."`, no scroll, then (if playlist non-empty) shows the 'playlist' form.
  - status form (media open): `"<player.status> - <author> - <name> / <playlist name>"` (author part omitted if empty); `scrolling = textWidth > width`.
  - playlist form: `"<author> - <name> / <playlist name>"`, no scrolling.
  - wrapped in try/catch.
  - `onChangeMainPlayerState()` sets `time.value="00:00"` when Stop isn't available.
- **Time display**: elapsed only (`currentPositionString`). Seek tooltip "m:ss / duration". Dead code for a digit-strip clock with remaining-time toggle (`drawSeekDigits`, `SetTimeShowState`, pref `seekStatus`, elements `time1..4`, `timeDash`, `dTime1..4`) — not present in the .wms.
- **Playlist**: see §6. `comparePlaylists()` on `currentPlaylist name_onchange` (wms:158, js:1640-1667): when the listbox is on "Now Playing", not in search mode, and the playlist name differs from pref `plCompName`, it blanks `playlist1` and sets pref `refreshPl=true`; the 800 ms plView timer `onPlTimer()` (js:1680-1692) then assigns `playlist1.playlist = player.currentPlaylist` and stores `plCompName`. Pref `nList` remembers which named list "Now Playing" refers to (`'Open File'` after opening a file).
- **Library search** `onMlSearch(value)` (js:1970-1995): iterates `player.mediaCollection.getAll()`, case-insensitive substring match on Author, Title, WM/AlbumTitle, WM/AlbumArtist, WM/Genre; builds `player.newPlaylist("","")` shown in `playlist1` (not played until double-clicked/selected). Sets pref `searchPl=true` (suppresses now-playing refresh).
- **CD rip**: `playlist2.copy()` / `abortCopy()`; `updatePlInfo('cd')` sets status text "Click Rip Music to start copying audio CD" / "The selected CD does not contain any songs..." and enables/disables the text buttons.
- **Equalizer**: 10 bands (31, 63, 125, 250, 500 Hz, 1, 2, 4, 8, 16 kHz), ±14 dB; presets prev/next with `eq.currentPresetTitle`; reset (also centres balance); crossfade toggle (window 7000 ms); SRS WOW: enable toggle (`eq.enhancedAudio`), speaker size (0/1/2, `eq.currentSpeakerName`), WOW level 0-100, TruBass 0-100; balance -100..100. `<equalizerSettings id="eq" enabled="true" enableSplineTension=… splineTension=…/>`.
- **Visualization**: `<effects>` bound to `mediacenter.effectType/effectPreset` (restored on load, saved on close; js:2104-2124). Name band text `"<currentEffectTitle> - <currentPresetTitle>"` (`setVisEffectsText`). Player `currentEffectType_onchange` on `<player>` is a no-op attribute. Overlay: artist (`visArtist`, 12 pt) and title (`visAlbum`, 14 pt bold — actually `currentMedia.name`) white on tiled `vis_star_back.png` (fallback #c85c1f); "There are no items in playlist" when empty. The `effects` `visible="wmppprop:visFrame.visible"` has a **typo (wmppprop)** → treat as visible.
- **Auto behaviours**: `onChangeVisualsPlayerState()` (js:2126-2150): if playing/paused media has video (`ImageSourceWidth>0`) the vis window saves `visViewer=false` and **closes itself**; video view opens via controlView.
- **Video**: `onChangeVidPlayerState()` (js:2424-2465): closes itself if media has no video; else hides splash, shows frame, snaps size (`checkSnapStatus`), enables resize/zoom. Zoom cycle `onVideoZoom()` (js:2365-2380): `mediacenter.videoZoom` 50/75→100→150→200→75…; `SnapToVideo()` sets `view.width = imageSourceWidth*zoom/100 + 81`, `view.height = imageSourceHeight*zoom/100 + 183`; pref `vidSnapper`. Tooltip "Change Video Size - Current: X% - Next: Y%" or "Click To Set Video Size" (when `vidSnapper=="false"` — never set in WoW because the resize grip doesn't call `onVidSetSize`). Video settings drawer: contrast/brightness/saturation/hue -127..127 + reset labels.
- **Ratings**: user rating 1-5 stars (writes UserRating 10/40/60/80/99 → displayed via `round(x*0.05)`), auto rating stars from `UserEffectiveRating`.
- **Scrolling text**: only `metadata` (40 ms/1 px).

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **"Games for Windows" intro in the screen** — wms:79. Trigger: open the skin (every `mainView` load). ~5 s one-shot GIF that ends transparent (§4.1). The same logo is the video window's idle splash (`vid_back.jpg`, js:2458-2459, fades in over 600 ms when nothing is playing).
2. **Gold ⇄ bronze body swap** — wms:52 `btnColor` ("Change Skin Color", the small round knob below the screen at 137,210) → js:685-690/840-877. All open windows follow (polling `htcpID`). Persisted. See §3.1 for the "first click does nothing" quirk and the drawer colour bug.
3. **Hidden fade-speed preference** `htcpTimer` (js:742-749; default 700 ms) — no UI; changing the stored pref changes every crossfade duration. Vestigial "HTCP" colour-cycler API: `htcpTimerPause()`, `htcpMsgToggle()`, `htcpSetMsg()` (js:710-775) reference non-existent elements `msgButton`, `htcpValue`, `htcpPause`, `htcpAdjust`, `htcp1`, `htcp2`, `htcpSliderUpdate()`; commented `view.timerInterval = viewTimer + mainTimer` (js:873-874) shows the template originally auto-cycled colours on a timer. Not reachable.
4. **Winamp-style hotkeys** — `onHotKeyPress()` (js:626-655), wired as `onKeyPress` on **every** view (controlView, mainView, eqView, plView, visView, videoView, infoView). `event.keycode` = character code:
   - `z`(122)/`Z`(90) → previous · `x`(120)/`X`(88) → play · `c`(99)/`C`(67) → pause · `v`(118)/`V`(86) → stop · `b`(98)/`B`(66) → next · `l`(108)/`L`(76) → `openMediaFile()` **with no argument → does nothing** (the dialog only opens when the arg is `'file'`; js:1826-1852). Port should reproduce L as a no-op (or optionally open the library/search).
5. **Keyboard on focused sliders/grips**:
   - Volume (`onVolKeyPress`, js:520-544): **Left(37)/Up(38) = +5, Right(39)/Down(40) = −5** (left is "louder" — reversed vs. STALKER/HL2); unmutes.
   - Seek (`onSeekKeyPress`, js:546-570): Left/Down −10 s, Right/Up +10 s (only when media open).
   - Resize grips (`onViewResize`, js:657-677): Left −20 width, Up −20 height, Right +20 width, Down +20 height.
6. **Info view hidden link hotspots** — `link1..link5` overlays (wms:483-515) are invisible until a page's 400 ms fade-in completes (`endAlphaBlend`, js:2589-2600). Each is a buttongroup with its own `_no/_hov` image (hover = gold underline/highlight):
   - About page 2 (`infoMode 1, navGo 2`) → `link1` (menuBack+13,+163; `c_link_1_*` 295×70): "Click here" → `http://www.worldofwarcraft.com/`; "Online Store" → `http://shop.blizzard.com/section1/?user=X1/m4AybuvbvOkXiOAN%2BTDV6NzLOJTN69jlRvibpxf4=` (affiliate-style token). Map colour #00ffff (rest of the paragraph) has no element.
   - Awards page 1 → `link2` (+19,+175): GameSpot Game of the Year → `http://www.gamespot.com/gamespot/features/all/bestof2004/day6w_2.html`.
   - Awards page 2 → `link3` (+14,+61): GameSpy → `http://goty.gamespy.com/2004/pc/index12.html`; IGN → `http://bestof.ign.com/2004/pc/7.html`; ActionTrip → `http://www.actiontrip.com/features/bestof2004.phtml`.
   - Awards page 3 → `link4` (+14,+61): Game Revolution → `http://gr.bolt.com/articles/awards/2004/overall2.htm`; 1UP → `http://www.1up.com/do/feature?cId=3137663`; complete list → `http://www.worldofwarcraft.com/misc/awards.html;jsessionid=B115BA1DF8676AD1043D4CB50CF00B32.app05`.
   - Web Destinations (`infoMode 4`) → `link5` (+51,+95): homepage `http://www.worldofwarcraft.com`; trailer `http://www.worldofwarcraft.com/trailer`; "Buy World of Warcraft Now!" `http://shop.blizzard.com/section1/?user=2nBj3EHFvPa4T3zioYsaBQ703xgR0YginajpVecEAP4=`; "Game with Windows XP" `http://www.microsoft.com/windowsxp/using/games/default.mspx`.
   - Quirk: `infoNavNext/Prev` hide link1-4 but not link5; link5 is only hidden on return to menu.
7. **10-page screenshot gallery** (Screenshots section, `c_sub_3_1..10`) — names built by concatenation `"c_sub_" + infoMode + "_" + navGo + ".jpg"` (js:2558).
8. **Dead EQ button** — the third pill in `eq_set_*` (icon "-|-", map colour #0066ff, x≈77-110) has hover/down art but no `<buttonelement>` (wms:108-115). In the shared TSF template (see STALKER) this is the "Turn Off/On Skin Sounds" toggle. Reproduce as an inert button (hover image only shows for mapped elements in WMP; it shows normal art).
9. **Star rating with "auto rated" stars** — rating buttons in the vis window (§6/§7); WMP auto-rating shown as distinct `vis_star_auto.png` stars and "Auto Rated" label.
10. **Self-managing windows** — video window auto-opens when a video starts (js:107-125) and auto-closes for audio; vis window auto-closes when video plays; closing the video window **stops playback** (js:590-594).
11. **"Return To Full Mode"** centre top button (`view.returnToMediaCenter()`).
12. **Template leftovers / unreachable code** (useful to know, not user-visible): `vidRemoteView` handling (js:77-90); `onFastFwd/onRewind/onVolInc/onVolDec` (js:225-274, reference missing `btnVolUp/btnVolDown`); album art (`updateAlbumArt/toggleAlbumArt`, js:1539-1577, uses `WMPImage_AlbumArtLarge` and missing `plAlbumArt/btnAlbumArt`; `onLoadPl` still saves pref `albumArt=true`); digit clock (`drawSeekDigits`, `drawSeekDigits2`, `SetTimeShowState`, js:171-363); `fixSeek` (missing `screenTrackTime`); `setPlColor2()` (alternate grey playlist palette, never called); commented `debug()` calls; tooltips `locShowBars/locHideBars`, `timeRemaining/timeElapsed`.
13. **Unused / missing assets**:
   - Every `*_2.png` and `c_sub_*`, `speaker_*` file that the literal scan flags is in fact used via string concatenation (`eval(list[x] + "_" + color + ".png'")`, `"c_sub_"+…`, `"speaker_" + size + "_" + n + ".png"`). Effectively unused: **`vid_drawer_2.png`** (referenced but its layer is never faded in).
   - Referenced but missing: `button.wav`, `pl_copy_left.png`, `pl_copy_right.png` (+ commented `pl_shuff_*`, `pl_rep_*`, `vid_drawer_do*.png`, `pl_dropdown*.png`).
14. **Preferences** (complete list): `plViewer, eqViewer, visViewer, infoViewer, vidViewer, vidRemoteViewer` (state); mailboxes `remoteCallPl/Eq/Vis/Info/VidRemote/VidRemoteStart, minimizeView, exitView`; colour `htcpID` (1 gold / 2 bronze), `htcpTimer` (700), `htcpTimerStatus`; sizes `plWidth, plHeight, visWidth, visHeight, videoWidth, videoHeight`; video `vidSnapper, drawerStatus`; playlist `loadList, searchPl, refreshPl, plCompName, nList, selectAudioCd, loadCopyList, albumArt(+On/Off)`; dead `soundFX, seekStatus, htcpMsg`.

---

## 9. Runtime requirements

**Object model used**
- `player`: `playState` (2 paused, 3 playing, 8 media ended), `openState` (13 = MediaOpen), `status`, `URL`, `fullScreen`, `launchURL(url)`, `newPlaylist(name,url)`, `currentPlaylist` (`.count`, `.Name` r/w, `.item(i)`), `currentMedia` / `currentmedia` (`.name`, `.duration`, `.durationString`/`DurationString`, `.imageSourceWidth`/`ImageSourceWidth`, `.imageSourceHeight`, `.getItemInfo('author'|'UserRating'|'UserEffectiveRating'|'FileSize'|'Title')`, `.setItemInfo('UserRating',v)`, `.getItemInfoByAtom(atom)`), `controls` (`play/pause/stop/next/previous`, `currentPosition` r/w, `currentPositionString`, `isAvailable('Stop')`), `settings` (`volume`, `mute`, `balance`, `getMode/setMode('shuffle'|'loop')`), `playlistCollection.getAll()/getByName()` (returns a collection with `.count/.item(i)`), `mediaCollection.getAll()/getByAttribute('MediaType','audio'|'video')/getMediaAtom(name)`, `cdromCollection` (`.Count`, `.item(i).driveSpecifier`, `.Playlist`/`.playlist`).
- Player events (attributes on `<player>`): `PlayState_onchange`, `OpenState_onchange`, `status_onChange`, `currentPlaylist_onChange`, `currentMedia_onChange` (empty), `CdromMediaChange`, `modeChange`, `currentEffectType_onchange` (on player, meaningless); child `<controls currentPosition_onchange>` and `<currentPlaylist name_onchange>`.
- `theme`: `openView, closeView, loadPreference` (returns **"--"** when unset), `savePreference`, `openDialog('FILE_OPEN','FILES_ALLMEDIA')`, `playSound`, `currentViewID`.
- `view`: `width/height` r/w (resizes the window), `minWidth/minHeight`, `timerInterval`, `close()`, `minimize()`, `size('bottomright')` (start interactive resize), `returnToMediaCenter()`, `backgroundImage`.
- `mediacenter`: `effectType`, `effectPreset`, `videoZoom`.
- `eq` (equalizerSettings): `gainLevel1..10`, `reset()`, `previousPreset()`, `nextPreset()`, `currentPresetTitle`, `crossFade`, `crossFadeWindow`, `enhancedAudio`, `speakerSize`, `currentSpeakerName`, `truBassLevel`, `wowLevel`, `enableSplineTension`, `splineTension`.
- `vidset` (videosettings): `brightness, contrast, saturation, hue`.
- Elements: `subview` (backgroundImage, backgroundTiled, transparencyColor, alphaBlend, `alphaBlendTo(a,ms)`, `moveTo(x,y,ms)`, `onEndAlphaBlend`, `onEndMove`, passThrough, zIndex, `horizontalAlignment/verticalAlignment` stretch/right/bottom/center, width/height/left/top `jscript:` expressions), `button` (image/hover/down/disabledImage, sticky, down, enabled, upToolTip/downToolTip, cursor), `buttongroup` + `buttonelement` + predefined `playelement/pauseelement/stopelement/prevelement/nextelement` (mappingImage colour hit-testing), `customSlider` (filmstrip image + grayscale positionImage; frame count = image width / positionImage width), `slider` (thumbImage, borderSize, direction, slide=false), `text` (scrolling, scrollingDelay, scrollingAmount, textWidth, justification, fontFace/Size/Style/Smoothing, foreground/hover/disabledForegroundColor, passThrough, value), `editbox`, `listbox` (`appendItem, deleteAll, getItem, selectedItem, itemCount, height`, `selectedItem_onChange`, `onDblClick`), `playlist` (columns syntax, `setColumnResizeMode(i,'AutosizeData'|'Stretches'|'AutosizeHeader'|'Fixed')`, `.playlist`, colour props, `copy()`, `abortCopy()`, checkboxesVisible), `effects` (`next(), previous(), currentEffectTitle, currentPresetTitle, currentEffectType, currentPreset`), `video`, `videosettings`, `equalizerSettings`.

**Attribute prefixes / binding**
- `wmpprop:obj.prop` live binding (two-way for value via `value_onchange`). Bindings to **non-existent elements** must fail gracefully to the default: `visible="wmpprop:plMode.visible"` (playlist1), `wmpprop:mainModePlaylist.visible` (plLibText container), `wmpprop:mainModeVis.visible` (visMeta/visRating) — all must evaluate as *visible*.
- `wmpenabled:player.controls.pause` (pause group visibility).
- `jscript:expr` evaluated once at load (`down="jscript:player.settings.getMode('shuffle');"`, `width="jscript:view.width-187"` etc. — layout expressions must re-evaluate on resize or be converted to anchor rules).
- Handler strings like `onClick="jscript:player.launchURL(...)"` and `value_onchange="wmpprop:player.settings.volume = value;…"` are valid JS because `jscript:`/`wmpprop:` parse as **labels**.

**JScript/WMP quirks the runtime must support**
- Element ids are **globals** in the view's script scope; scripts build ids with `eval()` (`eval(win + x + "_" + num + ".alphaBlendTo(...)")`, `eval(button + ".upToolTip = locHide" + tip + ".toolTip")`, `eval("autoRate"+x+".visible='true'")`, `eval(mainButtons[x] + "_" + color + ".png'")` — note the last one evals an **assignment statement** string like `btnTop.image='m_top_no_2.png'`).
- Handler code runs with the **element as implicit scope** (`with(element)`): `onMouseUp="toolTip='Volume'"`, `onMouseDown="left=1;top=4"`, `setMode('shuffle',down)`, `jscript:eq.wowLevel=value`.
- Global `event` object (`onHotKeyPress()` reads `event.keycode` without a parameter; others receive `event`); both `keycode` and `keyCode` spellings → member access must be **case-insensitive**. Same for `theme.loadpreference/savepreference`, `player.currentmedia`, `foregroundcolor`, `downToolTIp`, `upTooltip`, XML `resizAble`, `titlebar`/`titleBar`, `onload`/`onLoad`.
- **String→bool coercion** on boolean properties: `infoMenuBack.visible = 'false'` must hide (COM VARIANT semantics), `alphaBlend = '255'` numeric strings.
- `infoNavNext(navGo++)` relies on post-increment of a global in the attribute.
- Duplicate element id (`eqPresetText` twice) — last one wins as global; both render.
- `transparencyColor="#ff00ff"` on subviews/buttons; the main window **shape** comes from the magenta of `main_back_1.png` (opaque RGB PNG, 29 466 magenta px). Many element images (`volume_N.png`, `seek_N.png` RGBA with *opaque* magenta wedges; `eq_back_N.png`; frame pieces) contain #FF00FF that must render transparent — **pre-process every image: exact #FF00FF → alpha 0**.
- `backgroundColor="none"` views (transparent windows).
- Timers: controlView 100 ms; eqView 500 ms; plView 800 ms; visView 500 ms; videoView 500 ms; infoView 500 ms; none on mainView.
- `onResize="resizeListBox()"` on plView; `onKeyPress` on views; `onEndAlphaBlend`, `onEndMove`.
- Fonts: Arial (metadata 10, time 11), Tahoma 8 bold (EQ preset, playlist bars), Verdana 8 (search). WMP font sizes are **points** (8 pt ≈ 10.7 px at 96 dpi). Tahoma is absent on macOS/Linux → provide fallback.
- No `clippingColor`, no `<bars>`, no tiled main backgrounds (tiling only in frame edges: `pl_*_tile`, `f_*_tile`, `vis_star_back*.png`).

---

## 10. Web-port notes

**Risks / non-mapping items**
1. **Floating multi-window architecture**: 6 independent windows coordinated through preference mailboxes polled by an invisible controller. In the browser, render each view as an absolutely positioned, draggable, chroma-keyed panel on a shared stage; emulate `theme.openView/closeView` and run the 100 ms controller timer (or patch `savePreference('remoteCallX')` to call `toggleView` directly). Namespace preferences per skin (WoW and STALKER use identical keys).
2. **Window resizing**: `view.size('bottomright')`, `view.width/height` assignment, 8-piece frames with `jscript:view.width-N` geometry, `minWidth/minHeight`, video snap-to-size. Needs a resize engine that recomputes `jscript:` layout expressions.
3. **Colour sync timing**: replicate per-view polling so the "ripple" (other windows following up to 0.5-0.8 s later) feels right; fix or preserve the first-click quirk deliberately.
4. **Audio/video model**: YouTube IFrame gives no samples → `<effects>` must be simulated (WMP Bars/Ambience/Battery-like canvas) driven by a fake spectrum; EQ, SRS WOW/TruBass, balance, crossfade are **UI-state only** (crossfade could be faked with YouTube `setVolume` ramps). Volume/mute/seek/play map to the IFrame API.
5. **Video detection**: every YouTube item technically has video. If `ImageSourceWidth>0` is reported for music, the skin will auto-open the video window and auto-close the vis window. Decide per item (expose 0 for "music" mode; >0 only when the user asks for video). Closing the video window stops playback (keep or soften).
6. **Video settings**: `vidset.brightness/contrast/saturation/hue` can map to CSS `filter: brightness() contrast() saturate() hue-rotate()` on the iframe wrapper.
7. **CD features** (Rip Audio CD mode, drives list, `copy()`) have no browser equivalent → hide/disable `btnCdRip` or repurpose it.
8. **`launchURL` to dead 2004-2005 sites** (gamespot, gamespy, ign, actiontrip, gr.bolt.com, 1up, shop.blizzard.com affiliate links, microsoft.com XP page) → open Wayback Machine snapshots in a new tab, or show a tooltip; never auto-navigate.
9. `theme.openDialog('FILE_OPEN')` → replace with a YouTube URL/search prompt or the library browser.
10. Animated GIF restart (intro) and exact GIF timing (30 ms frames are fine in browsers; 0-10 ms would be clamped).
11. Fonts in points + Tahoma fallback; `fontSmoothing`.

**Where Artist → Album → Song library browsing fits best**
- The **playlist window**: the right-hand `plListBox1` already lists "Now Playing" + collections and drives `playlist1` on selection, and the `plSearchEdit` box already searches Author/Title/Album/AlbumArtist/Genre. Populate the listbox with a drill-down (Artists → Albums → "All songs") or reuse the auto-playlist names ("All Music"), and let selection fill `playlist1` (double-click = play, exactly as `playSelPlaylist()` does). The `btnCdRip` slot (#0066ff in `pl_set`) could be repurposed as a "Library/Now Playing" toggle since CD ripping is meaningless.
- Secondary: the info window's menu-and-pages pattern could host a themed "browse" panel, but it's image-based and less suitable.

---

## Port notes

Hand-port in `components/skins/world-of-warcraft/`: `index.tsx` (controlView, window state, sizes), `main-view.tsx` (the shield and the colour state machine), `theme.tsx` (the two colour sets, the per-window colour followers, the 8-piece gilded frames), `side-views.tsx` (playlist, visualization, equalizer), `info-view.tsx` (the 16-page information window), and `tsf-template.tsx`, the parts of TheSkinsFactory's 2005 template shared with the S.T.A.L.K.E.R. port (alphaBlendTo, controlView mailboxes, resize grip and remembered sizes, library listbox + search, vis overlays).

Album window: the visualization window's gilded 8-piece frame (following the bronze/gold theme on its own 500 ms timer), its visSet ◀ ▶ flipping between info and art and its × closing it (`side-views.tsx` `AlbumView`), info page in the main display's gold on black, 392×300 (min 392×264) left of the shield (where the info and visualization windows, closed by default, also open), open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the metadata text (through a new `remoteCallAlbum` mailbox).

**Ported**
- Main window: bronze and gold bodies, metadata marquee (`updateMetadata`: "Waiting...", then `<status> - <author> - <name> / <album>`), elapsed time ("00:00" when stopped), window buttons, playlist/EQ and vis/info buttons with Show/Hide tooltips, colour knob, volume and seek ball sliders (31-frame strips, per colour), transport with disabled art, pause overlay while playing, and the "Games for Windows" intro GIF (134 frames, ~5 s, once per load, no sound, so it doesn't wait for `powered`).
- controlView: window buttons write the `remoteCallPl/Eq/Vis/Info`, `minimizeView` and `exitView` mailboxes and a 100 ms timer toggles the window, minimizes or closes, as in `checkRemoteViewStatus()`. `onLoadSkin()` resets `exitView`/`vidViewer`. Open windows persist (`plViewer`/`eqViewer`/`visViewer`/`infoViewer`), the playlist and vis sizes too (`plWidth/plHeight`, capped at 540 px tall, `visWidth/visHeight`).
- Colour themes: `colorPlayer()`, `htcpMain()`, `htcpCheck()` and `htcpStartup()` statement for statement. `mainBack2` fades over 700 ms (pref `htcpTimer`) and every button image set swaps. The EQ, vis and info windows poll `htcpID` every 500 ms and the playlist every 800 ms (`htcpEq/Pl/Vis/Info`), so they ripple into the new colour 0.5-0.8 s after the shield, with the same 700 ms fade of their `_2` frame pieces and their own button sets.
- Equalizer: 10 bands, preset prev/next and name (black text over a gold copy), reset (also centres balance), crossfade, SRS on/off with the 300 ms label dimming (speaker 70, labels 100) and the WOW/TruBass sliders hidden while off, speaker size, balance with a value tooltip while dragging.
- Playlist: the music library (`PlaylistControl`), shuffle/repeat, close, resize grip (drag or arrow keys ±20 px), and the right-hand column: "Media Library" label, search box ("Search..." placeholder cleared on focus, button enabled once something is typed, Enter or the button searches) and the listbox ("Now Playing" plus every album, 14 px rows, double-click plays and jumps back to "Now Playing").
- Visualization: simulated effect, prev/next (the effect-name band fades in on hover/focus in 200 ms and out in 500 ms), artist/title and rating bands (fade out in 400 ms when the mouse leaves with media open, back in 200 ms on move), 5-star rating ("Rate Song" / "Rated" / "Rating", big empty star when nothing is loaded), resize grip.
- Info window: `showInfo()`, `infoNavNext/Prev()`, `navCheck()` and `endAlphaBlend()` ported literally, including the `navGo++` argument trick, the 400 ms fade-in from alpha 50, the 500 ms fade-out back to the menu, the page becoming the next page's background, and the link hotspots appearing only after a page has fully faded in (link5 isn't hidden by the arrows, as in the original). All 11 links open 2005 Wayback snapshots.

**Easter eggs and how to trigger them**
1. **"Games for Windows" intro**: load the skin; the logo animation plays once in the screen and ends transparent.
2. **Gold ⇄ bronze**: click the small round knob under the screen ("Change Skin Color"). The shield fades in 700 ms and every open window follows 0.5-0.8 s later. Remembered. Clicks during a fade do nothing (`htcpCheck` debounce).
3. **The startup-flag quirk**: §3.1 above misreads it. `htcpStartup()` skips its `htcpMain()` when `htcpTimerStatus` is "false", but `onLoadMain()` calls `htcpMain()` again right after `htcpStartup()` has saved "true" (js:148-149), so the saved colour and its button set are applied on every load and the first click after load does toggle. What remains, and is ported, is that this second call starts an invisible 700 ms fade to the alpha the body already has, and `htcpCheck()` only flips `htcpStatus` when it ends (WMP fires `onEndAlphaBlend` even at the target alpha): a click on the knob within 0.7 s of the skin loading does nothing.
4. **Hidden fade speed**: set the `wmp:world-of-warcraft:htcpTimer` localStorage key (ms) and every crossfade uses it.
5. **Info window**: "i" button on the shield's right. About (2 pages; page 2's "Click here" / "Online Store"), Awards (3 pages; GameSpot, GameSpy, IGN, ActionTrip, Game Revolution, 1UP and the complete list), 10 screenshots, Web Destinations (homepage, trailer, buy, Game with Windows XP). The hotspots only exist once a page has faded in; hover shows the gold underline.
6. **Dead EQ pill**: the third pill ("-|-") in the EQ's top bar has art but no handler (it was the template's skin-sounds toggle, and this skin has no sounds).
7. **Keyboard**: Z/X/C/V/B transport. **L** does nothing (`openMediaFile()` without its 'file' argument). On the focused volume ball, Left/Up is louder and Right/Down quieter (reversed versus most skins) and any key unmutes; on the focused seek ball Left/Down −10 s, Right/Up +10 s; on resize grips ±20 px.
8. **Star ratings** in the vis window (stored per song in a global preference, shared with S.T.A.L.K.E.R.).

**Deviations**
- Left out: the video window and its settings drawer (it only opened itself for video media), CD ripping (the CD pill has no handler) and the file dialog ("Open Media File" opens the playlist/library).
- The listbox lists the library's albums instead of WMP playlists, and a search narrows the listbox to albums with a matching artist, album or track title (double-click plays from the first matching track). Single-clicking an album only selects it: `PlaylistControl` can't be pointed at an album from outside.
- The playlist starts open (it is the music library); the original remembered whatever was open.
- No play counts, so `UserEffectiveRating` is 0 and the auto-rated stars never show.
- The vis overlays draw above the effect (the .wms gives the windowless effect zIndex 30, over the overlays). The effect-name text sits at the band's left, as a width-less WMP text would.
- The speaker label's tooltip uses the names painted on it (Headphones / Normal / Large Speakers).

**Kit gaps worked around locally** (candidates for `components/wmp`)
- `tsf-template.tsx` `useAlphaBlend`: alphaBlendTo whose end event fires from a timer (also when already at the target) and that waits two frames after an instant `alphaBlend =` set.
- `tsf-template.tsx` `useControlView`, `ResizeGrip`, `loadViewSize`/`useSaveViewSize`, `LibraryPanel`, `VisScreen`.
- `ButtonGroup` elements have `onHover` but no leave/focus/blur; the vis prev/next group is wrapped in a div for `hideVisEffectsText()`.
- `SkinWindow` clamps a new window's y with its unscaled height, so on phones the fit-scaled (453 px wide) playlist is pushed up over the bottom of the 342 px shield, covering the transport bar until it is dragged down or the shield is tapped.

**Not verified**: real-WMP timing of the colour ripple, the vis overlay z-order, playback-driven states (nothing was played in the shared browser), and touch on a phone.

### Kit migration

- From the kit: the TSF template (`useControlView`, `remoteCall`, `loadViewSize` / `useSaveViewSize`, `LibraryPanel`, `VisScreen`) from `components/wmp/tsf.tsx`, `useAlphaBlend` from `motion.tsx`, `ResizeGrip` from `window.tsx`, and the info window's links through `openArchived` (`links.ts`; each keeps its exact 14-digit snapshot stamp, so the URLs are unchanged).
- The vis prev/next group lost its wrapper div: each arrow now carries `GroupElement` `onLeave` / `onFocus` / `onBlur` next to `onHover`, which is exactly warcraft.wms's per-element `onMouseOut` / `onFocus` / `onBlur`. Moving from one arrow straight onto the other runs hide then show in the same event, so the band stays up as before.
- `tsf-template.tsx` is now only re-exports of `components/wmp/tsf.tsx`. This skin no longer imports it, and by the end of this migration no other port did either; it is left in place for the final cleanup to delete.
- Kept local (skin-specific): `theme.tsx` (the two colour sets, the per-window colour followers, the gilded 8-piece frames) and the info window's page machine. The volume / seek `CustomSlider`s were already kit (their strips are side by side, which the kit's `layout="auto"` keeps).
- Verified in the browser (2026-12-01): vis arrows show / hide the effect-name band on hover, leave, focus and blur (200 / 500 ms); the colour knob fades to gold and back (with the onEnd debounce); Web Destinations links open the same archive URLs; no console errors.
