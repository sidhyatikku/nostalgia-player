# Utomjording (WMP skin) — implementation spec

> Research notes written on 2026-12-02 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/utomjording/source/` (`utomjording.wms`, 576 lines; `utomjording.js`, 195 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Source: `skins-src/utomjording.wmz` (64 files: the `.wms`, the `.js` and 62 BMPs; no GIFs, no sounds, no cursors, no `preview.png`). Assets: 58 images, 3 hit maps (`minfullclosemap`, `playcontrolmap`, `sidebuttonsmap`), 1 slider value map (`volumemap`), no sounds (`public/skins/utomjording/`, manifest `components/skins/utomjording/assets.gen.ts`).

*Utomjording* is Swedish for "extraterrestrial". The skin is one of Microsoft's **30 launch skins for Windows Media Player 7** (August 2000), made by Henrik Löwenadler (HL Design, part of the SkinWerkz group) before he co-founded TheSkinsFactory (docs/skin-history.md: TSF's 2003 portfolio names "Vario, Utomjording"). Hence `©2000 Microsoft Corporation` in both files, and a script adapted from Microsoft's own launch-skin template (the Headspace / Windows Classic family: `plPane`/`visPane`, `SetVisibility`, a `xVisTt` string table, `UpdateMetadata` writing an `artist` text), with the parts it doesn't need cut away, along with some it did.

One frameless 450 × 350 window: a chrome alien skull with a see-through eye socket, a 200 × 148 grey LCD screen in a bevelled rim, transport keys running along the brow, a dial for the volume, and four side keys that switch the screen between the visualization, an info page, the playlist and the equalizer.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme id>` | `Utomjording` (wms:5), no title |
| author | `Henrik Löwenadler, HL Design of SkinWerkz` (wms:6) |
| copyright | `©2000 Microsoft Corporation. All rights reserved.` (wms:7; the header comments of both files say the same) |
| scripts | `Utomjording.js` + `res://wmploc.dll/RT_TEXT/#132` (WMP's `os*` / `ps*` constants, for `osMediaOpen`, `psPlaying`, `psPaused`) (wms:13) |
| view events | `onLoad="Init();"`, `onClose="OnClose();"` (wms:14-15). No timer. |
| player events | `<player PlayState_onchange="OnPlayStateChange();" OpenState_onchange="OnOpenStateChange();">` (wms:17-21) |
| target | WMP 7.0 (file dates 2000-04-25 … 2000-08-06; the `.wms` was saved last, 2000-08-06 00:59) |

**One view**, 450 × 350 (`width`/`height` on the view, wms:9), `backgroundColor="none"`, `transparencyColor="#FF00FF"`, `titleBar="false"`, `resizable="false"`. The window shape comes from the four frame bitmaps (magenta = desktop).

Element tree (view coordinates; children of the screen are relative to 127,104):

| id / element (wms) | pos | size | notes |
|---|---|---|---|
| screen `<subview zIndex="-1">` (23-393) | 127,104 | 200×148 | `background="BaseScreen.bmp"` is not a WMP attribute (ignored); holds the five panes below |
| `Videoview` (30-45) + `vid` `<video>` (36-43) | 0,0 | 200×148 | `BaseScreen.bmp`; windowed video, `onVideoStart="StartVideo();"`, `onVideoEnd="EndVideo();"` |
| `vis` (47-84) + `visEffects` `<effects>` (52-60) | 0,0 | 200×148 | `BaseScreen.bmp`; windowless Ambience, `visible="wmpenabled:player.controls.stop"`, click `next()`, double-click `settings()` |
| (buttongroup, 62-82) | 236,260 in `vis` | – | two `bVisToggle` elements; outside the 200×148 subview and its art is missing (§8) |
| `sPlView` (88-112) + `pl` `<playlist>` (94-111) | 0,0 | 200×148 | hidden; the playlist, `backgroundImage="BaseScreenPL.bmp"` |
| `sInfo` (116-201) | 0,0 | 200×148 | hidden; `BaseScreen.bmp` + nine buttons: the credits and link page |
| `sEq` (205-391) | 0,0 | 200×148 | hidden; `BaseScreenEq.bmp`: ten EQ sliders, reset, presets, the seek bar |
| top `<subview>` (397-485) | 0,0 | 450×104 | `BaseTop.bmp`: lion, ▼▲✕, time, transport, pause |
| left `<subview>` (488-494) | 0,104 | 127×246 | `BaseLeft.bmp` only |
| bottom `<subview>` (498-515) | 127,252 | 200×98 | `BaseBottom.bmp` + the scrolling title |
| right `<subview>` (519-573) | 327,104 | 123×246 | `BaseRight.bmp`: volume dial, side keys |

---

## 2. Look

- **The skull** (`BaseTop`, `BaseLeft`, `BaseRight`, `BaseBottom`, keyed `#FF00FF`): brushed, organic chrome, dark grooves on the left, a round chrome ball (the volume dial) bottom right. A **see-through oval "eye socket"** in the brow (`BaseTop.bmp` 230…315 × 58…80) shows the desktop.
- **The screen** (200×148, `#A4ADAF` grey-green LCD with a pale `#D0D9DC` swirl of arcs top-left, the white-outlined **UTOMJORDING** logo across the middle, "HL-DESIGN 2'K" and a faint bird emblem bottom right). Its rim, in the frame bitmaps, is a 5 px bevel: dark line, two `#CCCCCC` lines, white line, black line (right side), shaded darker on the left and top.
- **Side panel** right of the screen (`BaseRight`, 333…350 × 173…224): flat `#DFDFDF` silver with four black glyphs (✱ visualization, **i** info, ≡ playlist, ▮▮▮ equalizer; `Sidebuttons.bmp`); hover greys them (`ro`), pressed greys them further (`dn`).
- **Transport** along the brow (`PlayControl.bmp`, 105×45 at 57,46): five chrome pebbles ⏮ ▶ ■ ⏭ ⏏ climbing to the right. Hover brightens the glyph (`ro`), pressed darkens the pebble and drops it 1-2 px (`dn` is 105×47), disabled greys the glyph (`dis`). ‖ (`Pause.bmp`, 20×13) covers ▶ while playing.
- **▼ ▲ ✕** pebbles in the top-right horn (`minfullclose.bmp`, 41×20 at 356,57); hover/down greys the glyph.
- **Lion / eagle head** emblem in the brow (`Lion.bmp`, 31×23 at 190,54), a hidden link: hover lightens it (`Liondn.bmp`).
- **Texts** (all `fontType` attributes are ignored by WMP: TEXT's attribute is `fontFace`, so every text is **Tahoma**):

| text | pos | font | colour | value |
|---|---|---|---|---|
| time (wms:440-445) | 269,87 · w37 | Tahoma 7 pt **bold** (`FontType="Verdana"` ignored) | `#000000` | `currentPositionString` (empty when stopped) |
| `metadata` (wms:502-511) | 163,258 · 152×11 | Tahoma 7 pt | `#383F41` | `currentMedia.name`; `textwidth_onchange` → `scrolling = textwidth > width` |
| `textpreset` (wms:360-364) | 148,180 · w50, centred | Tahoma 7 pt | `#424C4F` | `eq.currentPresetTitle` |

- **Playlist** colours: text `#5D6769` on `#A4ADAF` (`BaseScreenPL.bmp` is a flat `#A4ADAF`), playing item **white** on `#A4ADAF`; `fontType="Verdana"` / `fontSize="7"` are not PLAYLIST attributes, so WMP draws it in the system font (Tahoma 8 pt in 2000), selection in the system highlight (`#0A246A`, white text, on Windows 2000).
- **Info page** art: pixel-font text in navy `#122035` on the screen; the links' hover images are grey `#596C70`.
- **EQ page** (`BaseScreenEq.bmp`): pixel-font "EQUALIZER" and "PROGRESS" header boxes with double rules, a box with RESET and the preset arrows, ten dashed slider wells, a dashed progress well; outlines `#424C4F`.

---

## 3. States & modes

Script globals (js:5-12): `plPane = 0`, `infoPane = 1`, `eqPane = 2`, `vidPane = 3`, `visPane = 4`, **`currentPane = 4`**, `vidIsRunning = false`.

### The pane switch, and why it never toggles

The four side keys call `ToggleVis` / `ToggleInfo` / `TogglePlaylist` / `ToggleEq` (js:152-178), each `SetVisibility(currentPane == X ? (vidIsRunning ? vidPane : visPane) : X)`. `SetVisibility(newPane)` (js:71-149), statement by statement:

| step | `plPane` (77-88) | `infoPane` (90-102) | `eqPane` (104-116) | `visPane` (133-145) |
|---|---|---|---|---|
| 1 | `bVisToggle.enabled = true` (dead group) | same | same | same |
| 2 | `pl` + `sPlView` shown | `sInfo` shown | `sEq` shown | `visEffects` shown |
| 3 | `sEq`, `vid`, `visEffects` hidden (+ `bgToggleEq.down = false`) | `sEq`, `pl`, `sPlView`, `vid`, `visEffects` hidden | `pl`, `sInfo`, `sPlView`, `vid`, `visEffects` hidden | `sInfo`, `pl`, `sPlView`, `sEq`, `vid` hidden |
| 4 | `… = vidIsRunning ? xVideoTt.toolTip : xVisTt.toolTip` | same | same | `bVisToggle.upToolTip = xVisTt.value` |
| 5 | `currentPane = newPane` (js:148) | | | |

**Step 4 throws**: `xVideoTt` / `xVisTt` were the template's invisible string-table `<text>` elements, and Utomjording never defined them ("'xVisTt' is undefined"). WMP swallows script errors per handler (wmp-engine-semantics B.2), so the visibility changes of steps 2-3 stick, but **step 5 never runs: `currentPane` stays `visPane` forever.** Consequences:

- The side keys are **selectors, not toggles**: Info / Playlist / EQ always open their page (pressing one again just re-opens it); only ✱ goes back to the visualization (`ToggleVis` → `SetVisibility(visPane)` every time).
- **The Playlist case never hides `sInfo`** (step 3), so Info → Playlist leaves the info page visible under the playlist. The playlist is a windowed control (an HWND, always above windowless art) and fills the screen, so nothing shows; `sInfo` stays "visible" until EQ or ✱ hides it.
- `bgToggleEq.down` / `bgTogglePl.down = false` do nothing (non-sticky elements are never down); the side keys' tooltips never change.

### The visualization's visibility (three writers, last one wins)

| writer | when | value |
|---|---|---|
| `visible="wmpenabled:player.controls.stop"` (wms:56) | load, and every play / open state change | stop available (playing, paused, buffering…) |
| `OnPlayStateChange()` (js:47-52) | every play state change, **whatever the pane** | `!vidIsRunning && (playing ∥ paused)` |
| `SetVisibility` | a side key | `true` on ✱, `false` on Info / Playlist / EQ |

So on the ✱ page the screen shows the **UTOMJORDING logo** (`vis`'s own `BaseScreen.bmp`) while stopped and the visualization while playing or paused, except that **pressing ✱ while stopped shows the (idle, black) visualization anyway** until the next state change. A play-state change on another page turns the visualization on underneath that page (invisible: the EQ and info pages are opaque, the playlist windowed).

### Other handlers

- `Init()` (js:16-27): playlist column modes (Name stretches, Time fits its data), then `OnOpenStateChange()`. With a media item already open that call throws (below), so `Init` stops there: `OnPlayStateChange()` and the video check never run from `Init`.
- `OnOpenStateChange()` (js:29-39), on `osMediaOpen`: `vidIsRunning = ImageSourceWidth > 0`, then `UpdateMetadata()` → **`artist.value = …` throws** (no `artist` text in the skin, js:192-195), so `bClose.enabled = !vidIsRunning` (another missing element) never runs. Net effect: only `vidIsRunning` is set.
- `OnClose()` (js:41-45): `mediacenter.effectType` / `effectPreset` ← the visualization's, so full mode inherits the skin's last visualization. `Init` never reads them back: the skin **always opens on Ambience**, preset 0.
- `StartVideo()` / `EndVideo()` (js:56-69): video media → `SetVisibility(vidPane)` (throws at js:129, before `bVisToggle.enabled = false`), and ✱ then returns to the video (`ToggleVis` picks `vidPane` while `vidIsRunning`).
- `getMetaData(mediaobject)` (js:180-190): a debugging dump of every media attribute ("metadata\r----------…"), never called.

No colour schemes, no compact mode, no preferences, no timers.

---

## 4. Intro / outro & animations

**None.** No animated GIFs, no `moveTo` / `alphaBlendTo`, no `timerInterval`; the skin appears fully drawn. The only motion:

- the title **marquee** (`metadata`, WMP defaults: 6 px every 85 ms, a two-space gap) when the name is wider than 152 px;
- the visualization (Ambience by default).

---

## 5. Sounds

None (no WAVs in the archive, no `playSound`).

---

## 6. Controls map (absolute coordinates)

| Control | Pos · size | Art | Hit map colour | Tooltip | Action |
|---|---|---|---|---|---|
| Lion head | 190,54 · 31×23 | `Lion` / hover `Liondn` | – | "Go to HL Design!" | `player.launchURL('http://www.hl-design.com')` |
| ▼ minimize | 356,57 group · 41×20 | `minfullclose` / `ro` / `dn` / disabled `minfullclose` | `#00FFFF` (0,0 10×10) | "Minimize" | `view.minimize()` |
| ▲ full mode | same | | `#00FF00` (16,3 11×11) | "Return to Full Mode" | `view.returnToMediaCenter()` |
| ✕ close | same | | `#FF0000` (30,10 11×10) | "Close" | `view.close()` |
| time | 269,87 · w37 | Tahoma 7 bold black | – | – | `currentPositionString` |
| ⏏ Open | 57,46 group (z1) · 105×45 | `PlayControl` / `ro` / `dn` (+ hoverDown) / `dis` | `#FF0000` (top right) | "Open File" | `player.URL = theme.openDialog('FILE_OPEN','FILES_ALL')` |
| ⏮ | same | | `#00FF00` (bottom left) | Previous | `prevelement` |
| ▶ | same | | `#0000FF` | Play | `playelement`, `tabStop="wmpenabled:player.controls.play"` |
| ■ | same | | `#FFFF00` | Stop | `stopelement` |
| ⏭ | same | | `#00FFFF` | Next | `nextelement` |
| ‖ | 74,65 (z2) · 20×13 | `Pause` / `ro` / `dn` / `dis` | – | Pause | `pausebutton`, `visible="wmpenabled:player.controls.pause"` (over ▶) |
| title | 163,258 · 152×11 | Tahoma 7 `#383F41` | – | (full text when cropped) | `currentMedia.name`, marquee when too wide |
| volume dial | 338,255 · 51×51 | `VolumeKnob.bmp` (20 frames, `transparencyColor="#00FFFF"`, unused) | `VolumeMap.bmp` (black lower-left → white lower-right, a dead notch at the bottom) | "volume control" | `value_onchange="player.settings.volume = value"` (doesn't unmute; `borderSize="10"` means nothing on a customSlider) |
| ✱ | 332,174 group · 20×51 | `Sidebuttons` / `ro` / `dn` / disabled `dn` | `#00FFFF` (0,0 20×15) | "View Vizualisation" (sic) | `ToggleVis()` |
| **i** | same | | `#00FF00` (0,15 20×12) | "View Info Box" | `ToggleInfo()` |
| ≡ | same | | `#FF0000` (0,27 20×10) | "View Playlist" | `TogglePlaylist()` |
| ▮▮▮ | same | | `#0000FF` (0,37 20×14) | "View Graphic Equalizer" | `ToggleEq()` |

**Screen, ✱ page** (`vis`): `visEffects` 127,104 · 200×148, windowless, `currentEffectType="ambience"`; **click = `next()`** (next preset, rolling into the next visualization), **double-click = `settings()`** (WMP's visualization options). It blocks clicks while visible.

**Screen, info page** (`sInfo`, all `transparencyColor="#FF00FF"`, z1; links have only a hover image, so pressing shows the normal art):

| art | pos | hover | tooltip | link |
|---|---|---|---|---|
| `this is.bmp` "THIS SKIN IS DESIGNED BY HENRIK LÖWENADLER, HL DESIGN." | 142,134 | – | – | (dead button) |
| `moredesigns.bmp` "VISIT HL-DESIGN.COM FOR MORE DESIGNS." | 142,151 | `moredesignsdn` (only "HL-DESIGN.COM" lights) | "Click to go to designers website" | http://www.hl-design.com |
| `getmoreskins.bmp` "GET MORE SKINS:" | 142,199 | – | – | (dead) |
| `HLDesign.bmp` "HL DESIGN" | 147,209 | `HLDesigndn` | "HL Design" | http://www.hl-design.com |
| `Deskmod.com.bmp` | 147,219 | `Deskmod.comdn` | "HL Design" (sic) | http://www.deskmod.com |
| `Byteaudio.bmp` | 147,229 | `Byteaudiodn` | "HL Design" (sic) | http://www.byteaudio.com |
| `getmoremusic.bmp` "GET MORE MUSIC:" | 222,199 | – | – | (dead) |
| `Byteaudio.bmp` | 227,209 | `Byteaudiodn` | "HL Design" (sic) | http://www.byteaudio.com |
| `windowsmedia.bmp` "WINDOWSMEDIA.COM" | 227,219 | `windowsmediadn` | "HL Design" (sic) | http://www.windowsmedia.com/music |

**Screen, EQ page** (`sEq`, `BaseScreenEq.bmp`):

| control | pos | art | notes |
|---|---|---|---|
| `eq1`…`eq10` | x 221 + 9·(n−1), y 122 · 3×68 | `vertical_slider.bmp`, thumb `Eqbutton.bmp` (3×2) | vertical, `borderSize="6"`, −14…14, `wmpprop:eq.gainLevelN` / `value_onchange`, "Graphic equalizer control"; `left="jscript:eqN-1.left+9;"` |
| reset | 190,123 · 21×5 | `reset` / hover `resetdn` | "Reset graphic equalizer controls", `eq.reset()` |
| ◀ preset | 133,182 · 7×7 | `prevpreset` / hover+down `prevpresetdn` | **`onMouseDown`** `eq.previousPreset()`, no tooltip |
| preset name | 148,180 · w50 | text | `eq.currentPresetTitle` |
| ▶ preset | 206,182 · 7×7 | `nextpreset` / hover+down `nextpresetdn` | **`onMouseDown`** `eq.nextPreset()` |
| `seek` | 132,219 · 189×5 | `ProgressBar.bmp` tiled, thumb `ProgressButton.bmp` (4×5) | `borderSize="2"`, 0…duration, value `currentPosition`, **`onDragEnd`** seeks, "Seek", `useForegroundProgress` = download progress (no foreground image) |

**Screen, playlist page** (`pl`): 127,104 · 200×148, `columnsVisible="false"`, columns Name / Time, drop-down shown, no edit / move buttons.

---

## 7. Media features

- Transport: open, previous, play/pause, stop, next. No mute, shuffle, repeat or balance.
- **Seek** only on the EQ page (the "PROGRESS" well), and only on release.
- **Volume** dial (20-frame knob, a grey ramp from 7 to 5 o'clock).
- **Playlist** in the screen: album drop-down + bare Name / Time rows, playing item in white.
- **Equalizer**: 10 bands ±14 dB, reset, previous / next preset with the preset name.
- **Visualization**: windowless Ambience in the screen; click for the next preset; hidden while stopped.
- **Video**: the `vid` element would take the screen (not ported: audio only).
- Metadata: the title only (`currentMedia.name`); no artist, no status text, no duration.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **The lion is a link.** The bird/lion head on the brow lights up on hover ("Go to HL Design!") and opens hl-design.com.
2. **Info page credits** (the **i** key): "This skin is designed by Henrik Löwenadler, HL Design", a link to hl-design.com ("VISIT HL-DESIGN.COM…", only the address lights), and "GET MORE SKINS: HL Design, Deskmod.com, Byteaudio.com / GET MORE MUSIC: Byteaudio.com, WindowsMedia.com". **Every link but the first is tooltipped "HL Design"**, even Deskmod, Byteaudio and WindowsMedia (copy-paste). The labels ("THIS SKIN IS…", "GET MORE SKINS:", "GET MORE MUSIC:") are dead buttons.
3. **The eye socket is a hole.** The oval in the brow is keyed out: the desktop shows through it and clicks pass through to whatever is behind the player.
4. **Side keys don't toggle** (§3): the missing `xVisTt` / `xVideoTt` string table makes `SetVisibility` throw before `currentPane = newPane`, so every key just selects its page; only ✱ returns to the visualization.
5. **Info under the playlist** (§3): Info → Playlist leaves the info page "visible" beneath the (windowed) playlist until EQ or ✱.
6. **The logo screen only appears while stopped**; pressing ✱ while stopped shows the idle visualization (black) instead, until the next play-state change.
7. **Click the visualization** for the next preset; a double-click opens WMP's visualization settings (its first click still advances).
8. **The seek bar hides on the EQ page** ("PROGRESS"), and only seeks when released.
9. **EQ preset arrows act on mouse-down**, not on click.
10. **Ambience every time**: the skin always opens on Ambience (it never reads `mediacenter`), but on close writes its visualization back, so full mode inherits it.
11. **Dead visualization buttons**: a "Previous visualization" / "Next visualization" button group (wms:62-82) sits at 236,260 inside the 200×148 `vis` subview (off the screen: WMP clips children to their subview), its art `presets.bmp` / `presetsmap.bmp` isn't in the archive, its handlers `VisClick()` / `VisClick2()` don't exist, and both elements share the id `bVisToggle`.
12. **Script leftovers from Microsoft's template**: `vidPane` / `StartVideo` / `EndVideo`; `UpdateMetadata()` writing a missing `artist` text (throws on every media open, so `bClose.enabled`, for a `bClose` that doesn't exist either, never runs); `getMetaData()`, a debugging dump of every media attribute, never called; `bgToggle*.down` / `downToolTip` assignments on non-sticky keys.
13. **Ignored attributes**: `background="BaseScreen.bmp"` on the screen subview, `FontType="Verdana"` on the texts and `fontType` / `fontSize` on the playlist (not WMP attributes: everything is Tahoma), `enable="true"` / geometry / `backgroundImage` on the non-visual `equalizerSettings`, `value="reset"` on the reset button, `borderSize="10"` on the volume customSlider.
14. **"Open File" cancelled = media cleared**: the ⏏ key assigns the file dialog's result straight to `player.URL`; cancelling assigns "" (unverified).
15. **A pink pixel**: `windowsmedia.bmp` / `windowsmediadn.bmp` carry one `#FE00FF` pixel after ".COM": one off the magenta key, so it shows as a pink dot.
16. **Typos**: "View Vizualisation", "volume control" (lower case), "Click to go to designers website".
17. **Unreferenced images** (the importer's list):
    - `background.bmp` (300×200, an orange panel with magenta / violet ellipses and "− +"), `hover.bmp` (the ellipses as ▶ / ◀ buttons), `map.bmp` (green / red ellipses), `thumb.bmp` (10×10 green slider thumb), `dial.bmp` (624×48: a 13-frame blue knob on cyan) and `dialmap.bmp` (48×48 grey wedge): the **WMP 7 SDK tutorial skin** ("simple art example" and its custom-slider dial), all dated 2000-04-25. Utomjording was started from Microsoft's sample folder, and its own volume dial follows the same `customSlider` recipe (`VolumeKnob` + `VolumeMap`).
    - `Eq.bmp` (200×57: ten band boxes plus a horizontal slider with ◀ ▶ arrows), `EqBar.bmp` (2×46 dashed track) and `ball_thumb.bmp` (2×2 thumb), 2000-07-14: **the first equalizer**, replaced two days later by `BaseScreenEq.bmp` + `vertical_slider.bmp` + `Eqbutton.bmp`.
    - `designerswebsite.bmp` ("DESIGNERS WEBSITE", 07-14 15:32): replaced three minutes later by `moredesigns.bmp`.
    - `BaseScreentrans.bmp` (200×148, solid magenta = fully transparent): a see-through screen, probably meant for the video pane.
18. No hotkeys, no sounds, no preferences, no timers.

---

## 9. Runtime requirements

- Frame bitmaps as window shape (transparent pixels click-through, including the eye socket).
- Button groups with per-region hover / down / hoverDown / disabled sheets; predefined transport elements with `wmpenabled:` states; a pause button over play.
- `customSlider` (20-frame dial, grey value map); vertical sliders with knob-only thumbs (EQ); a tiled horizontal slider with `borderSize` (seek, on release).
- Windowless effects (click / double-click), a playlist without column headers but with the drop-down, the shared equalizer (gains, presets, reset, preset title).
- Script error semantics: a handler stops at the first error, earlier writes stick (WMP swallows the error).
- `wmpenabled:` visibility bindings re-applied on play / open state changes, before the player handlers.

---

## 10. Web-port notes

1. Port `SetVisibility` and the four toggles literally, throw included: the visibility flags are written to a draft, the missing `xVisTt` / `xVideoTt` lookups throw, the error is swallowed and the draft committed, `currentPane` never changes.
2. Model `visEffects.visible` as the binding (stop available) applied on every play / open state change, then `OnPlayStateChange` on play-state changes; `SetVisibility` writes it too.
3. The playlist is windowed: draw it above the info page so Info → Playlist looks as in WMP.
4. Ambience isn't in the kit: start on the kit's first preset, keep the preset local (as the skin's own effects element), write it to the shared preset on unmount (`OnClose`).
5. Double-click on the visualization opens WMP's settings dialog: nothing here, but its second click must not advance a preset (`event.detail`).
6. `theme.openDialog` (⏏) → the playlist page (the music library), through the same `SetVisibility(plPane)`.
7. Fonts: Tahoma everywhere (the `fontType`s are ignored); the playlist in Tahoma 8 pt.
8. Links (2000 sites, all gone or moved): through the Internet Archive (2000 snapshots).
9. No intro, no sounds: nothing waits for `powered`.
10. Leave out the video element; `vidIsRunning` stays false.

---

## Port notes

Ported 2026-12-02 to `components/skins/utomjording/`: `index.tsx` (windows, placement), `main-view.tsx` (the skull, transport, dial, side keys, play / open state handling), `script.ts` (Utomjording.js), `screens.tsx` (the five screen pages), `album-view.tsx`. `meta.ts` unchanged (450×350, 2000, `public/previews/utomjording.jpg`).

Album window: a second Utomjording screen: the main screen's 5-px bevelled rim, sliced from `BaseTop` / `BaseLeft` / `BaseRight` / `BaseBottom` (corners as they are, edges stretched) with the white line right of and under it, in a plate of the side panel's silver (`BaseRight` 333…350, stretched) with its dark edge; a title bar with "Album" in the time display's Tahoma 7 bold black and two of the brow's pebbles cut round from `minfullclose.bmp` (normal / `ro` / `dn`): ▲ flips between the info page and the zoomed cover, ✕ closes; the LCD's colours inside (`#A4ADAF`, text `#383F41`, links navy `#122035`); an invisible resize grip; 310×320 (min 200×210), right of the player, centred on it (under it on phones, text zoomed with the stage); opened by clicking the scrolling title under the screen ("Show / Hide Album Info"). The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the library's View Album).

**Ported**
- `Utomjording.js` over one state record (globals + the visibility flags and tooltips its handlers write), statement by statement: `Init`, `OnOpenStateChange` (throws at `UpdateMetadata`'s missing `artist`), `OnPlayStateChange`, `SetVisibility` (throws at the missing `xVisTt` / `xVideoTt`, keeping its visibility writes; `currentPane` never changes), the four toggles, `OnClose` (on unmount). Handlers run on a draft and errors are swallowed, as in WMP.
- The `wmpenabled:player.controls.stop` binding on the visualization, re-applied on every play / open state change before `OnPlayStateChange`.
- The skull (four shaped bitmaps; the eye socket is a click-through hole), lion link, ▼ ▲ ✕ through `windowManager`, time (Tahoma 7 bold), transport group with hover / pressed / hover-pressed / disabled art and availability, ‖ over ▶ while playing, the 20-frame volume dial (grey value map, no unmute; arrow keys ±5), side keys with hover / pressed art, the scrolling title.
- Screen pages: the logo screen (`Videoview` / `vis` backgrounds), the visualization (click = next preset; the second click of a double-click doesn't advance), the info page (nine buttons, dead labels, "HL Design" tooltips, hover-only links), the EQ page (ten vertical sliders, reset, preset arrows on mouse-down, preset name, the seek bar committing on release), the playlist page (kit `MiniPlaylist`: browse bar + Name / Time rows, playing row white, above the info page like the windowed original).

**Easter eggs implemented (how to trigger)**
1. Hover the lion / eagle head on the brow; click it for HL Design (archived).
2. **i** key: the credits and links page; hover the links (every one but the first says "HL Design").
3. The eye socket in the brow is see-through: the page behind shows and takes clicks.
4. Press a side key twice: the page stays (no toggle); only ✱ goes back to the visualization.
5. Info, then Playlist: the info page stays "visible" under the playlist (invisible, as in WMP), until EQ or ✱.
6. Stop on the ✱ page: the UTOMJORDING logo; press ✱ while stopped: the idle (black) visualization instead.
7. Click the visualization for the next preset.
8. The seek bar is on the EQ page ("PROGRESS"), and seeks on release.
9. EQ preset arrows act on mouse-down.
10. The visualization opens on the first preset every time and hands its preset to the shared setting when the skin closes.

**Deviations**
- Ambience isn't in the kit: the visualization starts on the kit's first preset (local to the skin, like the original's own effects element) and writes it to the shared preset on unmount (`OnClose`). Double-click (WMP's visualization settings) does nothing.
- ⏏ "Open File" (`theme.openDialog`) opens the playlist page, the library, through the same `SetVisibility(plPane)`; cancelling can't clear the media.
- The video element and `vidPane` are left out (audio only); `vidIsRunning` stays false.
- The playlist uses Tahoma 8 pt (the system font WMP used, since `fontType` / `fontSize` aren't PLAYLIST attributes) and Windows 2000's selection colours; its drop-down is the kit's browse bar.
- Order of the binding vs `OnPlayStateChange` is assumed (binding first).
- No hotkeys (the skin has none).

**Kit gaps worked around locally**
- `Picture` / `cutStyle` write `url(${src})` unquoted, so an image whose name has a space (`this is.bmp`) doesn't draw: `screens.tsx` passes it with an `encodeURI`'d `src`.
- No `onMouseDown` on `ImageButton`: the preset arrows sit in a wrapper with `onPointerDownCapture` (as Secura does).
- No round clip / pressed state on `CutButton`: `album-view.tsx` has a small `Pebble` (three states of one `minfullclose.bmp` rectangle, `clip-path: circle()`).

**Verified in the browser** (dev server, 800-1700 px wide and the mobile preset): the intro-less load, play (visualization, time, ‖ over ▶), next preset on click, stop (logo) and ✱ while stopped (idle visualization), EQ page (preset ▶ on press → Rock, sliders follow), EQ key twice (stays), info page (all art, incl. `this is.bmp` after the fix), Info → Playlist (playlist on top, playing row white), volume dial (click → 83, frame follows), lion hover art, album window (close, title toggle, ▲ → cover, square, under the player on phones); no console errors. On 16:9 desktops the stage's settled scale leaves no room beside the 450-px skull, so the album window overlaps its right edge (the stage's "covers least" rule).
