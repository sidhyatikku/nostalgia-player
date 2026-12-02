# Main Street (WMP skin) — implementation spec

> Research notes written on 2026-12-02 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/main-street/source/` (`main street.wms`, 168 lines; `mst.js`, 90 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. No recordings of the skin running are known (it isn't in `docs/skin-history.md`).

Source: `main-street.wmz` (40 BMPs incl. 6 mapping images, 1 script, no sounds, no GIFs). Every image is referenced.

---

## 1. Identity

| Field | Value |
|---|---|
| title | `Main Street` (wms:1) |
| author | `ess-vid of SkinWerkz` |
| copyright | `©2000 ess-vid` |
| scriptFile | `mst.js;res://wmploc.dll/RT_TEXT/#132;` (every view) |
| target | WMP 7 (2000): `EFFECTS`, `VIDEOSETTINGS`, the WMP 7 `playlist` element, `getMode`/`setMode` on sticky BUTTONELEMENTs |

**Timeline** (archive dates): the art and buttons 30 May – 1 June 2000, `mst.js` 3 June, the "Sponsored by ByteAudio" button (`babut*.bmp`) 16 July, new button sheets for the deck (`nmmainbut{up,down,off}.bmp`, the ones with the WMP and MAIN ST buttons) 27 July, the `.wms` 5 August 2000. The sponsor button and the deskmod "WMP" button were late additions.

**Three views**, each its own window in WMP (`theme.currentViewID` switches between them, closing one and opening the other). All `backgroundcolor="none"`, frameless, not resizable.

| view | size | purpose | onLoad / player events |
|---|---|---|---|
| `normal` (wms:2) | 516×496 (336×405 showing at load) | screen over a control deck, with drawers | `onLoad="Init();"`, `PlayState_onchange="VidVis();"` |
| `mini` (wms:105) | 214×49 (138×49 deck at x 27 at load) | a small deck | `onLoad="VidSwitch();"`, `PlayState_onchange="VidSwitch();"` |
| `slim` (wms:137) | 292×36 (292×18 at load) | a one-row strip | `onLoad="VidSwitch();"`, `PlayState_onchange="VidSwitch();"`, `OpenState_onchange="VidOpen();"` |

Subviews of `normal` (all plain rectangles; z absolute):

| id | pos | size | z | visible at load | image |
|---|---|---|---|---|---|
| `vid` | 0,0 | 336×301 | 2 | yes | nmvidbg.bmp — title bar, a row of 22-px buttons, the black 320×240 screen |
| `nmmain` | 0,283 | 336×122 | 0 | yes | nmmainbg.bmp — the control deck; its top 18 px (its own title bar) lie under `vid` |
| `pl` | 0,404 | 336×92 | 1 | no | nmplbg.bmp — black well for the playlist |
| `eqwin` | 335,283 | 176×122 | 3 | no | nmeqbg.bmp — ten grooves and a reset button |
| `splash` | 35,277 | 266×135 | 5 | no | nmsplash.bmp — the "MAIN ST" street sign about box |

Inside `vid` (z relative): `bigvis` EFFECTS 8,55 320×240 z 4; `video` 8,55 z 3 (windowless); the button group; `bri`/`con`/`hue`/`sat` (5/29/53/77, 50; 20×105; z 8); `visswitch` (133,22; 166×28; z 4).

## 2. Look

Gunmetal grey: flat #323232 panels with a 1-px light (#626262) / dark (#0E0E0E) bevel, black recessed wells, square dark brushed-metal buttons with white pictograms. Every title bar is an **orange-striped bar** (alternating #FFAA25 / #734A00 lines, like a pinstripe) with a square close button at its left and small window buttons at its right. The logo is a **green "MAIN ST" street sign** (a small one on the deck; the big one is the splash). Labels ("Title:", "Progress:", "Volume:", "Balance:") are painted in the art.

- No colour keys are actually used: every background is an opaque rectangle (the importer found no key pixels), and the button sheets' magenta lies outside their mapped regions. The groups' keys are misspelled anyway (§8).
- Text (no `fontFace` anywhere, so WMP's Tahoma): Trackbox bold 10 pt white; the two times 7 pt white, right-justified; the slim track name 7 pt bold white; the visualization preset name 10 pt white.
- Playlist: black, white text, the playing item #E89A00, disabled items #808080.
- Disabled buttons have dimmed art (`*butoff.bmp`); pressed art (`*butdown.bmp`) is a slightly darker button, and the sticky buttons swap pictograms when down: shuffle → bars, loop → ↩, EQ ▶ → ◀, PL ▼ → ▲, mute 🔊 → 🔈, mini volume ◀ → ▶, mini visualization ▶ → ◀. No hover art anywhere except the ByteAudio button.

## 3. States & modes

### 3.1 Views (`theme.currentViewID`)

- normal → slim / mini: `vid`'s buttons 000001 / 000002 (and the buried deck buttons 00000C / 00000D).
- mini → slim (00000B), → normal (00000C).
- slim → normal (00000B), → mini (00000C).
- Every switch closes the view and loads the other, so all subview state resets: drawers, panels and the splash come back hidden.
- Video auto-switch: `VidSwitch()` (js:30-39) jumps mini / slim back to `normal` when the item has a picture (`ImageSourceWidth > 0`) and is playing or paused. Never for music.

### 3.2 Subview toggles

Every drawer button is a sticky BUTTONELEMENT with `onclick="X.visible=down;"` (sticky `down` flips before `onclick`, engine B.10) and `down="false; jscript:X.visible='true'"`. That `down` value isn't a Boolean (it doesn't start with `jscript:`), so WMP rejects it (engine B.2.8) and the buttons start up, their subviews hidden (same reading as Toshiba Satellite's identical attribute).

| button | view | shows |
|---|---|---|
| 000011 PL | normal | `pl` |
| 000012 EQ | normal | `eqwin` |
| 000005–000008 | normal (`vid`) | `bri`, `con`, `hue`, `sat` |
| 00000A | normal (`vid`) | `visswitch` |
| 00000D | mini | `vol` |
| 00000E | mini | `vis` |
| 00000F | slim | `tb` |

The splash is opened by 000010 (`splash.visible='true'`, a string coerced to true; it never toggles closed) and closed only by its own close button (`splash.visible='false'`).

### 3.3 mst.js

```
var vidIsRunning="false"                      // a string: truthy
Init()        → VidVis()
VisVis()      bigvis.visible = (playstate == psPlaying || playstate == psPaused); video.visible = false
VidVis()      if (ImageSourceWidth > 0 && (playing || paused)) { vid.visible = video.visible = true; bigvis.visible = false; vm.down = true }
              else { video.visible = false; VisVis() }
VidSwitch()   if (ImageSourceWidth > 0 && (playing || paused)) { theme.CurrentViewId = "normal"; VidVis() }
slide()       closes bri/con/hue/sat/visswitch and un-downs their buttons            — never called
vidmodebut()  (video visible_onchange) nmsm/nmmm disabled while a video plays, else enabled
VidOpen()     (slim OpenState_onchange) at MediaOpen: vidIsRunning = (ImageSourceWidth > 0)
VidSwitchII() VidOpen(); if (vidIsRunning) VidSwitch()                                — never called
```

For music: the visualization shows **only while playing or paused**; stopped, buffering, transitioning, scanning (FF / REW: playState 4 / 5) all blank the screen to nmvidbg's black. `vidmodebut()` never runs (video.visible never changes), so Slim / Mini stay enabled.

## 4. Intro/outro & animations

None. No timers (`timerInterval`), no `moveTo` / `alphaBlendTo`, no GIFs. The "splash" is an about box opened by a button, not an intro. Drawers appear and disappear instantly.

## 5. Sounds

None.

## 6. Controls map (absolute coordinates in each view)

Predefined elements carry WMP's defaults: tooltips Play / Pause / Stop / Previous / Next / Fast Forward / Fast Reverse, `enabled="wmpenabled:player.controls.<method>"`.

### 6.1 normal — `nmmain` deck (group at 0,283; nmmainbut{up,down,off}.bmp, map nmmainbutmap.bmp)

| colour | element | pos (abs) | size | tooltip | action |
|---|---|---|---|---|---|
| 000000 | PLAYELEMENT | 4,379 | 22×22 | Play | play |
| 000001 | PAUSEELEMENT | 27,379 | 22 | Pause | pause |
| 000002 | STOPELEMENT | 50,379 | 22 | Stop | stop |
| 000003 | PREVELEMENT | 84,379 | 22 | Previous | previous |
| 000004 | REWELEMENT | 107,379 | 22 | Fast Reverse | fastReverse |
| 000005 | FFWDELEMENT | 130,379 | 22 | Fast Forward | fastForward |
| 000006 | NEXTELEMENT | 153,379 | 22 | Next | next |
| 000007 | Load (⏏) | 187,379 | 22 | Load | `theme.openDialog('FILE_OPEN','FILES_ALL')` → `player.URL` |
| 000008 | shuffle, sticky | 222,379 | 22 | Activate / Deactivate Shuffle Mode | `setMode('shuffle', down)`; `down="jscript:getMode('shuffle')"` |
| 000009 | loop, sticky | 249,379 | 22 | Activate / Deactivate Loop Mode | `setMode('loop', down)` |
| 00000A | mute, sticky | 134,354 | 22 | Mute / Sound | `mute = down`; `down="wmpprop:player.settings.mute"` |
| 00000B | close | 4,287 | 14 | Close | `view.close()` — **buried under vid** |
| 00000C | slim | 263,287 | 14 | Switch to Slim Mode | — buried |
| 00000D | mini | 280,287 | 14 | Switch to Mini Mode | — buried |
| 00000E | full | 301,287 | 14 | Switch to Full Mode | `view.returnToMediaCenter()` — buried |
| 00000F | minimize | 318,287 | 14 | Minimize | — buried |
| 000010 | MAIN ST sign | 291..323, 331..349 (rounded) | 32×18 | Show Splash Screen | `splash.visible='true'` |
| 000011 | PL ▼, sticky | 283,379 | 49×22 | Show / Hide Playlist | `pl.visible = down` |
| 000012 | EQ ▶, sticky | 283,354 | 49×22 | Show / Hide Equalizer | `eqwin.visible = down` |
| 000013 | "WMP" (`vm`) | 283,304 | 49×22 | Get More Windows Media Player Skins | `launchURL('http://www.deskmod.com/')` |

Texts (deck): `Trackbox` 37,306 199×18 `currentmedia.name`, tooltip the same; `TrackboxPos` 236,305 30×9 `currentPositionString`; `TrackboxTime` 236,314 30×9 `currentmedia.durationString`.

Sliders (deck; no track images, just thumbs on the painted grooves):

| slider | pos | size | thumb / down | border | range | binding |
|---|---|---|---|---|---|---|
| Seek | 63,330 | 207×20 | nmslidea1 / nmslidea2 (8×20) | 4 | 0..duration | `onDragEnd` → currentPosition |
| Volume | 53,355 | 77×20 | nmslidea1 / nmslidea2 | 4 | 0..100 | `value_onchange` → volume (`slide="false"`, no foreground anyway) |
| Balance | 220,355 | 50×20 | nmslidea1 (no down image) | 4 | −100..100 | `value_onchange` → balance |

### 6.2 normal — `vid` (group at 0,0; nmvidbut{up,down,off}.bmp, map nmvidbutmap.bmp)

| colour | id | pos | size | tooltip | action |
|---|---|---|---|---|---|
| 000000 | | 4,4 | 14 | Close | `view.close()` |
| 000001 | `nmsm` | 263,4 | 14 | Switch to Slim Mode | currentViewID = slim |
| 000002 | `nmmm` | 280,4 | 14 | Switch to Mini Mode | currentViewID = mini |
| 000003 | | 301,4 | 14 | Switch to Full Mode | `returnToMediaCenter()` |
| 000004 | | 318,4 | 14 | Minimize | `minimize()` |
| 000005 | `brib` sticky | 4,24 | 22 | Show / Hide Video Brightness Adjust | `bri.visible = down` |
| 000006 | `conb` sticky | 28,24 | 22 | … Contrast … | `con` |
| 000007 | `hueb` sticky | 52,24 | 22 | … Hue … | `hue` |
| 000008 | `satb` sticky | 76,24 | 22 | … Saturation … | `sat` |
| 000009 | (⊗) | 100,24 | 22 | Reset Video Settings To Default | `vidadj.reset()` |
| 00000A | `visswitchb` sticky | 310,24 | 22 | Show / Hide Visualization Selector | `visswitch.visible = down` |

- `bigvis` EFFECTS 8,55 320×240, `currentEffectType` / `currentPreset` from `mediacenter` (the app-wide visualization).
- Video panels: vidadjbg.bmp at (5|29|53|77, 50); slider at +5,+5, 10×95, vertical, border 3, nmslideb1 / nmslideb2 (10×6), −127..127, bound to `vidadj.brightness|contrast|hue|saturation`.
- `visswitch` 133,22 (nmvisbg.bmp 166×28): vsbut group at 266,25 (30×22: ◀ 000000 "Previous Visualization" `bigvis.previous()`, ▶ FFFFFF "Next Visualization" `bigvis.next()`); TEXT 140,26 119×20 `wmpprop:bigvis.currentPresetTitle`.

### 6.3 normal — drawers and splash

- `eqwin` 335,283: ten SLIDERs at (336 + 15i, 288), 10×112, vertical, border 3, nmslideb1 / nmslideb2, −14..14, `gainLevel1..10` ("Equalizer Adjustment"); reset BUTTON 485,287 (resetbutup / resetbutdown, 22×22) "Reset equalizer to default settings" → `eq.reset()`. `<EQUALIZERSETTINGS id="eq" enable="true"/>`.
- `pl` 0,404: PLAYLIST 5,407 326×84, `columnsVisible="false" columns="author=Artist;name=Name;Duration=Time" dropDownVisible="true"`.
- `splash` 35,277 (group nmsplashbut{up,down}.bmp, map nmsplashbutmap.bmp; only the close button has pressed art):

| colour | region (abs) | tooltip | action |
|---|---|---|---|
| FF0000 | 39,281 14×14 | Close this splash screen | `splash.visible='false'` |
| FFFF00 | the sign, 43..293 × 304..404 minus the two lines of small text | Main Street | **onDblClick** `launchURL('http://lowendmac.net/pb2/g3series2.shtml')` |
| 00FF00 | "BY ESS-VID", 56,372 80×17 | Email ess-vid | `launchURL('mailto:ess-vid@cleffie.net')` |
| 0000FF | "WWW.CLEFFIE.NET", 148,372 133×17 | Visit CleffieNET | `launchURL('http://www.cleffie.net/')` |
| BUTTON | 95,299 145×20, babut.bmp / hover babuta.bmp | Visit ByteAudio | `launchURL('http://www.byteaudio.com/')` |

### 6.4 mini (deck subview at 27,0; mmmainbut{up,down,off}.bmp, map mmmainbutmap.bmp)

| colour | pos (abs) | size | tooltip | action |
|---|---|---|---|---|
| 000008 | 30,3 | 6×6 | Close | `view.close()` |
| 000009 | 148,3 | 6×6 | Switch to Full Mode | `returnToMediaCenter()` |
| 00000A | 156,3 | 6×6 | Minimize | |
| 00000D sticky | 33,15 | 8×28 | Show / Hide Volume Adjust | `vol.visible = down` |
| 000000 / 01 / 02 | 51 / 65 / 79, 15 | 14 | Play / Pause / Stop | |
| 000003 / 04 / 05 | 51 / 65 / 79, 29 | 14 | Previous / Next / Load | |
| 000006 / 07 sticky | 103, 15 / 29 | 14 | shuffle / loop | |
| 00000B / 0C | 127, 15 / 29 | 14 | Switch to Slim / Normal Mode | |
| 00000E sticky | 151,15 | 8×28 | Show / Hide Visualization | `vis.visible = down` |

- `vol` 0,0 (mmvolbg 27×49, "VOL"): vertical SLIDER 7,14 13×28, border 3, mmslide1 / mmslide2 (13×6), 0..100 → volume.
- `vis` 165,0 (mmvisbg 49×49): EFFECTS `litvis` 170,5 39×39, `onClick="litvis.next()"`, no visibility logic.

### 6.5 slim (smmainbut{up,down,off}.bmp, map smmainbutmap.bmp; all 14×14 at y 2)

00000A Close 2 · Play 23 · Pause 37 · Stop 51 · Previous 68 · Fast Reverse 82 · Fast Forward 96 · Next 110 · Load 127 · shuffle 144 · loop 158 · [Seek SLIDER 176,3 30×12, smslide.bmp 2×12, border 1] · 00000F Show / Hide Track Display 210 · 00000B Switch to Normal Mode 231 · 00000C Switch to Mini Mode 245 · 00000D Switch to Full Mode 262 · 00000E Minimize 276.

`tb` 0,18 (smtrackbg 292×18): TEXT `Trackbox` 5,21 286×12, `currentmedia.name`, 7 pt bold white, tooltip the name.

## 7. Media features

- **Playlist**: the normal view's `pl` drawer only (none in mini / slim). No header (`columnsVisible="false"`), columns Artist / Name / Time, the WMP 7 playlist drop-down on top.
- **Equalizer**: ten bands, ±14, reset to flat. No presets, no balance in the drawer (balance is on the deck). `enable="true"` is not a WMP attribute (it's `bypass`), so it does nothing.
- **Visualizations**: the app-wide `mediacenter` effect in both `bigvis` (320×240) and `litvis` (39×39). Previous / next in the normal view's selector; click the mini one for next.
- **Video**: a windowless VIDEO under `bigvis`, shown only for items with a picture, plus VIDEOSETTINGS brightness / contrast / hue / saturation panels and a reset.
- **Metadata**: the title (`currentMedia.name`), position and duration in the normal view; the title alone in slim's track strip; nothing in mini.

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **The street sign is a link.** In the splash, **double-click** the big "MAIN ST" sign (`onDblClick` only; a single click does nothing) to open a Low End Mac page on Apple's PowerBook G3 Series (`lowendmac.net/pb2/g3series2.shtml`): the only clue to where the skin's name comes from.
2. **The splash is an about box behind the little MAIN ST sign** on the deck (between WMP and EQ): "Sponsored by ByteAudio" (a hover-lit button to byteaudio.com), "BY ESS-VID" (mails ess-vid@cleffie.net) and "WWW.CLEFFIE.NET" (CleffieNET). It sits above everything (z 5), covering the title and the left of the WMP / MAIN ST / EQ / PL buttons, and the sign button only opens it.
3. **"WMP" isn't Microsoft's**: "Get More Windows Media Player Skins" goes to deskmod.com, a 2000 skins site.
4. **A buried title bar**: the deck (`nmmain`) carries its own close / slim / mini / full mode / minimize buttons (art and all) along its top, but `vid` (z 2) covers those 18 px, so they can never be clicked. The deck was evidently designed to stand alone.
5. **Drawers that try to open themselves**: every toggle's `down="false; jscript:X.visible='true'"` (pl, eqwin, vol, vis, tb, bri, con, hue, sat, visswitch) looks like an attempt to bind `down` to the subview, but the value isn't a Boolean, so WMP rejected it: everything starts closed.
6. **The screen goes dark when not playing**: `VisVis()` shows the visualization only while playing or paused, so stop, buffering and FF / REW scanning all blank it.
7. **`vm.down = true`** in `VidVis()` (for videos) presses the WMP button, but `vm` isn't sticky, so WMP ignores it (engine B.10).
8. **Dead script**: `slide()` (closes every video panel and the selector) and `VidSwitchII()` are never called; `vidIsRunning` starts as the *string* `"false"` (truthy) and is only read by `VidSwitchII()`.
9. **Video pulls you back**: in mini or slim, a video starting to play (or loaded while playing) switches to the normal view (`VidSwitch()`); in normal, Slim / Mini are disabled while a video shows (`vidmodebut()`).
10. **Video panels**: four sticky buttons drop a slider each over the screen (brightness, contrast, hue, saturation, −127..127), with a reset beside them; they do nothing for music.
11. **Mini visualization**: click the 39×39 screen for the next visualization; it draws even while stopped.
12. **Misspelled attributes**, all ignored: `tranparencyColor` (deck, vid, mini, slim, vsbut groups), `transparancyColor` (splash group); `zIndex="8"backgroundImage=…` with no space (bri / con / hue / sat, wms:84-93: needs a lenient parser).
13. **Balance has no pressed thumb** (no `thumbDownImage`), unlike seek and volume.
14. **No hotkeys**: the skin has no `onKeyPress` handlers (WMP's own Ctrl shortcuts still applied).

## 9. Runtime requirements

Three views sharing one window (resized from its top-left), BUTTONGROUPs with disabled sheets, sticky elements, `wmpenabled:` availability (incl. fastForward / fastReverse), WMP `<slider>` thumbs with border sizes, `wmpprop:` texts, the playlist, ten EQ bands and balance, the app-wide visualization with previous / next and click-for-next, `launchURL` (incl. `mailto:`), BUTTONELEMENT `onDblClick`.

## 10. Web port notes

- One `SkinWindow` at the stage origin for all three views, sized to what's showing (normal 336×405 at load; mini 165/214×49; slim 292×18/36), so the stage centres the deck rather than the 516×496 view box.
- `fastForward` / `fastReverse` have no player API (no rate control): emulate the 5× scan with seeks.
- `onDblClick` on a BUTTONELEMENT has no kit equivalent: detect two clicks within 500 ms.
- The file dialog has no equivalent: Load shows the library (the playlist drawer).
- Dead links (deskmod, CleffieNET, ByteAudio, lowendmac.net) go through the Internet Archive (2000); the mailto stays a mailto.

## Port notes

Hand-ported to `components/skins/main-street/` (2026-12-02): `index.tsx` (the window, the view switch, the album window), `main-view.tsx` (normal), `mini-view.tsx`, `slim-view.tsx`, `transport.ts` (the transport shared by the views, incl. scanning), `album-view.tsx`.

Album window: `album-view.tsx`, framed in the splash's art (nmsplash.bmp sliced: the orange-striped title bar with the splash's own square close button, pressed art through nmsplashbutmap.bmp, and the 3-px bevel round a black screen) with the visualization selector's strip under the title bar (nmvisbg.bmp stretched, the vsbut ◀ ▶ flipping between the info page and the cover, the page name where the preset name goes); 300×347 (min 220×267), resizable from an invisible bottom-right grip; left of the player, top-aligned (the drawers open right and below; under it on phones); opened by clicking the title in the normal view (Trackbox) or slim's track strip (tooltip Show / Hide Album Info; the original tooltip was the title). The mini view has no text, so it has no toggle. The open state is the shared `useAlbumWindow()` setting (open by default).

**Ported**
- All three views and their switches (each switch reloads the view, so drawers, panels and the splash reset, as in WMP); the window keeps its top-left and resizes with the view and its drawers.
- Every button with its pressed and disabled art and the swapped pictograms of sticky buttons; predefined-element availability (play disabled while playing, pause / stop / FF / REW only with something playing, previous / next with a playlist).
- Seek, volume, balance (app-wide), the EQ drawer (ten bands, reset), the playlist drawer (the music library, `PlaylistControl` with the browse bar, no header / footer, Artist / Title / Length), the mini volume drawer, slim's seek slot and track strip.
- The visualization in the screen (only while playing or paused, per `VidVis()` / `VisVis()`), the visualization selector (◀ ▶ and the preset name), the mini visualization (click for next).
- The video panels (bri / con / hue / sat sliders and reset) are kept and remembered (`usePref`), though there's no video to apply them to.
- mst.js's video logic is ported as written with `ImageSourceWidth` 0, so it never switches views or disables Slim / Mini.

**Easter eggs / hidden behaviours implemented** (how to trigger)
1. Double-click the big MAIN ST sign in the splash: Low End Mac's PowerBook G3 page (Internet Archive, 2000).
2. The small MAIN ST sign on the deck opens the splash; its close button closes it; ByteAudio (hover-lit), "BY ESS-VID" (mailto) and "WWW.CLEFFIE.NET" are live.
3. "WMP" opens deskmod.com (Internet Archive, 2000).
4. The deck's buried title-bar buttons exist under the screen and can't be clicked (and are out of the Tab order).
5. All toggles start up, their subviews hidden (the rejected `down` expressions).
6. The screen blanks while stopped, buffering, fast-forwarding or rewinding.
7. Clicking the mini visualization goes to the next one.

**Deviations**
- **Fast forward / rewind** are emulated: a 100 ms timer seeks +0.4 s / −0.6 s on top of normal playback (5× / −5×). It ends on play, pause, stop, previous / next, a new track, the end of the track (which then advances) or, rewinding, the start (which then plays on). While scanning, playState reads 4 / 5, so the screen blanks as in WMP. It lives in the skin's root so it survives a view switch.
- **Load** shows the library: in the normal view it opens the playlist drawer; in mini / slim it switches to the normal view with the playlist out.
- **Shuffle / loop** follow the player's mode live (the original's `jscript:` down may only have been read at load; the library's own Shuffle button can change the mode here).
- **The equalizer drawer** hangs off the window's right edge on desktop instead of widening the window: the stage keeps the album window clear of the main window's box as if centred on it, and a window growing rightward from its top-left would make it move the album window onto the drawer. On phones (no room to the right) it drops under the deck, right-aligned under its button, and phones show one pane at a time: the album window, the playlist or the equalizer (opening a drawer closes the album window; opening the album window hides the drawer until it closes).
- **The splash's sign double-click** is two clicks within 500 ms (the kit's button groups have no double-click).
- Close stops the music and returns to the home screen; Switch to Full Mode returns to the home screen; Minimize does nothing (house rules).
- The view isn't remembered: the skin always opens in the normal view, like WMP.
- Not ported: the video itself (music plays as audio) and the file-open dialog.

**Verified in the browser** (1440×860 and 375×812): play, the visualization appearing and blanking during fast forward, the scan running to the next track, the EQ and playlist drawers, the splash and all its links (window.open captured), the visualization selector and preset change, the video panels, normal → mini → slim → Load → normal with the playlist out, the slim track strip, the album window's placement and toggle, the phone one-pane-at-a-time rule and the equalizer under the deck. Not verified: the mailto link (it navigates the page's mail handler), a real double-click by hand (verified with synthetic clicks).
