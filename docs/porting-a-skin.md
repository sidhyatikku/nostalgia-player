# Porting a Windows Media Player skin

Every skin is hand-ported to React, but the boring parts are automated: an import script turns the original `.wmz` into web-ready assets plus a typed manifest, and a small kit in `components/wmp/` reimplements WMP's skin elements. Half-Life 2 (`components/skins/half-life-2/`) is the reference port.

## 1. Import the assets

1. Copy the original archive to `skins-src/<id>.wmz` (lowercase, dashes: `halo-2`, `world-of-warcraft`). The archives are gitignored (they're large), so keep your own copies to re-run an import.
2. Add an entry to `scripts/skins/skins.config.mjs`:

   ```js
   "halo-2": { wmz: "skins-src/halo-2.wmz", title: "Halo 2" },
   ```

   Set `key` if the skin's transparency color isn't `#FF00FF`, or use `extraKeys` for individual images that use a different key color.
3. Run the import:

   ```bash
   npm run skins:import halo-2
   ```

You get:

| Output | What it is |
|---|---|
| `public/skins/<id>/` | Images with color keys converted to real transparency. Animated GIFs become sprite sheets, and BMP/GIF stills become PNG. Sounds are converted to PCM WAV. |
| `components/skins/<id>/assets.gen.ts` | A typed manifest. Images are keyed by original lowercase file name, plus button hit regions, slider value maps and sounds with durations. |
| `skins-src/<id>/source/` | The skin's `.wms` and `.js` as UTF-8, to read while porting. |

The script prints the **unreferenced images** in the archive. Look at each one: they're often leftovers from a cut or hidden feature.

## 2. Read the skin

- `docs/skin-specs/<id>.md`: per-skin research notes covering views, state machines, animation timings, sound triggers, easter eggs and porting risks.
- `docs/wmp-engine-semantics.md`: how WMP itself behaves (z-order, hit testing, sliders, timers, text).
- `docs/skin-history.md`: release history, documented easter eggs and reference videos of the original skins running (watch them to match intro timing).
- `skins-src/<id>/source/*.wms` / `*.js`: the ground truth.

## 3. Port it

Create `components/skins/<id>/index.tsx` with a default export taking `SkinProps` (`components/skins/types.ts`). Split views into files as Half-Life 2 does.

| WMP | Kit |
|---|---|
| `<view>` (each floating window) | `SkinWindow` (`wmp/window.tsx`): draggable by painted pixels, with a `startResize` grip API |
| `<subview>` with `backgroundImage`, `alphaBlendTo`, `moveTo` | `Layer` (`fadeMs` / `moveMs` + `onEndFade` / `onEndMove`); `shaped` makes transparent pixels click-through |
| `<button>` | `ImageButton` (hover / down / disabled images, sticky `isDown`, up/down tooltips) |
| `<buttongroup>` + `mappingImage` | `ButtonGroup` with `map={M["x_map.png"]}`; each element is `{ color: "0000ff", onClick, tooltip }` |
| `<customSlider>` + `positionImage` | `CustomSlider` (film strip + grayscale value map) |
| `<slider>` | `Slider` (track + thumb, `borderSize`, vertical = min at bottom) |
| `<text>` (scrolling) | `SkinText` (sizes in points, stepping marquee, `shadow` for the two-TEXT emboss trick) |
| `<playlist>` | `PlaylistControl`: also the music library (album drop-down, track list) |
| `<effects>` | `Visualizer` + `useVisPreset()` (simulated; there is no audio data from YouTube) |
| `<equalizerSettings>` | `useEqualizer()` (state only, shared by all skins) |
| animated GIF background | `Picture` / `Layer img` (sprite player; change `key` to restart; `onImageEnd` fires on play-once animations) |
| `view.timerInterval` + `onTimer` | `useViewTimer(intervalMs, fn)` |
| `theme.loadPreference/savePreference` | `usePref(skinId, key, default)` / `useBoolPref` |
| `theme.playSound` | `useSkinSounds(assets.sounds, enabled)` |
| `onKeyPress` hotkeys | `useHotkeys(active, fn)` |
| `player.*` | `usePlayer()` (`contexts/player-context.tsx`) |
| minimize / close / "Return to Full Mode" | `windowManager` prop |

Porting rules learned on Half-Life 2:

- **Port state machines literally.** Copy the script's variables into a `useRef` and its function body statement by statement (see `toggleShutter` in `half-life-2/main-view.tsx`). Timing quirks are part of the skin.
- **Gate intros on `powered`.** Browsers block audio until the first click, so sound-bearing intros wait for it. The skin shows its "closed" state until then.
- **Put stills under animations.** Shutter GIFs end on a fully transparent frame and the "closed" still belongs underneath them, even when WMP's literal z-order says otherwise.
- **Coordinates are skin pixels.** The stage scales everything, so never convert units by hand.
- **`justification` without a width does nothing in WMP.** Place such text at its `left`.
- **Treat media as audio.** Skins auto-open their video window for video files; music plays here as audio, so leave video windows out unless a feature needs them.
- **Dead links** (2004 promo sites) go to their Internet Archive snapshot.
- Name the hidden behaviors in comments: they're the point of the project.

## 4. Register and test

Add the skin to `components/skins/registry.ts` (id, title, author, year, preview image, main window size, lazy import). Then run `npm run dev` and check:

- The intro after the first click, with sound, plus the whole open/close cycle of every shutter or drawer.
- Every button's hover glow and pressed state, and that clicks land inside each button's own shape.
- Transport, seek, volume and mute; hotkeys (most TheSkinsFactory skins use Winamp's Z/X/C/V/B).
- Each side window: open, close, drag, resize; reload to confirm it remembers what was open.
- Every easter egg listed in the skin's spec.
- A phone-width viewport (`compact` layout).
- `npx tsc --noEmit`, `npx eslint components contexts app` and `npm run build`.
