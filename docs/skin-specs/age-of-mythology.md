# Age of Mythology — "Age of Mythology for MPXP" WMP skin (TheSkinsFactory, 2002)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/age-of-mythology/source/` (`aom.wms`, 290 lines; `aom.js`, 785 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising.

Assets: 122 images (24 animated GIFs), 3 hit maps, 2 slider maps, 1 cursor (`resize.cur`), **no sounds** (`public/skins/age-of-mythology/`, manifest `components/skins/age-of-mythology/assets.gen.ts`). Archive dates: `aom.js` 2002-01-30 (template), art 2002-06-22 … 07-01, `aom.wms` 2002-08-06. The game shipped in October/November 2002, so this is a pre-launch promo skin for Windows XP's WMP 8 ("MPXP").

`docs/skin-history.md` only mentions it in passing (§14: "TSF's 2002 Age of Mythology skin ('For all Age of Empires and Age of Mythology fans', 1.52 MB)"). No features, easter eggs or video are documented online.

Early TSF template (2002, before the 2003 controller-view template of Half-Life 2 / T3): **no controller view**, views open each other directly with `theme.openView`, an **Anubis head** main window whose glass "screen" has a two-layer **shutter**, eyes that **glow red while playing**, a visualization behind the glass, and a five-section "content" window promoting the game.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme id>` / `title` | `aom_xp` / `Age of Mythology for MPXP` (wms:4) |
| author | `TheSkinsFactory.com` |
| copyright | `© 2002, Microsoft Corporation. All Rights Reserved.` |
| Header comments | `<!-- http://www.theksinsfactory.com -->` (sic, "ksins"), `info@theskinsfactory.com` (wms:1-2, js:1-4) |

**Main window: 282 × 397** (`mainView`, `mainback.png` 282×397, magenta-keyed). No `preview.png`.

### Views

| id | Declared | Effective | Purpose | Opened by | Closed by |
|---|---|---|---|---|---|
| `mainView` (wms:6-78) | 282×397 | 282×397 | Anubis head player | always | Close (`view.close()`) |
| `eqView` (wms:82-112) | 241×184, not resizable | 241×184 | 10-band EQ | "Equalizer Settings" (`toggleEQ`, js:238-245) | its ×, toggle |
| `plView` (wms:117-144) | 375×296, **min 420×296**, resizable | saved `PlaylistWidth/Height`, else 420×296 | playlist | "Playlist" (`togglePL`, js:387-394), hotkey **P** | its ×, toggle |
| `videoView` (wms:148-206) | 375×362, min 375×362 | snaps to video + (55,116) | video + settings drawer | `<video onvideostart>` (wms:10) and `checkPlayerState` for video media | × (stops video) |
| `contentView` (wms:210-287) | 375×296, **min 375×415**, not resizable | **375×415** | "Enter the Age of Mythology" content window | the **AoM logo in the glass** (`toggleContent`, js:550-557) | its ×, toggle |

Each window's `onLoad` saves its `xxxViewer` pref "true" (`eqViewer`, `plViewer` via `loadPlPrefs`, `contentViewer`); its × saves "false"; the toggles read the pref. `loadMainPrefs()` (js:212-224) reopens pl / content / eq on every main load.

---

## 2. Look

- **Main window**: a gold Anubis (jackal) head in a red-and-black striped nemes headdress, sitting on a round gold frame with a red-glass "screen". The frame's lower half is a **ring of gold segments with red jewels**; the two arms of the ring carry the transport icons (left: ▶ ■ ⏮ ⏭ from the top down; right: ✲ vis, ☰ playlist, III EQ, open file), and the bottom centre has three small red window buttons (⧉ return to full mode, – minimize, × close) under a **scarab**.
- **Eyes** (`eyeGlow`, 72,52, 138×94): a 5-frame overlay of the head; `anubishead_eyes_glow.gif` fades the eyes up to **glowing red**, `anubishead_eyes_fade.gif` back to dark gold. Both play once and hold.
- **Jewel** (107,145, 69×44): the red gem at Anubis' collar is the shutter button; animated hover/down glows.
- **Glass**: red tinted glass with a faint temple scene. On it: the "AGE of MYTHOLOGY" gold logo (70,217) and two small gold arrows ◀ ▶ (49,233 / 220,233) for the visualization. Below them the scrolling title (pale yellow `#ffffa0`, Tahoma 7) and the time (Arial Narrow 10 bold). The bottom of the glass holds two gold arc sliders with knobs: **volume** (60,282, "♪+") and **seek** (174,282).
- **Shutter**: a cream marble disc engraved "AGE of MYTHOLOGY" that splits down the middle and slides apart (`open_shutter.gif`) / together (`close_shutter.gif`); 198×173 at 43,167.
- **Vis frame** (`vis_back.png`, 40,171, 203×142): a copy of the lower headdress and ring with a magenta (transparent) centre; the visualization plays through the hole. Starts fully transparent (`alphaBlend=0`).
- **Secondary windows**: a dark-red quilted panel with a gold-and-red double border (8 slices `f_*`), gold round × (`f_close_*`), quarter-round resize grip (`f_resizer.png`) with the custom **`resize.cur`** cursor. Playlist interior `#430101` box, rows on `#852e30` in `#ffe988`.
- **EQ** (`eq_back.png` 241×184): the same red panel with ten gold slider slots, a "reset" pill, ◀ preset ▶ below.
- **Content window**: parchment pages with Egyptian/Greek art; menu page `c_main_back.jpg` (an Anubite with two khopesh swords and the AoM logo) with five gold serif entries.

---

## 3. States & modes

### 3.1 Script globals

| Var | Init | Meaning |
|---|---|---|
| `visMark` | 2 (js:121) | vis toggle counter: 1 = show, 2 = hide (then reset to 0), 0 = off; `visButton` does `toggleVis(visMark++)` |
| `shutterOn` | false (js:154) | shutter closed |
| `contentGo` | 0 | content section, set by the menu buttons' `contentSwitch(contentGo=N)` |
| `aomID`, `conceptID`, `unitID`, `screenshotID` | 1 | page index per content section; **never reset** |
| `vidDrawer` | false | video drawer (not ported) |

### 3.2 Main layers (mainView)

| z | Element | Pos / size | Notes |
|---|---|---|---|
| 10 | `mainBack` | 0,0 · `mainback.png` | window shape |
| 15 | `eyeGlow` | 72,52 · 138×94 | `transparencyColor="#ffffff"` (no pure white in the art) |
| 15 | `visMask` | 40,171 · `vis_back.png` 203×142, `alphaBlend=0` | contains `visEffects` (z −15, full size, windowless, `clippingColor="#ffffff"`) |
| 16 | `metaSub` | 40,195 · 200×200 | `metadata` text (+40,+74 · 125×20), `time` (+86,+90 · 60) |
| 20 | `aomLogo` | 70,217 · `aom_logo.png` 147×57 | button `aomLogoLink` (hover `aom_logo_hov.png`) → `toggleContent()` "Enter the Age of Mythology"; its zero-distance `moveTo` is the shutter timer (`onEndMove=showVisStuff()`) |
| 20 | `visNavButtons` | 49,233 · 188×24 | `visPrev` (0,0) / `visNext` (171,0), 17×24 |
| 20 | `volSub` / `seekSub` | 60,282 · 51×41 / 174,282 · 53×41 | custom sliders |
| 20/22 | `mainButton` | 2,271 · 278×176 | transport buttongroup + pause group |
| 26 | `shutterSub` | 43,167 · 198×173 | `open_shutter.gif` at load |
| 26 | `shutterTrigger` | 43,167 · 198×173, **passThrough** | `open_shutter_full.gif` (the closed disc) at load; declared after `shutterSub`, so on top |
| 30 | `shutterButton` | 107,145 · 69×44 | the jewel |

### 3.3 Visualization toggle — `toggleVis()` (js:123-152)

| `visMark` | Action |
|---|---|
| 1 | If Stop isn't available: `visButton` disabled, `visMask.alphaBlendTo(0,500)`, stop. Else `visMask.alphaBlendTo(255,500)`; and if the shutter is open: nav visible, `visPrev`/`visNext` enabled, `visEffects.visible=true` |
| 2 | `visMask.alphaBlendTo(0,500)`, `visPrev`/`visNext` disabled, `visMark=0` |
| other | nothing |

Then, whatever the case: `if (playState==1) visEffects.visible=false`.

So the ✲ button cycles 0 → 1 (fade in) → 2 (fade out, back to 0).

### 3.4 Player state — `checkPlayerState()` (js:22-89), on every `PlayState` change and at start-up

- **2 paused**: (video → open video view, force vis off) · `visButton.enabled=false` (**the vis can't be toggled while paused**).
- **3 playing**: (video → video view, vis off) · `toggleVis()` (re-applies the current `visMark`: a vis that was on comes back) · `eyeGlow.backgroundImage = "anubishead_eyes_glow.gif"` (**the eyes light up**) · `visButton.enabled = !shutterOn` (and not video).
- Then, if Stop isn't available (stopped / nothing loaded): `visButton` disabled, `visMask.alphaBlendTo(0,500)`, `eyeGlow.backgroundImage = "anubishead_eyes_fade.gif"` (**the eyes go dark**). `visMark` is kept.
- Finally `updateMetadata()`.

### 3.5 Shutter — `toggleShutter()` (js:156-184)

| From | Actions |
|---|---|
| open (`shutterOn=false`) | `shutterSub.bg = close_shutter.gif`; `visMask.alphaBlendTo(0,400)`; `visPrev`, `visNext`, `visButton` disabled; jewel tip "Open Shutter"; volume / seek / logo `tabStop=false`; `shutterOn=true` |
| closed | `shutterSub.bg = open_shutter.gif`; `visEffects.visible=false`; **jewel disabled**; `aomLogo.moveTo(70,217,600)` (a 600 ms timer → `showVisStuff`); tip "Close Shutter"; tabStops back; `shutterOn=false` |
| both | `shutterTrigger.backgroundImage = ""` |

`showVisStuff()` (js:186-203, the logo's `onEndMove`): `toggleVis()`; jewel enabled; **`shutterSub.backgroundImage = ""`**; `visButton` enabled if playing; (video → vis off).

`close_shutter.gif` ends on the closed disc and holds it; `open_shutter.gif` ends on a transparent frame (and is removed 600 ms in by `showVisStuff`).

### 3.6 Content window — §4.3. No other modes (no mini mode, no colour themes).

---

## 4. Intro / animations

GIF timings: the importer stores the 0/1 cs frames as 100 ms (browser rule); WMP showed each frame for its delay rounded up to the 1/64 s tick, at least 3 ticks (≈ 46.9 ms, `docs/wmp-engine-semantics.md`).

| GIF | Frames × authored delay | WMP | Browser |
|---|---|---|---|
| `open_shutter.gif` | 14 × 1 cs, once | ≈ 656 ms | 1.4 s |
| `close_shutter.gif` | 13 × 1 cs, once | ≈ 609 ms | 1.3 s |
| `anubishead_eyes_glow.gif` / `_fade.gif` | 5 × 5 cs, once | ≈ 313 ms | 250 ms |
| main-window hover/down glows (`anubishead_*_hover/down.gif`, jewel) | 3 × 5 cs, once | ≈ 188 ms | 150 ms |
| content menu hovers (`c_*_hov.gif`) | 3 × 0 cs, once (white → gold) | ≈ 141 ms | 300 ms |
| content disabled (`c_back_dis.gif`, `c_more_dis.gif`) | 3 × 1 cs, once (label fades out) | ≈ 141 ms | 300 ms |

### 4.1 Start-up (every main load) — `mainStartUp()` (js:6-15)

1. t = 0: the closed disc (`shutterTrigger`, `open_shutter_full.gif`) covers the glass; under it `shutterSub` already plays `open_shutter.gif`. The eyes play `anubishead_eyes_fade.gif` (glow → dark). `loadMainPrefs()` reopens windows; `checkPlayerState()` (eyes glow right away if something is playing).
2. t = 1.0 s: the logo's zero-distance `moveTo(70,217,1000)` ends → `showVisStuff()`: vis state applied, jewel enabled, `shutterSub` cleared.
3. t = 1.2 s: `shutterTrigger.moveTo(43,167,1200)` ends → `initShutter()` (js:17-19): `shutterTrigger.bg = "open_shutter.gif"`: **the disc splits and slides open** (≈ 0.66 s) and the glass is revealed.

No sound (the skin ships none).

### 4.2 Shutter close / open — §3.5. Close ≈ 0.6 s; open ≈ 0.6 s, then the jewel re-enables.

### 4.3 Content window (`contentView`, 375×415)

Layers: frame (z4/5); `c_main_back.jpg` copy (16,16, z10, passThrough); `c_all_back.jpg` (27,28, z10, blank parchment); **`mainContentBack`** (16,16, z30, passThrough, the menu art); `mainContentButtons` (z30) with the five menu buttons at x 30, y 93 / 113 / 133 / 153 / 173; × (z60).

- **Menu → section** (`contentSwitch`, js:592-625): `mainContentBack.alphaBlendTo(0,500)` (the menu fades away over the section), menu buttons hidden at once, the section's layers shown.
- **Section → menu** (`returnToContent`, js:561-588): `mainContentBack.alphaBlendTo(255,500)`; `mainContentButtons.moveTo(0,0,500)` (zero distance: a 500 ms timer whose `onEndMove` makes the buttons visible again); every section layer hidden at once.

| # | Menu entry (tooltip) | Layers | Pages | Nav |
|---|---|---|---|---|
| 1 | Enter the Age of Mythology | `c_all_back` + `aomContentSub` (27,28, z12, passThrough) | `c_aom_1..3.jpg` (321×361: intro text with a Valkyrie on a rearing horse, key features, …) | Back / Menu / More |
| 2 | Conceptual Artwork | `c_all_back` + `aomConceptPics` (36,66) + `c_concept_text.jpg` title (40,37) | `c_art_1..10.jpg` (304×299) | Back / Menu / More |
| 3 | Game Units | `c_all_back` + `aomUnitsSub` (**7**,28) | `c_units_1..5.jpg` (348×361; e.g. Anubite & Giant) | Back / Menu / More |
| 4 | Game Screenshots | `c_all_back` + `aomScreenshotsPics` (36,85) + `c_ss_text.jpg` (40,37) | `c_ss_1..8.jpg` (304×246) | Back / Menu / More |
| 5 | Web Destinations | `c_all_back` + `c_web_text.jpg` (40,37) + `aomLinksLinks` (86,148, `c_links_*` + `c_links_map.gif`) | 1 | Menu only |

Nav buttons (z14, at 45 / 155 / 268, y 369; `c_back_*`, `c_menu_*`, `c_more_*` with animated hovers and disabled images). Back/More call e.g. `aomSwitch(aomID--)`: the post-decrement runs before the body, so the switch reads the new page. Each switch does `alphaBlendTo(0,0)`, sets the new image and `alphaBlendTo(255,500)`: **each page fades in over 0.5 s** on the blank parchment.

Enable rules (js:629-785): page 1 → Back off, More on; page 2 → Back on; the last page → More off; the page before last → More on. Since pages only move by ±1, this is equivalent to "Back off on page 1, More off on the last page".

### 4.4 Video drawer (not ported) — `toggleVidDrawer` (js:526-537): `moveTo(0, h−121 | h−70, 500)`, `hideDrawerContents` on end; saved as `vidDrawer`.

---

## 5. Sounds

None. The skin ships no WAV files and never calls `theme.playSound`.

---

## 6. Controls map

### mainView

| Control | Pos / size | Images / map | Action |
|---|---|---|---|
| `shutterButton` (jewel) | 107,145 · 69×44 | `anubishead_jewel.png`, hover `_hover.gif`, down `_down.gif` | `toggleShutter()`; "Close Shutter" / "Open Shutter" |
| `aomLogoLink` | 70,217 · 147×57 | `aom_logo.png`, hover `aom_logo_hov.png` (down = normal) | `toggleContent()` "Enter the Age of Mythology" |
| `visPrev` / `visNext` | 49,233 / 220,233 · 17×24 | `vis_prev_*`, `vis_next_*` | previous / next visual effect |
| `visEffects` | 40,171 · 203×142 (in `visMask`) | – | WMPEFFECTS default `onclick="next()"` (§8) |
| `metadata` | 80,269 · 125×20 | Tahoma 7, `#ffffa0`, centred, scrolling 50 ms / 2 px | §7 |
| `time` | 126,285 · 60 | Arial Narrow 10 bold `#ffffa0`, left | `currentPositionString` |
| `volume` | 60,282 · 51×41 | `vol.png` 918×41 = **18 frames**, hover `vol_hov.png`, map `vol_map.gif` | volume; tooltip `Volume - [N%]`; keys §7 |
| `progressMain` | 174,282 · 53×41 | `seek.png` 689×41 = **13 frames**, hover `seek_hov.png`, map `seek_map.gif` | max = duration, value follows `currentPosition`; seeks on mouse-up; tooltip `Seek - [mm:ss]`; keys §7 |
| pause group | 2,271 · 45×62, z22 | `anubishead_buttons_pause*` + map; `visible=wmpenabled:pause` | #66ff00 pause (over play) |
| main group | 2,271 · 278×126, z20 | `anubishead_buttons*.png/gif`, `_dis.png`, map | see below |

Main group elements (left arm top → bottom, right arm top → bottom, bottom centre):

| Colour | Element | Tooltip | Action |
|---|---|---|---|
| #66ff00 | `playelement` | Play | play |
| #66ff33 | `stopelement` | Stop | stop |
| #66ff66 | `prevelement` | Previous | previous |
| #66ff99 | `nextelement` | Next | next |
| #66cc00 | `visButton` | Visual Effects | `toggleVis(visMark++)` |
| #66cc66 | | Playlist | `togglePL()` |
| #66cc99 | | Equalizer Settings | `toggleEQ()` |
| #66cccc | | Open File | `player.URL = theme.openDialog('FILE_OPEN', …)` |
| #66ffcc | | Return To Full Mode | `view.returnToMediaCenter()` |
| #66ffff | | Minimize | `view.minimize()` |
| #66ccff | | Close | `view.close()` |

### eqView (241×184)

| Control | Pos | Action |
|---|---|---|
| × `f_close_*` | 208,7 | save `eqViewer=false`, close |
| reset pill `eq_reset_*` | 102,28 | `eq.reset()` "Reset EQ Settings" |
| `eq1..eq10` | x 38,55,72,89,105,122,139,156,173,190 · y 49 · 9×76 | thumb `eq_slider_knob.png` (9×9, no track image: the slots are painted in `eq_back.png`), borderSize 5, −14..14, vertical. Each has **two `toolTip` attributes**, "Equaliser Adjustment" (British spelling) and the band (31hz … 16khz) |
| ◀ / ▶ `eq_prev_*` / `eq_next_*` | 69,133 / 156,133 | previous / next preset |
| `eqPresetText` | 75,138 · 86 | preset title, Arial 8 bold `#ffffa0`, centred |
| `f_content_patch.png` | 210,121, z3 | decoration patch |

### plView (W×H, default 420×296)

8-slice frame: `f_top_left` (0,0), `f_left_s` (0,138, tiled down), `f_bot_left` (0,H−140), `f_bot_s` (162,H−33, tiled across), `f_bot_right` (W−155,H−140), `f_right_s` (W−41,131), `f_top_right` (W−152,0), `f_top_s` (204,0). × at W−33,7. Resize grip `f_resizer.png` at W−30,H−29, **`cursor="resize.cur"`**, "Resize - [use mouse or arrow keys]", `viewResizer` ±20 px. `plcenterBox` 23,32 · (W−47)×(H−59), `#430101`, holding `plFrame`: bg `#852e30`, fg `#ffe988`, playing `#ffffff` on `#461919`, disabled `#556382`, columns Name / Artist / Album / Time, drop-down visible, column sorting, item editing.

### contentView — §4.3. × at W−33,7 (z60).

---

## 7. Media features

- **Metadata** (`updateMetadata`, js:93-117): only while media is open (`openState==13`): `"<status> - <author> - <name>"` (each part only if non-empty), scrolling only when wider than the box.
- **Time**: `currentPositionString`.
- **Volume keys** (`volUpDown`, js:261-280, on the focused slider): 37 **Left** / 38 Up → +5 (to 100), 39 Right / 40 Down → −5 (to 0). Left raises the volume, the opposite of the seek slider.
- **Seek keys** (`seekUpDown`, js:282-301): 37 Left / 40 Down → −10 s (to 0), 39 Right / 38 Up → +10 s, but **past 900 s it jumps to exactly 1000 s** (16:40).
- **No mute button**, no shuffle/repeat buttons (the playlist control has none either).
- **Playlist**: native playlist + drop-down; saved size.
- **EQ**: 10 bands, presets, reset. No balance / SRS.
- **Vis**: `visEffects` bound to `mediacenter.effectType/effectPreset` at load, saved back on close (`mainShutDown`).
- **Video**: separate resizable window, auto-opened; zoom (`videoZoom`, 75/100/150/200 %, dead: its F hotkey is commented out), settings drawer with contrast / brightness / hue / saturation sliders and invisible `shim.gif` reset buttons on their labels. Closing it stops video.

---

## 8. Easter eggs & hidden behaviours (exhaustive)

1. **Glowing eyes** (wms:14, js:51, 85): Anubis' eyes light up red (`anubishead_eyes_glow.gif`) whenever playback starts, and fade to gold when playback stops. At start-up the eyes do a short glow → dark fade. `checkPlayerState` re-assigns the glow on every entry into "playing" (resume, next track); whether WMP restarts a GIF assigned the same `backgroundImage` again (a dark → red flash) is unverified. Trigger: press play / stop.
2. **Shutter jewel** (wms:17, js:156-184): the red gem on Anubis' collar closes the glass with a marble disc engraved with the AoM logo ("Close Shutter") and opens it again ("Open Shutter"). Closed: the vis fades out, the vis arrows and the ✲ button disable, and the disc covers the logo, the vis arrows and both sliders (it is not passThrough), so they can't be clicked. The jewel is disabled for 600 ms while the disc opens.
3. **Start-up shutter**: the disc stays closed for 1.2 s, then splits open (§4.1). During those 1.2 s the closed disc is the passThrough `shutterTrigger`, so **the controls "under" it already work**: clicking where the AoM logo is opens the content window through the closed disc.
4. **Start-up race** (js:14, 17-19, 183, 192): closing with the jewel in the first second plays the close animation, but at 1.0 s `showVisStuff` blanks `shutterSub` (the disc vanishes) and at 1.2 s `initShutter` plays the opening animation on `shutterTrigger`: the shutter opens by itself while the skin still thinks it is closed (tooltip "Open Shutter", vis button off; if music is playing `showVisStuff` even re-enables ✲). The next jewel click replays the opening over the open glass and puts everything right. Closing between 1.0 s and 1.2 s instead ends closed, with an opening animation played over the closing one.
5. **Click the glass to change the visualization**: `visEffects` (40,171 · 203×142) is a windowless WMPEFFECTS with no `onclick`, so its built-in `onclick="next()"` applies, and effects block clicks even when faded. Clicking the glass around the logo cycles to the next effect, **even when the visualization is hidden** (alpha 0), silently changing what the ✲ button will show. Dead while `visEffects.visible=false` (after a stop, and between opening the shutter and `showVisStuff`).
6. **Vis toggle counter** (`toggleVis(visMark++)`, wms:74, js:121-152): ✲ fades the vis in (0.5 s) and out. Disabled while paused, stopped or shuttered. A vis left on survives stop / pause: pressing play brings it back by itself. The vis arrows also work during the first second after load (they start enabled, js:186-188).
7. **Hidden P hotkey** (`viewHotKeys`, js:320-358; `event.keycode` from `onKeyPress`): 122/90 **z/Z** previous, 120/88 **x/X** play, 99/67 **c/C** pause, 118/86 **v/V** stop, 98/66 **b/B** next, 108/76 **l/L** open file, **112/80 p/P toggles the playlist window**, 102/70 f/F does nothing (its `videoZoom()` call is commented out). Every view has the handler.
8. **Inverted volume keys** (§7): on the focused volume arc, Left/Up raise the volume and Right/Down lower it.
9. **Seek forward stops at 16:40**: past 900 s, Right/Up jumps to exactly 1000 s (js:294-298).
10. **Live tooltips**: volume `Volume - [N%]` (js:249-253), seek `Seek - [mm:ss]` updated with the position (wms:8, js:255-259), jewel "Close Shutter" / "Open Shutter".
11. **Content window** (the AoM logo in the glass, "Enter the Age of Mythology"): 3 game-intro pages, 10 concept-art pages, 5 unit pages, 8 screenshots, 3 web links (Age of Mythology web site `ensemblestudios.com/aom/index.html`, Ensemble Studios `ensemblestudios.com`, Microsoft Game Studios `microsoft.com/games/home/default.asp`). Hidden details:
    - each section **remembers its page** after "Menu" (the IDs and images are never reset), and re-entering shows the last page with its nav state;
    - the menu fades back in over 0.5 s and its entries only reappear when the zero-distance `moveTo` ends (a 0.5 s dead time, js:563, wms:231);
    - the unit pages are drawn at left 7, over the frame's left border (they are 348 px wide).
12. **Custom cursor**: the playlist (and video) resize grip uses `resize.cur`.
13. **Window memory**: the playlist, EQ and content windows reopen with the skin; the playlist remembers its size.
14. **Dead code / leftovers**: `shutterStartup()` (js:205-207) is never called; `saveMainPrefs()` is empty (its `visMark` save is commented out); `visMark = visMark` no-ops throughout; `vidDrawer = false` declared twice; `scrolingDelay` / `scrollingAmmount` typos on the time and EQ texts (ignored attributes); duplicate `toolTip` on the EQ sliders; the `<video visible="false">` in mainView only exists to open the video window. No unreferenced images: every file in the archive is used.

---

## 9. Runtime requirements

- No controller: `theme.openView/closeView` from button handlers; prefs `plViewer`, `eqViewer`, `contentViewer`, `PlaylistWidth/Height`, `vidDrawer`.
- Zero-distance `moveTo` as one-shot timers (`aomLogo` 1000 / 600 ms, `shutterTrigger` 1200 ms, `mainContentButtons` 500 ms); `onEndMove` must fire after `ms` even without movement.
- `subview.backgroundImage` set to one-shot GIFs (restart on assignment) and to `""` (remove).
- `alphaBlendTo` on subviews, including a windowless EFFECTS child that fades with its parent.
- `buttongroup` with built-in play/stop/prev/next/pause elements, `disabledImage`, and a script-enabled custom element (`visButton.enabled`).
- `customSlider` with `hoverImage`; `slider` with only a thumb image.
- `player.launchURL`, `theme.openDialog`, `mediacenter.effectType/effectPreset/videoZoom`, `eq.*`, `vidset.*`.
- Fonts: Tahoma 7, Arial Narrow 10 bold, Arial 8 bold.

---

## 10. Web-port notes

1. Port `checkPlayerState` / `toggleVis` / `toggleShutter` / `showVisStuff` literally; the zero-distance moves become timers.
2. Shutter stacking: `shutterTrigger` above `shutterSub`; `close_shutter.gif` holds its closed frame, `open_shutter.gif` ends transparent. Give the closed disc a hit region (it blocks the controls under it) except while it is the passThrough trigger.
3. GIF timing: use WMP's tick rounding for the 1 cs shutter frames so the 600 ms `showVisStuff` cut lands at the end of the opening, as in WMP.
4. The vis plays through `vis_back.png`'s transparent centre, under the frame art, and fades with it. A transparent click layer over the 203×142 rect does `next()`.
5. Open File / L → the library (playlist window). Video window and drawer: leave out (audio only).
6. Dead links → `https://web.archive.org/web/2002/<url>`.
7. No sounds, so the intro needs no `powered` gate.

---

## Port notes

Ported 2026-12-01 to `components/skins/age-of-mythology/` (`index.tsx`, `main-view.tsx`, `side-views.tsx`, `content-view.tsx`, `extras.tsx`). Preview composed to `public/previews/age-of-mythology.png` (glass open, eyes lit). `skins.config.mjs` gives `open_shutter_full.gif` a hit shape (the closed disc's click-blocking region).

Album window: the playlist's 8-slice red-and-gold frame, gold × and resize grip (`side-views.tsx` `AlbumView`), 375×300 (min 356×278) left of the main window (where the content window, closed by default, also opens), open by default (the shared `useAlbumWindow` setting, which the stage's album button also flips; first in the phone order) and toggled by clicking the metadata text (metaSub); the cover click flips between info and art.

**Ported**
- Main window (282×397) with every control and state: transport buttongroup with hover/down GIF glows and the disabled sheet, pause group over play while playing, the script-enabled ✲ "Visual Effects" element, jewel, logo, vis arrows, the two arc sliders with their hover strips (halo-2's `StripSlider`), metadata and time.
- `mainStartUp`, `checkPlayerState`, `toggleVis`, `toggleShutter`, `showVisStuff`, `initShutter` statement for statement, with the zero-distance `moveTo`s as one-shot timers (1000 / 600 / 1200 ms). The shutter GIFs, eyes and hover glows run at WMP's tick-rounded frame timing (`wmpTimed`).
- Playlist (library) window on the 8-slice frame, resizable with the original `resize.cur` cursor and arrow keys, size saved as `PlaylistWidth/Height`; EQ window (10 bands, presets, reset); content window with the menu fade, the 0.5 s menu-button delay, the four page switchers (their exact Back/More rules), per-page 0.5 s fade-ins and the three web links (to `web.archive.org/web/2002/…`).
- Open windows persist (`plViewer`, `eqViewer`, `contentViewer`); the playlist starts open because it is the library.
- Hotkeys Z X C V B, L (library) and P (playlist).

**Easter eggs implemented (how to trigger)**
1. Glowing eyes: press play (red glow), stop (fade).
2. Shutter: click the red jewel under Anubis' chin; the closed disc blocks the logo, arrows and sliders.
3. Start-up: the closed disc covers the glass for 1.2 s and then splits open; during that time the logo already opens the content window through it.
4. Start-up race: reload and click the jewel within the first second: the disc closes, vanishes at 1 s, and opens again by itself at 1.2 s while the tooltip still says "Open Shutter".
5. Click the glass (around the logo) to cycle the visualization, even when it is hidden.
6. ✲ toggles the vis (disabled while paused, stopped or shuttered); a vis left on comes back on play.
7. P toggles the playlist window.
8. Focused volume arc: Left/Up louder, Right/Down quieter (inverted). Focused seek arc: Right/Up past 15:00 jumps to 16:40.
9. Content window (AoM logo): sections remember their page after "Menu"; Game Units art spills over the frame.

**Deviations**
- Video window, its drawer and zoom left out; Open File / L open the library.
- `tabStop` changes while the shutter is closed aren't reproduced.
- The eyes' GIF restarts only when the image changes (WMP's behaviour for a same-value assignment is unknown).
- The vis is drawn under `vis_back.png` and seen through its transparent centre (WMP's `zIndex="-15"` child of a non-keyed subview is ambiguous). Playlist drop-down / columns are the kit's (no column sorting or editing). Window placement is mine.
- Text without `fontSmoothing` control; "Arial Narrow" falls back to the system's narrow/Arial font.

**Kit gaps worked around locally** (`extras.tsx`): `wmpTimed` (WMP GIF frame timing), `useMoveTimer` (zero-distance `moveTo` as a timer), `CursorGrip` (resize grip with a custom `.cur`). Reused: `StripSlider` (halo-2), `useAlphaBlend`, `loadViewSize`, `useSaveViewSize` (world-of-warcraft/tsf-template).

**Verified in the browser**: start-up shutter opening, close/open with the jewel (blocker region, tooltip, 600 ms re-enable), content window menu → Game Units → More. **Not verified**: anything that needs playback (eyes, ✲ toggle, pause group, vis click-through) was checked by code review only; compact layout; hotkeys.

### Kit migration

`extras.tsx` is gone (2026-12-01): `wmpTimed` is the kit's (`components/wmp/gif-timing`, 100 ms frames taken as 1 cs), `useMoveTimer` is `useOneShotTimer` (`wmp/timers`), `CursorGrip` is `ResizeGrip` with `cursorUrl` (`wmp/window`), the sliders are the kit `CustomSlider` (previously via halo-2's `StripSlider` alias), and `useAlphaBlend`, `loadViewSize`, `useSaveViewSize`, `ResizeGrip` come from `wmp/tsf` instead of world-of-warcraft's folder. Nothing kept local.
