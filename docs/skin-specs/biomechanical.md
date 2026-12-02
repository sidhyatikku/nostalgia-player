# BIOMECHANICAL — WMP skin (KkoNne / DaRkFuSsIoOn, 2005)

> Research notes written on 2026-12-01 from the original skin files, to guide the hand-port. Line references (`wms:N`, `js:N`) are to the UTF-8 sources the import pipeline writes to `skins-src/biomechanical/source/` (`biomechanical.wms`, 241 lines; `biomechanical.js`, 335 lines; `preview.js`, 15 lines). Behaviour was read from the code, not observed in real WMP, so verify anything surprising. `docs/skin-history.md` has no entry for this skin.

Assets: 255 images (21 animated GIFs; 143 are the sliders' state images), 2 slider maps, 3 sounds (`public/skins/biomechanical/`, manifest `components/skins/biomechanical/assets.gen.ts`). Everything is keyed on magenta (`#FF00FF`), the importer's default. File dates: the buttons and sliders 2–5 May 2005, the eye, frames, equalizer and script 13–15 November 2005.

An H. R. Giger-style fan skin by the same Spanish-speaking group as **DaRkFuSsIoOn** (`docs/skin-specs/darkfussioon.md`), a year earlier: both copyrights name the same person, both scripts share `EQSelectMenu()`, `playsound()`, the `onPlayStateChange()` / `none()` pair, the `DigitosSeek` / `mostrarEstado` digit clock, `efectoEq` / `setEq` / `setEqOff` and the `togglePlaylist` preference dance. Comments and names are Spanish: *Controles* = controls, *Estaticos* = static, *Principal* = main, *Arriba/Abajo/Izquierda/Derecha* = top/bottom/left/right, *Sin título* = Untitled.

---

## 1. Identity

| Field | Value |
|---|---|
| `<theme title>` | `BIOMECHANICAL` (wms:9) |
| author | `KkoNne (http://kkonne.wincustomize.com)` |
| copyright | `© 2005 Juan Garcia.All Rights Reserved.` |
| Header comments | wms:1-7 "DaRkFuSsIoOn / http://www.darkfussioon.tk/ / *(a Hotmail address)* / BIOMECHANICAL"; js:1-5 the same with `kkonne.wincustomize.com` and *another* Hotmail address |

**Main window: declared 400 × 400** (`theMain`), but the art (`Principal.png`) is 322×320 in the top-left corner; the rest is empty window. `PreView.png` (578×434) is a composite: the lit shell with the clock reading "02:34", the equalizer showing "Britney Spears-Do…" and the preset **"Personalizado"** (Spanish WMP's "Custom"), and a chrome "BIOMECHANICAL" logotype.

### Views

| id | Declared | Purpose | Opened by | Closed by |
|---|---|---|---|---|
| `previewView` (wms:11) | bg `PreView.png` | chooser thumbnail; `onLoadSkinPreview()` (preview.js:5-13) zeroes it and switches to `theMain` | WMP | – |
| `theMain` (wms:13-99) | 400×400, `timerInterval=100`, `onTimer=introTimer()` | the shell | always | CLOSE PLAYER |
| `EqualizerView` (wms:101-186) | 380×380 (art 373×276), not resizable | equalizer + video settings | EQ eyelid (`toggleEqualizer`, js:207-215) | its two × buttons / the toggle |
| `Video` (wms:189-212) | 384×286, min 284×186, resizable | video | **auto** for video (`OpenVideo`, js:93-98) | its × (`CloseVideo` stops playback, js:100-106) |
| `Playlistview` (wms:215-240) | 384×286, min 284×186, resizable | playlist | playlist eyelid (`togglePlaylist`, js:301-310) | its × / the toggle |

Toggles work through the `EqualizerView` / `Playlistview` preferences exactly as in DaRkFuSsIoOn: `onLoad` saves `"true"`, the × buttons save `"false"`, the toggle closes the view when the pref is `"true"` and opens it otherwise; nothing reopens views at start-up (so after a restart with a window left open, the first click on its button does nothing). Width/height prefs: `EqualizerWidth/Height`, `PlaylistWidth` (load) vs `playlistWidth` (save), `playlistHeight`.

The playlist and video views are declared 384×286 but their frame pieces are positioned for **340×258**, and pieces only move by the view's *growth* from the declared size, so the visible frame is always 44×28 px smaller than the window (an invisible strip on the right and bottom). The declared minimum 284×186 gives a 240×158 frame.

---

## 2. Look

- **Shell** (`Principal.png`): black, ribbed, bone-and-cable biomechanics in the Giger manner, with blue glass "claws" fanning over the top, a yellow-ribbed collar, and a big glowing **blue orb** in the middle flanked by two **yellow brackets** (the seek and volume sliders). A row of blue studs along the bottom arc is the transport; a glossy blue "tooth" at the lower right is the controls switch; a column of six silver **eyelids** runs down the right edge.
- **Unlit shell** (`Principal_0.png`): the same shell in dull violet-grey with a hole where the orb is, laid over everything at start-up.
- **The eye** (`Controles_0.png`, 100×105): a steel eyeball with a deep-blue iris and four black beads, covering the orb when the controls are shut.
- **The sheath** (`controles1.png`, 188×92): a curved chrome-and-blue sleeve lying over the transport row when shut.
- **Clock**: yellow LED digits (`Numeros.png` 110×17, 11 px glyphs) in the orb, with `Tiempo_sig.png` ":" and `Tiempo_restante.png` "−".
- **Eyelid buttons** (§4.2): each icon (||| equalizer, − minimize, × close, □ full mode, ☰ playlist, ✲ visualization) sits under a silver lid.
- **Equalizer** (`Equalizador_1.png` 373×276): a black oval pod in a thick ribbed ring; inside, a blue panel with ten LED-bar band sliders (dark tracks that light **yellow** from the bottom up to a small thumb), the track name at the top, round blue buttons (WOW speaker, reset bars, ◀ ▶ presets, ⊕ video settings, × close), WOW / TruBass level bars with "− 50 +" scales, all under a translucent **blue glass dome** (`Set.png`). Text #FFD400.
- **Video settings** (`vid_set.png`): a grey oval panel with four slots (Brightness, Contrast, saturation, hue) in cyan BankGothic.
- **Playlist**: a thin ribbed black frame, black list, cyan #00D3FF text, playing row #00A9FF on white, status #FFFF00; a light-blue drop-down (`dropdown-bg.png`, `dropdown-button.png`).

---

## 3. States & modes

### 3.1 Start-up (`introTimer`, js:34-40)
At load: `Main0` (unlit shell, z50, passThrough) at alpha 255; `Controles0.backgroundImage = Controles_0.png` (closed eye); `Controles1.backgroundImage = controles1.png` (sheath on). 100 ms later: `Main0.alphaBlendTo(0, 3500)`, eye → `open.gif`, sheath → `controles1_open.gif`, `A-1.wav`, timer off. `Main0` stays visible at alpha 0 (it is passThrough, so harmless).

### 3.2 Controls (`toggleControless`, js:42-62)
`ControlesEstado = false` (open). The tooth (`Controles0Button`, sticky):
- open → shut: eye → `close.gif`, sheath → `controles1_close.gif`, `down = false`, the static eye/sheath (`ControlesEstaticos`, `ControlesEstaticos1`) visible, `A-3.wav`.
- shut → open: `open.gif`, `controles1_open.gif`, `down = true`, statics hidden, `A-1.wav`.
Every GIF ends on a fully transparent frame; the statics are meant to sit **under** them (WMP would literally draw the child statics over the parent's GIF).

### 3.3 Visualization (`VissTo1` / `VissTo2` / `EndViss`, js:173-192)
`Viss` (z7, 94,104, `controles_vis.png` = the eyeball art) is hidden. ✲ → swap to the "hide" button, `Viss` visible, alpha 0 → `alphaBlendTo(255, 600)`. Hide → swap back, `Viss.alphaBlend = 255, Viss.alphaBlendTo(0, 600)` (a comma operator where a semicolon was meant: same effect), and `onEndAlphaBlend` hides it at 0.

### 3.4 Clock mode
`seekStatus` true = elapsed, false = remaining (`duration − position`) with the "−". See §8.6 for the start-up and click bugs.

### 3.5 Equalizer
SRS WOW on → WOW/TruBass sliders alpha 255 (`setEq`), off → 100 (`setEqOff`, instantly on load, over 1 s on toggle); `WowButton.down` and the sliders' cursors follow. Video settings: `VidsetAlpha()` (js:285-289) shows `OpVideo`, sets alpha 1 and fades to 255 in 500 ms; `VidsetAlpha1()` fades to 0; `EndVidSetAlpha()` hides it at 0.

---

## 4. Intro / animations

WMP played GIF frames at their delay rounded up to its 1/64 s tick, with a ~47 ms minimum (see `components/skins/xbox-live/extras.tsx`); every frame here is authored at 1 cs except where noted.

| Animation | Frames | WMP duration | Content |
|---|---|---|---|
| `open.gif` (100×105) | 34 (first 50 cs) | ~2.05 s | the eyeball rests, spins, its steel dissolves into the glowing blue orb with yellow brackets; last frame transparent |
| `close.gif` | 34 (frame 33 held **2 s**) | ~3.55 s | the orb turns back into the eyeball, which stares for two seconds; last frame transparent (the static eye takes over) |
| `controles1_open.gif` / `_close.gif` (188×92) | 16 each | ~0.75 s | the sheath slides off / back over the transport studs |
| `Main0` fade | – | 3.5 s | the unlit shell dissolves, "switching on" the colours |
| Eyelid normal GIFs (`Equalizer_1`, `Minimize_1`, `Close_1`, `Maximize_1`, `Button7Normal`, `Show_Vis_A_1`, `Show_Vis_B_1`) | 14–17 | ~0.7–0.8 s, once | icon showing, then the lid slides shut |
| Eyelid hover GIFs (`Equalizer_2`, `Minimize_2`, `Close_2`, `Maximize_2`, `Button7Pressed`, `Show_Vis_A_2`) | 14–17 | ~0.7–0.8 s, once | the lid slides open over the glowing icon |
| `Button5Normal/Pressed` (WOW), `Button26Normal/Pressed` (reset) | 5 × 3 cs | ~0.23 s, once | the speaker's waves / the bars pulse |

None of the GIFs loop: WMP restarts a GIF each time it is assigned or a button changes state, which is what makes the lids open and shut.

---

## 5. Sounds

`playsound(f)` = `theme.playsound(f)` (js:30-32; lower-case `s`, fine since COM names are case-insensitive). No skin-sound switch.

| File | Length | When |
|---|---|---|
| `A-1.wav` | 1.93 s | start-up (100 ms); opening the controls |
| `A-3.wav` | 2.01 s | shutting the controls |
| `A-2.wav` | 0.25 s | play, pause, previous, next, stop, open, mute, repeat; EQ / minimize / full mode / playlist / show & hide visualization eyelids; EQ reset, WOW, ◀ ▶ presets, video settings ⊕ and its "SHOW EQUALIZER"; playlist × |

Silent: CLOSE PLAYER, the controls tooth (it has its own A-1/A-3), the clock, the visualization ◀ ▶, both EQ × buttons, sliders, the caption resets.

---

## 6. Controls map

### theMain
Layers: `Main` (z2, `Principal.png`, 350×350 box) holds every control; clock subview z4; `Viss` z7; `Controles0` (95,104, 198×199 box, 100×105 art) and `Controles1` (34,191, 188×92) z9, **passThrough**; `Main0` z50 passThrough.

| Control | Pos / size | Images | Action |
|---|---|---|---|
| `Controles0Button` | 207,200 · 43×40 | `Open_Controls_1` / down `_2`, sticky | "CLOSE CONTROLS" / "OPEN CONTROLS" → `toggleControless()` |
| `PlayButton` / `PauseButton` | 116,249 · 25×25 | `playButton_1/2/3`, `pauseButton_1/2/3` (up / down / disabled) | play / pause, each visible only while available |
| `PreviousTrackButton` | 90,244 · 19×19 | `Previous_Track_1/2/3` | previous |
| `NextTrackButton` | 149,253 | `Next_Track_1/2/3` | next |
| `StopButton` | 67,231 · 18×18 | `Stop_1/2/3` | stop |
| `OpenMediaButton` | 51,216 · 13×14 | `Open_Media_1/2/3` | `theme.openDialog` |
| `MuteButton` | 176,250 · 16×16 | `Mute_1/2/3`, sticky | "MUTE ON" / "MUTE OFF" |
| `RepeatButton` | 197,242 · 14×14 | `Repeat_1/2/3`, sticky | "REPEAT ON" / "REPEAT OFF" |
| `seek` | 98,133 · 19×45 | `seek.png` (16 frames), `seek_map.png` | the left bracket; mouse-up seeks; `value_onchange = DigitosSeek(value)` |
| `Volume` | 172,133 · 19×45 | `Volume.png` (16 frames), `VolumeMap.png` | the right bracket, 0..100 |
| clock (z4) | 111,147: "−" 0, digits 6 / 18 / 37 / 49, ":" 30 | `Numeros.png` strips in 11×17 clips | click → `mostrarEstado()` |
| `EqualizerButton` | 257,68 · 28×21 | `Equalizer_1.gif`, hover `_2.gif`, down `_3.png`, disabled **`Equalizer_4.png` (missing)** | "OPEN EQUALIZER" (down tip "CLOSE EQUALIZER" never shows: not sticky) |
| `MinimizeButton` | 266,91 · 26×19 | `Minimize_1.gif` / `_2.gif` / `_3.png` / `_4.png` | minimize |
| `CloseButton` | 271,110 · 30×20 | `Close_1.gif` / `_2.gif` / `_3.png` / `_4.png` | close (silent) |
| `MaximizeButton` | 274,130 · 31×18 | `Maximize_1.gif` / hover `_2.gif` / disabled `_3.png` | "RETURN TO FULL MODE"; `enabled="jscript:wmpenabled:…"` is a JScript label, so always enabled |
| `PlaylistButton` | 272,150 · 38×21 | `Button7Normal.gif` / hover `Button7Pressed.gif` / disabled `Button7Disabled.png` | "OPEN PLAYLIST" (no down image, not sticky) |
| `Visualizaciones` | 271,175 · 39×21 | `Show_Vis_A_1.gif` / `_A_2.gif` / `_A_3.png` | "SHOW VISUALIZATION EFFECT" → `VissTo1()` |
| `VisualizacionesA` | 271,175, hidden | `Show_Vis_B_1.png` (open eye), down `Show_Vis_B_1.gif` (the lid shutting) | "HIDE VISUALIZATION EFFECT" → `VissTo2()` |

### Viss (children of the eye)
| Control | Pos | Action |
|---|---|---|
| `Visualization0` | −1,−1 · 104×106, windowless | effects; masked to the eyeball by the subview's clipping colour |
| `Visualization0Text` | 5,50, no width | Arial Black 6 #00FF00; effect title; mouseover/mouseout fade in/out (700 ms) |
| `VissPre` / `VissNxt` | 20,80 / 70,80 · 14×13 | ‹ › blue chevrons; previous/next effect + `cambioViss()` ("Effect: Preset", fade in); no sound |

### EqualizerView (children of `Eq0`, z10)
| Control | Pos | Action |
|---|---|---|
| `Text1` | 127,69 · 116×12 | current track name, Arial 9 #FFD400, centred, scrolling (delay 6 → 85 ms) |
| `ResetEqualizerButton` | 258,101 · 25×25 | `Button26Normal.gif` / `Pressed.gif` / `Disabled.png`; reset |
| `Slider0..9` | x 117 + 14n, y 89 · 9×60, vertical, borderSize 5, `slide=false` | `Slider{n+2}Normal/MouseOver/Pressed/PressedMouseOver/Disabled.png`, `SliderThumb{n+2}Normal/MouseOver/Pressed/Disabled.png` (`SliderThumb4Disabled.png` **missing**); −14..14; "31 HZ" … "16 KHZ" |
| `Slider10` WOW / `Slider11` TruBass (z3) | 120,196 / 193,196 · 60×9 | `Slider0*` / `Slider1*`; 0..100; enabled = SRS WOW |
| `Text3`/`Text4` "50", `Text5..8` "− + − +" (DigitalDB), `Text9` "Wow Effect Level", `Text10` "Trubass Level" | under the two bars | static labels: the "50"s are literal text, not the values |
| `WowButton` | 83,101 | `Button5Normal.gif` / `Pressed.gif`, sticky = SRS WOW → `efectoEq()` |
| `PreviousPressEq` / `NextPressEq` | 100,160 / 250,160 | presets |
| `EqualizerPresetText` | 130,165 · 120 | preset title |
| `CloseEq` | 278,130 | × (save `EqualizerView=false`, close) |
| `VidSetButton` | 70,130 | ⊕ "SHOW VIDEO OPTIONS" → `VidsetAlpha()` |
| `OpVideo` (z30) | 55,55 · `vid_set.png` 260×165 | `Slider30..33` at 95,10 / 95,50 / 95,90 / 95,130 (60×9, −127..127, vidset brightness/contrast/saturation/hue); captions (BankGothic Md BT 7 bold #00FFFF, hover #008AF3) **click to reset to 0** (Enter too); `CloseEq1` 200,70 closes the whole EQ; `EqReturnButton` 20,70 "SHOW EQUALIZER" → `VidsetAlpha1()` |
| `Set` (z80, view level) | 55,55 · 260×165, passThrough | the glass dome |

### Playlistview (frame pieces, for the effective W×H)
`Izq_Arriba_Pl` 0,0 (z20); `Arriba_pl` tiled 8,0 · W−17×24; `Derecha_Arriba_Pl` W−9,0; `Izquierda_pl` 0,25 · 9×H−51; `Derecha_pl` W−9,24; `Abajo_Izqu_Pl` 0,H−27; `Abajo_pl` 10,H−27; `Abajo_derecha_Pl` W−17,H−27 with `Playlist_Size.png` (`view.size('bottomright')`); `ClosePlaylistButton` W−36,4. `Playlist1` 9,24 · W−18×H−51, Arial 9. No shuffle or crossfade button anywhere in the skin.

---

## 7. Media features

- Transport: play/pause, stop, previous, next, open, mute, repeat (no shuffle), seek and volume brackets.
- Time: the LED clock in the orb, elapsed or remaining.
- Now playing: only in the equalizer (scrolling track name).
- EQ: 10 bands, presets, reset, SRS WOW + WOW + TruBass; video settings (−127..127).
- Visualizations inside the eye.
- Video: auto-opens for video; `OnLoadvid()` sizes the window to the video (here the name matches; DaRkFuSsIoOn later broke it); closing it stops playback.
- No hotkeys.

---

## 8. Easter eggs & hidden behaviours

1. **Power-up**: the shell starts unlit (violet-grey, the eye shut, the sheath over the transport); after 0.1 s the grey dissolves over 3.5 s while the eyeball spins and melts into the glowing orb and the sheath slides away, to `A-1.wav`.
2. **Eyelid buttons**: the six buttons down the right edge are eyes. On load each shows its icon and then its lid slides shut; hover and the lid opens on the glowing icon, move away and it shuts again (normal and hover images are one-shot GIFs that WMP restarts on every state change). Pressing shows the icon wide open.
3. **The controls tooth** (glossy blue, lower right of the orb): shuts the eye (the orb turns back into a steel eyeball that **stares for two seconds** before settling) and slides the sheath back over the transport (`A-3.wav`); again to reopen (`A-1.wav`).
4. **Blind controls**: the eye and sheath are `passThrough`, so with the controls shut, the transport studs, mute, repeat, open, and even the **seek and volume brackets hidden under the eyeball** still work when clicked.
5. **Backwards tooltip**: the tooth is sticky but both branches overwrite its `down` the wrong way round, so after the first click it always says the opposite of what it will do ("CLOSE CONTROLS" while shut, "OPEN CONTROLS" while open).
6. **Clock bugs**: `vwPlayer_OnLoad` dies in the undefined `none()` before `MainLoad()`, so the saved `seekStatus` is never read: the clock always starts in elapsed mode. Clicking a digit flips the mode and the "−", then `mostrarEstado()` throws on the nonexistent `timeElapsed.toolTip` / `timeRemaining.toolTip` before redrawing: **the digits only switch at the next position change**, so while paused the "−" appears but the numbers don't change until you play or seek, and the digits never get tooltips. `onCloseMain` still saves `seekStatus` every time.
7. **Clock follows the seek drag** (`value_onchange = DigitosSeek`), like DaRkFuSsIoOn.
8. **Visualization in the eye**: the ✲ eyelid fades a visualization into the eyeball (600 ms), hiding the clock and brackets; its eyelid turns into a wide-open eye that, pressed, plays its lid shutting as it hides the visualization. The effect name inside **fades away 700 ms after the mouse leaves it** and back on hover; ‹ › rename it "Effect: Preset".
9. **Hidden video settings** in the equalizer: ⊕ fades in a grey panel over the bands with brightness/contrast/saturation/hue; **click a caption to reset it**; its own × closes the whole equalizer; ⊕ "SHOW EQUALIZER" fades it away.
10. **Fake readouts**: the "50" under WOW and TruBass and the "− +" ends are plain text, not values.
11. **`Equalize_4.png`** (the importer's one unreferenced image) is the equalizer eyelid's disabled image, a **shut lid**, saved under a misspelt name: the `.wms` asks for `Equalizer_4.png`. Every eyelid's disabled image is a shut lid (`Minimize_4`, `Close_4`, `Maximize_3`, `Button7Disabled`), the designer's idea of "disabled = eye closed", but no eyelid is ever disabled (none has an `enabled` binding except Maximize's, which is a JScript label and evaluates truthy). `SliderThumb4Disabled.png` is missing too.
12. **`Thumbs.db`** (390 entries, 133 for files that didn't ship) shows the skin's history: a skin-editor-style first pass with generic names (`Button0..18Normal/Pressed/Disabled/MouseOver`, `FreeFormSlider1/2Normal` + `Map` — curved arc sliders with yellow ribs, the first idea for the brackets — `SubView3..5.gif`, `View3.png`), a seventh eyelid with a **diamond icon** (`Button17Normal.gif`) that was cut, a third teal state for the tooth (`Open_Controls_3.png`), an earlier set of blue oval transport buttons with ◀ ▶ ⏸ × (`Sin título-*.png`, "Untitled"), `controles1_se.gif` / `controles1open.gif` drafts of the sheath, and many `Copia de …` working copies.
13. **Dead and broken code**: `EQSelectMenu()` (undefined `mnuEQSelect`, never called); the video view's position handler writes an undefined `progressMain`; subview `onMouseDown="jscript:Main0.;"` style handlers are syntax errors (no-ops); the header's `darkfussioon.tk` site is long gone.
14. **Fonts nobody had**: the scale marks ask for "DigitalDB", the video captions for "BankGothic Md BT"; WMP fell back to the system font.
15. **Possible fade artefact**: `Main0` and `Viss` combine `transparencyColor` with `alphaBlendTo`, which WMP documents as unsupported; mid-fade their magenta key may have tinted what's under them.

---

## 9. Runtime requirements

- `subview.backgroundImage` swapped to one-shot GIFs (restart on each assignment), `alphaBlendTo` + `onEndAlphaBlend`, view timer, preferences.
- `slider` with `slide="false"` and the full image set (background / hover, foreground / hover, disabled, four thumb states).
- `customSlider` with horizontal 16-frame strips.
- Buttons whose normal and hover images are non-looping GIFs.
- Fonts: Arial, Arial Black, DigitalDB, BankGothic Md BT.

---

## 10. Web-port notes

1. Gate the start-up on the first click; until then show the unlit shell, shut eye and sheath.
2. Restore WMP's GIF timing (the importer turned 1 cs into 100 ms); remount GIFs on every assignment; put the static eye and sheath under the GIFs.
3. The eye, sheath and unlit shell must be click-through; the `Viss` must block clicks.
4. A full `slider` implementation with all image states.
5. Port the clock's half-finished `mostrarEstado` (mode flips now, digits at the next position change).
6. Make the playlist window the visible 340×258 frame instead of reproducing the invisible margin.
7. `openDialog` → the library; leave out the `Video` view.

---

## Port notes

Ported 2026-12-01 to `components/skins/biomechanical/` (`index.tsx`, `main-view.tsx`, `eq-view.tsx`, `playlist-view.tsx`, `extras.tsx`). The import needed no changes.

Album window: the frame of the unported video window (`album-view.tsx`: the `*_Vd` pieces, the playlist's ribbed frame, with `Close_vd` (clicks like the playlist's ×) and the `VDb1` / `VDb3` grip; now preloaded with the skin), 340×290 (min 240×158, as the playlist) left of the shell, opened by clicking the orb, since the skin has no now-playing text: a click area cut to the eyeball's shape, under the brackets, the clock digits and the eye's visualization, which keep their clicks (the shut eye over it is click-through, so it works with the controls closed too). The frame has no spare buttons, so the cover click flips between info and art. The open state is the shared `useAlbumWindow()` setting (open by default, also flipped by the stage's album button); on phones the window comes first in the one-side-window-at-a-time order.

**Ported**
- Main window (400×400, art 322×320): the start-up (`introTimer` after the first click: unlit shell fading over 3.5 s, eye and sheath opening, `A-1.wav`); `toggleControless` with the statics under the GIFs, `A-1` / `A-3`, and the backwards `down` state and tooltips; every transport button with up / down / disabled art; mute and repeat sticky; the seek and volume brackets; the six eyelid buttons with WMP's GIF timing (lids shut on load, open on hover, shut on leave, wide open when pressed).
- The clock: `DigitosSeek` arithmetic, the drag preview, elapsed at start-up, and `mostrarEstado`'s half-run click (the "−" flips at once, the digits at the next position change).
- Visualization in the eye: fade in/out (600 ms, `EndViss` hides at 0), clipped to the eyeball, blocking the controls under it; the show / hide eyelid swap; the hover-reveal caption (700 ms) and "Effect: Preset" on ‹ ›.
- Equalizer (373×276): the glass dome, scrolling track name, ten bands and WOW / TruBass as full WMP sliders (track, lit foreground revealed up to the thumb, hover and pressed variants, disabled art), SRS WOW with the 255/100 alpha fades, presets, reset, static scale labels, both × buttons, and the video-settings panel (fade in from alpha 1, out to 0 and hide) with its four sliders (remembered per skin, no effect) and caption resets.
- Playlist: the ribbed frame as a 340×258 window (resizable down to 240×158 from the grip or arrow keys on it), close, the kit playlist in the skin's colours as the library.
- Sounds exactly as §5.

**Easter eggs implemented (how to trigger)**
1. Power-up: click anywhere once.
2. Eyelids: hover any of the six silver lids on the right edge.
3. Controls: click the glossy blue tooth at the lower right of the orb (twice to reopen); note its tooltip.
4. Blind controls: with the controls shut, click where the transport studs or the brackets were.
5. Clock: pause, then click the digits: the "−" appears but the numbers wait for the next play or seek.
6. Visualization: the ✲ eyelid (bottom of the column); hover the effect name, then move away.
7. Video settings: ⊕ on the left of the equalizer; click "Brightness" etc. to reset.

**Deviations**
- `Video` view and file-open dialog left out ("OPEN MEDIA FILE" opens the playlist / library).
- The playlist reopens at load from its `Playlistview` preference and starts open (it is the library); the equalizer starts closed each session. The original reopened neither.
- The playlist window drops the declared view's invisible 44×28 px margin. The drop-down uses the kit's select, not `dropdown-bg.png` / `dropdown-button.png`.
- The missing fonts (DigitalDB, BankGothic Md BT) fall back to the browser's, as WMP's did to the system font. Buttons hit-test their rectangles.
- Window placement is mine (playlist right of the shell, equalizer left of it).

**Kit gaps worked around locally** (`extras.tsx`)
- `G`: the manifest's images with WMP's GIF frame timing (1 cs → 3 ticks ≈ 47 ms, 50 cs → 500 ms, 200 cs → 2 s), since the importer stores 1 cs as 100 ms.
- `ImageSlider` + `sliderImages`: a complete WMP `<slider slide="false">` (background/hover, revealed foreground/hover, disabledImage, thumb normal/hover/down/disabled).
- Imported `useBlends` / `fadeStyle` from `components/skins/darkfussioon/extras.tsx` (alphaBlendTo with timer-driven `onEndAlphaBlend`, fades from a hidden state, `alphaBlend = x; alphaBlendTo(…)` pairs).

**Not verified**: sound by ear; exact GIF speeds against real WMP; the seek bracket while a track plays (tested paused); compact layout only at 375 px.

### Kit migration

Moved onto the shared kit (2026-12-01); behaviour unchanged.
- `G` → `wmpTimedImages(assets.images)` (`components/wmp/gif-timing`): every 100 ms delay still counts as 1 cs.
- `ImageSlider` → kit `WmpSlider` with `IMAGE_SLIDER` (`snap="none" fillSnap="max" keys="change" dragEmptyRange tiled={false} slide={false} foregroundWhenDisabled={false}`). `sliderImages()` stays local (the skin's naming) and returns WmpSlider props (`disabled` → `disabledImage`).
- `useBlends` / `fadeStyle`, once imported from `darkfussioon/extras`, → kit `useAlphaBlends(initial, { read: "target", onEnd })` / `fadeStyle(b, visible)`; nothing is imported from another skin's folder any more.
- `DigitosSeek`'s arithmetic → kit `seekDigits` (the "mode of the moment" bookkeeping stays local).
- Kept local: the clock `Cell`s and the playlist frame pieces.
- Checked in the browser: start-up fade of the unlit shell, EQ band / WOW / TruBass positions and fills against the old formulas, hover art on a band, a video slider drag and an arrow key (±a twentieth, onChange only), the video panel fade in / out with its end event, the Viss fade in and out; no console errors.
