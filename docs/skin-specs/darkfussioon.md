# DaRkFuSsIoOn — WMP skin (DaRkFuSsIoOn team, 2006)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/darkfussioon/source/` (`fussioon.wms`, 175 lines; `dark.js`, 1302 lines; `preview.js`, 15 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 493 images (2 animated GIFs), 5 slider maps, 13 sounds (`public/skins/darkfussioon/`, manifest `components/skins/darkfussioon/assets.gen.ts`). Two frame sequences make up most of the 20 MB archive: `Dark/fussioon_1..263.png` (550×400, the pod's intro and controls drawer) and `EqualizadorBack/Eqfussioon_1..86.png` (350×250, the equalizer's intro). The importer ships both as WebP (q90, ~6.4 MB + 1.1 MB); manifest keys keep the `.png` names. Every image is keyed on **pure red** (`transparencyColor="#ff0000"`), so `skins.config.mjs` sets `key: "ff0000"`.

A fan skin from a small Spanish-speaking design group (file dates 15–29 July 2006). It is not a TheSkinsFactory template, but its main-window script is visibly modelled on **Alienware Invader**'s `toggleShutter()` (same structure: a frame counter, an intro flag, a shutter flag, an "is media playing" skip and a `"false" == loadPreference(...)` skip), translated into Spanish: *ConteoCuadros* = frame count, *EstadoInicial* = initial state, *ControlesEstado* = controls state, *luz* = light, *puerta* = door, *Siguiente/Anterior* = next/previous, *Copia de* = "Copy of".

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `DaRkFuSsIoOn` (wms:8) |
| author | `DaRkFuSsIoOn` |
| copyright | `© Copyright 2006. Juan Garcia. All Rights Reserved.` |
| Header comments | "DaRkFuSsIoOn / *(a Hotmail address)* / DaRkFuSsIoOn" (wms:1-5, js:1-5) |
| Team (from `PreView.png`) | "PROJECT NAME: DaRkFuSsIoOn"; "CODE NAME: DrAkMa", "CODE NAME: DaRkLiNg", "CODE NAME: KkoNne" |

KkoNne is the same wincustomize.com author credited for **Biomechanical** (`docs/skin-specs/biomechanical.md`), whose script shares this skin's `onPlayStateChange()` / `none()` lines.

**Main window: 550 × 400** (`mainView`, `main_back.png` 550×400). `PreView.png` (578×434) is not a picture of the player but a credits collage: a big render of the pod over green "Matrix rain" digits, three avatar portraits (a pale masked face, a crying porcelain doll, a horned demon mask) with their code names, and a translucent green panel showing **the first lines of `dark.js` itself** (the header and `EQSelectMenu()`).

### Views

| id | Declared | Purpose | Opened by | Closed by |
|---|---|---|---|---|
| `previewView` (wms:9) | bg `PreView.png` | chooser thumbnail; `mostrarSkinPre()` (preview.js:5-12) zeroes its size and switches to `mainView` | WMP | – |
| `mainView` (wms:11-88) | 550×400, `timerInterval=500`, `onTimer=TimerMainControles()` | the pod: intro, controls drawer, transport, clock, visualization porthole | always | Close button |
| `Equalizerview` (wms:92-135) | 350×250, not resizable, `onTimer=EqualizerviewTimer()` | EQ with its own 86-frame intro, WOW/TruBass, video options | EQ button (`toggleDarkfussioonEqualizador`, js:307-313) | its × / the toggle |
| `Playlistview` (wms:140-156) | 337×215, min 337×215, resizable, `onTimer=PlaylistTimer()` | playlist in an 8-piece chrome frame | Playlist button (`togglePlaylist`, js:412-418) | its × / the toggle |
| `Video` (wms:161-175) | 337×215, min 337×215, resizable | video, same frame art with `VD_*` pieces | **auto** for video (`OpenVideo`, js:172-177) | its × (`CloseVideo` stops playback, js:179-184) |

The toggles use preferences `Equalizerview` / `Playlistview`: each view's `onLoad` saves `"true"` (js:323, 423), the × buttons save `"false"` (wms:115, 145; the EQ's spells it `EqualizerView`, which matters only if WMP's preference names are case-sensitive), and the toggle closes the view if the pref is `"true"`, else opens it. Nothing reopens views at start-up, so if WMP was closed with a window open, the pref stays `"true"` and the next click on its button "closes" the already-closed window (one dead click). Width/height prefs (`EqualizerWidth/Height`, `PlaylistWidth`/`playlistWidth`/`playlistHeight` — mixed case again) are saved and restored.

Each view runs its own copy of `dark.js` (`scriptFile="Dark.js;res://wmploc.dll/RT_Text/#132;"`), so the EQ's intro counters start from zero, and its intro replays, every time it opens.

---

## 2. Look

- **Main window** (`main_back.png`): a chrome **bio-mechanical pod** lying on its side, lit with lime-green (#62B107 / #9EF64B) capsules: a horned shell with feather-like fins at the right, a round green "Ꮭ" logo eye, a speaker cone on the left, and an open hatch in the middle exposing a black control panel.
- **Controls panel** (`Botones_Principales_1.png`, 393×225 at 104,90): two chrome arcs (seek above, volume below) wrapping a black LCD with green icons — ⏏-style open, ■ stop, ⟲ repeat, 🔈 mute on top; × close, ⧉ full mode, − minimize on the left; ▷ visualization, ✲ DaRkFuSsIoOn info, ||| equalizer, ☰ playlist at the bottom; a column of five green transport glyphs (⏩ ⏭ ▶/⏸ ⏮ ⏪) curving down the right rim; and the big green ring (the "controls" button) over the logo eye.
- **Arcs**: `Seek.png` / `Volumen.png` are **vertical** film strips (190×1302 = 21 frames of 190×62): green LED dots fill the arc as the value grows.
- **Clock**: green LCD digits (`Numeros.png`, 10 glyphs 11×17), a colon (`Tiempo_sig.png`) and a minus (`Tiempo_restante.png`).
- **Closed pod** (`fussioon_183`): the hatch shut over a ribbed silver drum, fins folded; only the green ring remains as a button.
- **Viss porthole** (`Viss_Back.png` 219×192): a window onto turning **brass/steel gears**, the visualization washed over it at 78 % opacity, under a blue glass `logo_Visualiz.png` lens with the logo; three small green arrow buttons (◀ × ▶) above the logo.
- **Equalizer** (`Equalizador_Frente_1.png`): a chrome canister on its side with a black face: ten **green LED bar** band sliders (`Level_N.png`, horizontal strips of 16 frames 15×85), two LED level bars (WOW, TruBass; vertical strips of 22 frames 110×14), ◀▶ preset buttons, a green "speaker" (SRS WOW), a three-bar reset button, a cog (video options) and a × at the top right. Text #9EF64B Arial bold.
- **Video options** (`Video_Opciones_Back.png` 170×151, black ribbed glass with a white rim, at alpha 230; `Video_Opciones_top.png` with four green LED sliders): Brightness, Contrast, Saturation, Hue.
- **Playlist**: rounded chrome tube corners (136-px pieces), black interior #1D1E1D with grey #5F605F text, playing row white on black, status text #45DC44; three green square buttons (shuffle, crossfade, ×) in the top-right corner and a chrome grip with a green light (`plb2.png` on hover).

---

## 3. States & modes

### 3.1 Main window (`TimerMainControles`, js:33-140)

Globals: `ConteoCuadros = 0`, `EstadoInicial = 0`, `ControlesEstado = false`. The function is the view timer handler, the "Close Controls" button handler and the "Open Controls" button handler.

| State | `mainBack` | Visible | Timer |
|---|---|---|---|
| load (first 500 ms) | `""` (nothing: the window is empty) | – | 500 |
| intro | `Dark/fussioon_N` N = 1..263 | – | 50 |
| open (controls out) | `main_back.png` | `BotonesPrincipales1` (panel), clock (`TiempoSig`, `diagonal`, `tiempo1..4`), `LuzArriba` | 0 |
| putting away | frames 262 → 183 | – | 50 |
| closed | frame 183 | `BotonesPrincipales2` ("Open Controls" ring) | 0 |
| getting out | frames 184 → 263, then `main_back.png` | – | 50 |

Intro branch (`!EstadoInicial`), every tick:
1. `if (ConteoCuadros == 0 && "false" == loadPreference("playsound")) ConteoCuadros = 263;` — dead, see §8.
2. `else if (ConteoCuadros == 263 || player.playState == 3 || player.openState == 12)`: show `main_back.png`, timer 0, `EstadoInicial = true`, show the panel, clock, minus sign and lights, hide the ring, `ConteoCuadros = 263`. **This is checked on every tick**, so the intro ends at once if media is playing (3) or opening (12, MediaOpening) when the skin loads, or as soon as playback starts during it.
3. Otherwise `ConteoCuadros++`, show that frame, timer 50, play the frame's cue (§5).

Drawer branch (`EstadoInicial`): hide the panel, clock, minus, lights **and the Viss porthole**; then
- `!ControlesEstado` (open → closed): `ConteoCuadros--`, show it, timer 50; at **183** stop, `ControlesEstado = true`, show `BotonesPrincipales2`.
- `ControlesEstado` (closed → open): `ConteoCuadros++`, show it, timer 50; at **263** show `main_back.png`, stop, `ControlesEstado = false`, show the panel, clock, minus, lights.

The ring on the closed pod runs `TimerMainControles(); BotonesPrincipales2.visible = false;` (wms:86).

### 3.2 Clock mode (`seekStatus`, js:219-267)
`seekStatus = true` shows elapsed time, `false` remaining (`duration − position`) with the minus sign. Clicking any digit or the minus runs `mostrarEstado()`: flips the mode, shows/hides the minus, sets the digits' tooltips to the *other* mode ("Remaining Time" / "Current Time") and redraws. See §8.5 for why the clock starts in an inconsistent state.

### 3.3 Viss porthole (`Viss`, wms:24-31)
A panel over the controls (z115), opened by the ▷ button (`VissVisualOpen`, js:454-457), closed by its own × (`VissVisualClose`, js:459-462) and whenever the controls are put away.

### 3.4 Equalizer (`EqualizerviewTimer`, js:269-305)
`conteoCuadrosEqualizador = 0`, `equalizadorEstado = 0`. Each tick while `!equalizadorEstado`: at 86, background `Equalizador_Frente_1.png`, `EqualizerControls.visible = true` and `alphaBlendTo(255, 500)`, `equalizadorEstado = true`; else `++`, show `EqualizadorBack/Eqfussioon_N`, timer 50. Cues are checked after the branch. Once done, the timer keeps firing every 50 ms with nothing to do.

### 3.5 SRS WOW (`efectoEq` / `setEq` / `setEqOff`, js:341-367)
On EQ load: WOW on → `setEq()` (WOW/TruBass sliders `alphaBlendTo(255, 1000)`), off → `setEqOff('0')` (alpha 100 at once). Toggling fades them to 255 or 100 over 1 s, sets `EnhAudioButton.down`, and switches their cursor between hand and system. The sliders are `enabled="wmpprop:Equalizer.enhancedAudio"`.

### 3.6 Video options (`ShowVidopt`, js:375-405)
A two-layer fade chain driven by `onEndAlphaBlend`:
- open: `EqualizerVideoOpcionesBack` visible, `alphaBlendTo(230, 500)`; when it ends at 230, `EqualizerVideoOpciones` visible, `alphaBlendTo(255, 500)`.
- close: `EqualizerVideoOpciones.alphaBlendTo(0, 500)`; when it ends at 0 it hides and the back fades to 0; when that ends it hides.
Clicking again mid-fade can leave the panel open with the flag saying closed (the back's fade-in still completes and fades the top in).

---

## 4. Intro / animations

WMP accepted `timerInterval = 50` but its view timer ran on the 15.625 ms system tick, so "50" fired every **62.5 ms** (the same measurement made by ear on Alienware Invader).

| Sequence | Frames | Duration (62.5 ms) | Notes |
|---|---|---|---|
| Main intro | 500 ms delay + 1 → 263 | ~16.9 s | 1–60: a tiny pod flies in and turns face-on; ~40–100: shells part and spin; ~100–160: front, side and top views as the hull transforms (fins grow); 183: the closed pod; 184–263: the hatch slides open and the lit controls appear |
| Put controls away | 262 → 183 | ~5 s | the intro's last 80 frames, played backwards |
| Get controls out | 184 → 263 | ~5 s | the same frames forwards |
| EQ intro | 1000 ms delay + 1 → 86 | ~6.4 s, then a 500 ms fade | a speck grows into a closed chrome canister, opens, and its face fills with green LED bars; then `EqualizerControls` (the live sliders) fades in over the baked bars |
| `Luz_Arriba.gif` | 12 × 20 ms | loop | the two capsule lights pulsing, while playing |
| `VolButtonLuz.gif` | 4 × 50 ms | loop | a 9×9 blinking LED beside "VOLUME", while playing |

The EQ view's timer attribute is spelled `TimeInterval="500"` (wms:92), which WMP doesn't know, so the timer starts at the **default 1000 ms**: the EQ window opens **empty and invisible for one second** before its intro begins. (The playlist's `TimeInterval="1000"` is equally ignored, but that is the default anyway.)

---

## 5. Sounds

No skin-sound switch (the `"playsound"` preference has no UI, §8.9). `playsound(f)` = `theme.playSound(f)` (js:25-27).

| File | Length | Format (original) | When |
|---|---|---|---|
| `Intro.wav` | 4.67 s | 96 kHz ADPCM | intro frame 1 |
| `Inner.wav` | 2.60 s | 11 kHz ADPCM | intro frame 62 |
| `luz_3.wav` ("light") | 2.00 s | 96 kHz stereo | intro 101 and 189; drawer closing at 195; opening at 189 |
| `06.wav` | 1.04 s | 11 kHz | intro 118, 135, 150 |
| `05.wav` | 1.02 s | 11 kHz | intro 161 |
| `Puerta_1.wav` ("door") | 4.06 s | 96 kHz stereo | intro 206; drawer closing at 262 (on the click); opening at 206 |
| `intro_1_Eq.wav`, `intro_2_Eq.wav`, `intro_3_Eq.wav` | 1.09 s each | 11 kHz | EQ frames 1, 8, 15 |
| `Open_2.wav`, `Open_3.wav`, `Open_1.wav` | 0.50 / 2.26 / 0.70 s | 96 kHz | EQ frames 46, 56, 82 |
| `Click.wav` | 0.30 s | 22 kHz | every panel button except the controls ring and the clock digits; the Viss buttons; every EQ button (Video Options on both open and close); playlist shuffle and crossfade (not its ×). Not the reset captions |
| `Click_1.wav` | – | **missing** | `PlaylistTimer()` 1 s after the playlist opens (js:407-410): silent |
| `Sound_Timer.wav` | – | **missing** | dead `EqualizerTimer()` (js:369-373) |

Intro cue times at 62.5 ms/frame: 0, 3.8, 6.3, 7.3, 8.4, 9.3, 10.0, 11.8, 12.8 s; the pod is open at ~16.4 s.

---

## 6. Controls map

### mainView
| Control | Pos (in parent) / size | Images | Action |
|---|---|---|---|
| `LuzArriba` (z5) | 326,90 · 77×225, passThrough | `Luz_Arriba.png` + `Luz_Arriba.gif` button (visible while playing) | lights; the GIF "button" has no handler |
| `mainBack` | 0,0 · 550×400 | set by script | §3.1 |
| `BotonesPrincipales2` (z10) | 332,154 · 98×98 | bg `Button_Controls_1_4.png` (an **orange disc**, hidden exactly under the ring); `ControlesButton2` `Button_Controls_1_1/2/3` | "Open Controls" |
| `BotonesPrincipales1` (z20) | 104,90 · 393×225 | `Botones_Principales_1.png` | the panel; children below are relative to it |
| `Viss` (z115) | 105,107 · 219×192 | §6 Viss | |

Panel children (all three-state `Name_1/2/3.png`, red-keyed, `clippingImage` = their up image):

| Control | Pos | Action |
|---|---|---|
| `ControlesButton` | 228,64 · 98×98 | "Close Controls" → `TimerMainControles()` |
| `playButton` / `pauseButton` | 365,101 | play / pause; each visible only while available; Click |
| `NextTrackButton` | 361,71 | next (enabled = wmpenabled:next); Click |
| `PreviousTrackButton` | 362,128 | previous (always enabled); Click |
| `FastForwardButton` | 345,44 | `onFast()` (js:201-209): **+5 s**, only when `openState == 13`; clamps to the duration; Click |
| `FastReverseButton` | 347,154 | `onReverse()` (js:211-217): −5 s, to 0 below 5 s; Click |
| `StopButton` | 82,57 | stop (enabled = wmpenabled:stop); Click |
| `OpenButton` | 47,58 | `player.URL = theme.openDialog(...)`; Click |
| `RepeatButton` | 115,45 | sticky, `setMode('loop', down)`; "Repeat On" / "Repeat Off"; Click |
| `MuteButton` | 154,42 | sticky mute; "Mute On" / "Mute Off"; Click |
| `CloseMainButton` | 16,80 | `view.close()`; Click |
| `MaximizeMainButton` | 16,106 | "Return to Full Mode"; `enabled="jscript:wmpenabled:player.controls.stop"` is a JScript *label* statement, i.e. not a binding: always enabled; Click |
| `MinimizeMainButton` | 17,138 | `view.minimize()`; Click |
| `DaRkFButton` | 50,143 | "DaRkFuSsIoOn Team" → `launchURL('http://kkonne.wincustomize.com')`; Click |
| `Visualizaciones` | 83,145 | "Show Visualization Effect" → Viss; Click |
| `EqualizerButton` | 123,157 | toggle EQ; Click |
| `PlaylistButton` | 164,159 | toggle playlist; Click |
| `seek` | 0,17 · 190×62 | `Seek.png` (vertical, 21 frames), `Seek_Map.png`; max = duration; mouse-up seeks; `value_onchange = DigitosSeek(value)` |
| `Volume` | 0,147 · 190×62 | `Volumen.png` (vertical, 21 frames), `Volumen_Map.png`; 0..100 |
| `volumeText80` | 138,130 · 46 | "VOLUME", Arial 7 bold #62B107, hover #00ff00, tooltip "Reset Volume" → **volume = 100** |
| `volumeText` | 186,130 · 18 | the volume number, passThrough |
| `VolButtonLuz` | 127,130 | blinking LED, while playing |
| `Text0` | 47,116 · 161×12 | while playing: `currentMedia.name`, scrolling (scrollingDelay 3 → WMP's 85 ms default, 6 px) |
| `Text1` | 47,116 · 161×12 | otherwise: `player.status`, centred |
| clock (z50) | 100,95: `diagonal` "−" 0 (7 wide), `tiempo1` 5, `tiempo2` 18, `TiempoSig` ":" 30, `tiempo3` 37, `tiempo4` 50 | each digit an 11×17 clipped subview holding a 110×17 `Numeros.png` button, `left = −digit × 11` (`DigitosSeek`, js:221-240); click → `mostrarEstado()` |

### Viss (children of the porthole)
| Control | Pos | Action |
|---|---|---|
| `DFussioon` (z10) | 0,0 · 219×192, passThrough | `logo_Visualiz.png` glass lens over everything |
| `Visualization0` | 0,0 · 219×192, windowless, **alphaBlend 200** | effects bound to `mediacenter.effectType/effectPreset` |
| `Visualization0Text` | 6,82, no width | Arial 7 bold yellow; the effect title; `onmouseover` ShowText / `onmouseout` hideText (§8.6) |
| `VissPre` / `VissNxt` | 75,40 / 123,40 · 20×20 | previous / next effect + `cambioViss()` + Click |
| `VissClose` | 99,35 | close the porthole; Click |

### Equalizerview (`EqualizerControls`, z50, fades in after the intro)
| Control | Pos | Action |
|---|---|---|
| `Slider0..9` | x 130, 147, 164, 180, 196, 212, 229, 245, 261, 277; y 119 · 15×85 | `Level_1..10.png` (16 frames), `Equalizer_Levels_Map.png`, −14..14, "31 HZ" … "16 KHZ"; enabled = !bypass |
| `Slider10` WOW / `Slider11` TruBass | 135,70 / 135,93 · 110×14 | `Wow_Level.png` / `TruBass_Level.png` (22 frames), `Levels_Map.png`, 0..100, enabled = SRS WOW, alpha 255/100 |
| `Wowtext` / `TrubText` | 155,83 / 165,106 | "Wow Effects Level" / "TruBass Level" (6 pt), hover white → **reset to 50** |
| `Wow2Text` / `Trub2Text` | 130,83 / 130,106 · 20 | the values |
| `EnhAudioButton` | 69,96 | sticky SRS WOW (`efectoEq`); Click |
| `ResetEqualizerButton` | 69,132 | `Equalizer.reset()`; Click |
| `PreviousPresetButton` / `NextPresetButton` | 56,71 / 92,71 | presets; Click |
| `EqualizerPresetText` | 147,48 · 125 | preset title, centred |
| `ViopButton` | 72,163 | "Show Video Options" (§3.6); Click |
| `CloseEq` | 301,57 | save `EqualizerView=false`, close; Click (after `view.close()`) |
| Video options (z70 / z100, at 125,66) | sliders 30,19 / 30,50 / 30,83 / 30,115 · 110×14 (`Slider15..18_Secuencia.png`, 22 frames, `Mapa_Video_opciones.png`, −100..100) | Brightness / Contrast / Saturation / Hue; click a caption → **reset to 0**; values in 5 pt at 131,36/67/100/129 |

### Playlistview
Eight pieces (`PL_Arriba_Izquierda` 136×87, `PL_Arriba` tiled, `PL_Arriba_Derecha` 136×87, `PL_Izquierda`/`PL_derecha` 136×33 tiled, `PL_Abajo_Izquierda` 136×95, `PL_Abajo` tiled, `PL_Abajo_Derecha` 136×95), black `PLfondo`, and `Playlist1` at 20,45 (w−40 × h−89): Arial 7, bg #1D1E1D, fg #5F605F, playing #FFFFFF on #000000, status #45DC44, drop-down with `dropdown-bg.png` / `dropdown-button.png` (**both missing**). In the top-right piece (x = w−136): `ShuffleButton` 21,17 and `CrossFButton` 48,17 (sticky, Click), `ClosePL` 75,20. Grip `PLTam` (plb1/plb2, 74×52) at w−74, h−52: `view.size('bottomright')`.

---

## 7. Media features

- Transport: play/pause (one slot), stop, previous, next, ±5 s, repeat, mute, volume, seek, open file.
- Time: the LCD clock (mm:ss, elapsed or remaining); minutes past 99 have no glyph and draw nothing.
- Now playing: media name (scrolling) while playing, else the player status.
- Playlist with shuffle and crossfade; equalizer with presets, reset, SRS WOW, WOW and TruBass levels; video settings; visualizations in the porthole.
- No hotkeys (`onkeypress` handlers absent).
- Video: auto-opens the `Video` view when `ImageSourceWidth > 0` (`onPlayStateChange`, js:149-152); its × stops playback.

---

## 8. Easter eggs & hidden behaviours

1. **The intro** (§4): a 263-frame, ~16 s pre-rendered transformation with nine sound cues, on every load. **Skipped** if media is playing or opening when the skin loads, and **cut short** the moment playback starts during it (js:38): the intro check runs on every frame, not just the first.
2. **The controls drawer**: the big green ring over the logo eye ("Close Controls") folds the panel back into the pod — the intro's last 80 frames played backwards with the door and light sounds — leaving only the ring; clicking it ("Open Controls") slides the hatch open again. Putting the controls away also closes the Viss porthole.
3. **Click "VOLUME" to reset the volume to 100** (wms:57). Its keyboard twin is spelled `onkyeup` and assigns `settings.volume` (no `player.`), so Enter never worked.
4. **Click the EQ captions** "Wow Effects Level" / "TruBass Level" to reset them to 50, and the video-option captions to reset them to 0 (wms:108, 111, 124-133). Their Enter-key handlers do work.
5. **Clickable clock**: click a digit (or the minus) to switch between elapsed and remaining time. The digits are image strips moved by `DigitosSeek`, which runs on every seek-slider change, so **the clock previews the seek position while you drag**. Start-up bug: `vwPlayer_OnLoad()` calls `onPlayStateChange()` first, which ends in `none()` — a function defined nowhere (`#132` is constants only) — so the handler throws before `MainLoad()` runs. The saved `seekStatus` is never read and `mostrarEstado()` never runs at load, so the clock starts in elapsed mode with no tooltips; yet showing the controls sets the minus visible. **The pod opens on "−00:00" counting up**; the first click switches to genuine remaining time (minus still shown), the second to a plain elapsed clock. Every reopen of the drawer shows the minus again.
6. **Hover-reveal caption** in the porthole: the effect name sits over the visualization until the mouse passes over it and leaves; then it fades out (300 ms) and only comes back while hovered or after ◀/▶ (which also rename it "Effect: Preset"). WMP draws an alpha-blended TEXT without a background colour on black.
7. **Video options in the equalizer**: the cog fades in a second glass panel (230 alpha, then the sliders) with brightness/contrast/saturation/hue — video-only settings tucked into the audio EQ.
8. **The "DaRkFuSsIoOn Team" button** (the ✲ at 50,143) opens **KkoNne's** wincustomize page rather than anything about the team: the team page it was meant to open was cut (item 10).
9. **Dead "skip intro" switch** (js:36-37): `"false" == theme.loadPreference("playsound")` would jump the counter to 263 — copied from Alienware Invader's sound-off short intro — but nothing in the skin ever saves `"playsound"`. It is also off by one: the following `ConteoCuadros++` would request `fussioon_264.png`, 265, … (nonexistent) forever, never showing the controls.
10. **The cut "DaRkFuSsIoOn Info" gallery** (js:464-1302, ~840 of the script's 1302 lines): four views that don't exist in the `.wms` — `Drakmaview`, `Darklingview`, `Kkonneview` and `Serviciosview` — each opened from a menu (`DaRkInnTimerMenu<Name>`: Click, fade the view in over 500 ms), sliding a photo frame to (138,55) in 350 ms, fading in photo 1 and gliding a nickname plate from (52,194) up to (52,55) while fading 80→255; ◀/▶ (`<Name>Anterior/Siguiente1..5`) page through **6 photos per member** (13 for *Servicios*) with 350 ms fades, and `MostrarInicio` returns to the first. None of the art shipped, but the root **`Thumbs.db`** (Windows' thumbnail cache, packed into the `.wmz` by accident) still holds 96×96 thumbnails of it: `Darkfussioon_Back_1` (a Matrix-green background like `PreView.png`), `Darkfussioon_Top_1` / `Darkfussioon_Sub_Top` (a chrome capsule title bar), `Close_DarkfussioonInfo_view_1..3` (green ×), name-plate buttons `Drakma_1..3`, `Darkling_1..3`, `Kkonne_1..3`, `servicios_1..3` (+ `_1_1..3` variants), `Darkfussioon_<Name>_Nick` plates (the three avatars from `PreView.png`), `Drakma_Main_*` / `_Anterior_*` / `_Siguiente_*` (logo and green arrow buttons), `LuzButtonMenuInfo.gif`, and the portfolios: `Drakma_Foto_1..6` (an Aztec warrior drawing, a bronze skull in chains, a yin-yang, an alien, a clown, an anime pin-up), `Darkling_Foto_1..6` (a geometric pattern, a statue, pencil sketches including a dragon, a fruit still life, a classic car), `Kkonne_Foto_1..6` (dark portraits and creatures, a cartoon bat-hero, glass renders of a dolphin and a turtle) and `Servicios_Foto_1..13` — the group's **advert for its design services** (screensavers, web design, graphic design, WMP skins, Windows XP themes, icons, cursors, desktop themes, logos, and a contact card). Function names suggest the gallery was once called **"DaRkInn"**.
11. **More from `Thumbs.db`** (269 entries; `Dark/` and `EqualizadorBack/` hold only their frames): working copies (`Copia de Play_1.png`, `Copia de PL_*.png`, `Copia de Slider15_*`), earlier names (`OpenMedia_1`, `CloseMain_1`, `Equalizer_Button_1`, `Viss_Button_1`, `Level_1_Map`, `Wow_Map`, `Slider15_Map`), a cut **lower light** (`Luz_Abajo.gif/.png`, `Luz_1.gif`, `Luz_2.gif`, `luz1.bmp` — only `Luz_Arriba` "upper light" shipped), `Info_Dark_Eqfusion.png/.bmp` (an info panel) and **`Eqfussioon_450.bmp`**, hinting that the EQ sequence once ran to 450 frames.
12. **Missing files**: `Click_1.wav` (the playlist's one-shot timer sound, so opening the playlist is silent where a click was intended), `Sound_Timer.wav`, `dropdown-bg.png`, `dropdown-button.png`.
13. **More dead or broken code**: `EQSelectMenu()` (js:11-23, the code shown in `PreView.png`) uses an undefined `mnuEQSelect`; `EqualizerTimer()` (js:369-373) targets a nonexistent `Eq3`; `vwPlayer_OnLoad` would next touch an undefined `vissEffects`; the video view calls `onLoadVid()` but the function is `OnLoadvid` (JScript is case-sensitive; Biomechanical, a year older, spells it right), so the video window never sizes itself to the video; its position handler writes an undefined `progressMain`. Subviews carry `onMouseDown="jscript:PLIzqA.;"` style handlers (one spelled `jscrip:`) that are syntax errors, i.e. no-ops.
14. **Fast Forward needs open media, Fast Reverse doesn't**: `onFast` checks `openState == 13`; `onReverse` seeks even with nothing loaded.

---

## 9. Runtime requirements

- View timer changed from inside `ontimer` (500 → 50 → 0), `subview.backgroundImage` swapped per frame (263 + 86 full-window PNGs), `theme.loadPreference/savePreference`, `alphaBlendTo` + `onEndAlphaBlend`, per-view script scopes.
- `customSlider` with **vertical** film strips (frames stacked) as well as horizontal ones; `clippingImage` on buttons and sliders.
- Text with `hoverForegroundColor`, `onClick`, `onmouseover/onmouseout`, `alphaBlendTo`.
- Fonts: Arial (5–7 pt) bold.
- `player.launchURL`, `theme.openDialog`, `theme.playSound`, `Equalizer.*`, `vidset.*`, `mediacenter.effectType/effectPreset`.

---

## 10. Web-port notes

1. Key pure red everywhere (`key: "ff0000"`), including the run-time backgrounds; give `main_back.png`, frame 183 and `Equalizador_Frente_1.png` window shapes (`shapes`).
2. Stream the frame sequences progressively (canvas player that holds the last frame), gate the first frame on a buffer, and gate the sound-bearing intros on the first click (`powered`), except when media is already playing (the first tick skips the intro silently).
3. Run the 50 ms timers at 62.5 ms, wall-clock driven with catch-up, so sound cues stay on their frames.
4. Port `TimerMainControles` / `EqualizerviewTimer` / `ShowVidopt` literally; `onEndAlphaBlend` must fire from a timer (no-op fades, background tabs).
5. Vertical film-strip sliders need a strip slider; the EQ bands are ordinary horizontal strips.
6. `openDialog` → the library (playlist window). `kkonne.wincustomize.com` → Internet Archive.
7. Leave out the `Video` view (audio only) and the cut DaRkFuSsIoOn Info gallery (no art shipped).

---

## Port notes

Ported 2026-12-01 to `components/skins/darkfussioon/` (`index.tsx`, `main-view.tsx`, `eq-view.tsx`, `playlist-view.tsx`, `frames.tsx`, `extras.tsx`). The importer entry now keys pure red (`key: "ff0000"`) and adds window shapes for `main_back.png`, `dark/fussioon_183.png` and `equalizador_frente_1.png`; before that, every run-time background (main_back, the frames, the EQ face) kept a solid red backdrop.

Album window: the frame of the unported video window (`album-view.tsx`: the `VD_*` pieces, the playlist's chrome tube with a single × socket, and its `VDb1` / `VDb2` grip; now preloaded with the skin), 360×320 (min 337×215, the video view's) left of the pod (where the EQ also opens), opened by clicking the control panel's now-playing line (Text0, the title, while playing; Text1, the status, otherwise), so only with the pod open. The frame has no spare buttons, so the cover click flips between info and art. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**Ported**
- Main window (550×400): `TimerMainControles` statement for statement — the 263-frame intro with its nine cues, the skip when media is playing or opening (checked every tick), the controls drawer both ways with its door/light sounds, and the panel, clock, lights and porthole visibility it switches. Frames stream in progressively (`frames.tsx`: a loader that fetches ahead of the playhead and a canvas that holds the last frame); the intro starts once 64 frames are in and after the first click (`powered`), with frame 1 as a poster until then. The 50 ms timer runs at 62.5 ms, wall-clock driven with catch-up.
- Every panel button with hover/pressed art, sticky repeat and mute, play/pause swapping, ±5 s with the original asymmetry, the vertical film-strip seek and volume arcs, "VOLUME" reset, volume number, blinking LED and capsule lights while playing, media name (scrolling) / status text.
- The LCD clock with `DigitosSeek`'s arithmetic, click-to-toggle (`mostrarEstado`, tooltips included), the drag preview, and the start-up bug (opens on "−00:00" counting up).
- The Viss porthole: gears, visualization at alpha 200 clipped to the porthole, glass lens on top, ◀ × ▶, and the hover-reveal caption (fades on mouseout, "Effect: Preset" after ◀/▶, black box while faded).
- Equalizer: the 86-frame intro on every open after the 1 s default-timer delay, its six cues, the controls fading in over the baked face; ten bands, presets, reset, SRS WOW with the WOW/TruBass alpha fades (255/100), caption resets to 50; the video-options panel and its fade chain (`onEndAlphaBlend` from timers), its four sliders (remembered per skin, no effect) and caption resets to 0.
- Playlist: the 8-piece frame (resizable from the grip with hover art, or arrow keys on it), shuffle, crossfade, close; the kit playlist as the library, in the skin's colours.
- "DaRkFuSsIoOn Team" → `https://web.archive.org/web/2006/http://kkonne.wincustomize.com`.

**Easter eggs implemented (how to trigger)**
1. Intro skip: start a track (e.g. in the playlist window) while the intro runs — the pod jumps straight to the open controls. Switching to the skin while music plays skips it entirely.
2. Controls drawer: click the big green ring over the logo eye; click it again on the closed pod.
3. Click the word "VOLUME" for volume 100.
4. In the EQ, click "Wow Effects Level" / "TruBass Level" (→ 50); open the cog's video options and click "Brightness" etc. (→ 0).
5. Click the clock digits for remaining time; drag the seek arc to watch the clock preview.
6. Open the porthole (▷), hover the effect name, move away: it fades; hover again to bring it back.
7. The cog in the EQ: the video-options glass panel.

**Deviations**
- The `Video` view and the file-open dialog are left out ("Open Media File" opens the playlist/library).
- The playlist window reopens at load from its `Playlistview` preference and starts open (it is the library); the original never reopened views (and so had a dead first click after a restart). The EQ isn't reopened at load, so its intro never collides with the main one.
- Buttons hit-test their whole rectangle, not their `clippingImage` shape. The EQ captions' Enter-key resets and the WMP `tabStop`s aren't reproduced.
- `Click_1.wav` / `Sound_Timer.wav` don't exist, so those timers aren't ported; the EQ's idle 50 ms timer after its intro is stopped instead of left ticking.
- Text1 shows the kit's status strings; Text0 shows the track title (WMP's `currentMedia.name`).
- Window placement is mine: the playlist overlaps the pod's lower right, the EQ its lower left (WMP used its own defaults).

**Kit gaps worked around locally**
- `frames.tsx`: `FrameStream` (progressive, playhead-ordered frame loader for any numbered sequence), `FrameCanvas` (holds the last frame, optional fallback image), `useCatchUpTimer` (wall-clock view timer with catch-up). A generalisation of `alienware-invader/frames.tsx`.
- `extras.tsx`: `useBlends` (alphaBlend / alphaBlendTo with timer-driven `onEndAlphaBlend`), `fadeStyle` (fade in from hidden without display:none).
- Imported: `StripSlider` and `CornerFrame` from `components/skins/star-wars/extras.tsx`.

**Not verified**: sound timing by ear (the 62.5 ms tick is inferred from Alienware Invader); the intro-skip path with real playback; long-track clock (minutes ≥ 100); the white rim of `Video_Opciones_Back.png` (kept as drawn; WMP may have looked the same).

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `frames.tsx`'s `FrameStream` / `FrameCanvas` → kit `FrameSequence` / `FrameCanvas` (`components/wmp/frames`); `frames.tsx` now only defines the two sequences, `POD` (1..263, 550×400) and `EQ` (1..86, 350×250). `useCatchUpTimer` → kit `timers`.
- `extras.tsx` is gone: `useBlends` → `useAlphaBlends(initial, { read: "target", onEnd })`, `fadeStyle(visible, b)` → kit `fadeStyle(b, visible)` (arguments swapped at every call site), `openArchived` → kit `links`.
- Star Wars' `StripSlider` → kit `CustomSlider layout="vertical"` (seek, volume, WOW / TruBass and the four video sliders; the video sliders' strip is picked at run time, so the layout is explicit). The EQ bands keep the kit `CustomSlider`, now with an explicit `layout="horizontal"`. Star Wars' `CornerFrame` → kit `CornerFrame` (`layer`).
- `DigitosSeek`'s arithmetic → kit `seekDigits`.
- Kept local: the clock `Cell`s (a clipped `<Picture>` per glyph, unlike `DigitCell`'s background strip) and the playlist's resize grip (the kit `ResizeGrip` has no hover image, and `PLTam` swaps `plb1` / `plb2` on hover).
- Nothing imported `darkfussioon/extras` once Biomechanical moved to the kit, so no re-exports were kept.
- Checked in the browser: intro to the open pod, drawer closed and reopened, seek and volume arcs dragged (vertical frames), Viss caption fade out / in, EQ intro, band and WOW frames, the video-options fade chain both ways, a video slider drag; no console errors.
