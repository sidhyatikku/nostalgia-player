# Nostalgia Media Player

Classic Windows Media Player skins, rebuilt for the browser. Flip between skins — Half-Life 2, Halo 2, Xbox, World of Warcraft, Alienware and more — and play music through them, intro animations, sound effects and easter eggs included.

The successor to [music-player-skin](https://github.com/sidhyatikku/music-player-skin) ([music.sidhyatikku.com](https://music.sidhyatikku.com)), which did the same for the iPod, Nokia and Walkman.

## Status

All 60 skins are ported, each with its intros, sounds, side windows and easter eggs, plus an album window drawn in the skin's own art. New skins follow [docs/porting-a-skin.md](docs/porting-a-skin.md).

The home screen is a plain grid of skins with one in the spotlight. Move it with the arrow keys, the arrows under the grid, the mouse, touch or a game controller; picking the spotlit skin opens it with a shuffled song loaded, ready for Play.

The music library is the [record-company](https://github.com/sidhyatikku/record-company) collection (about 1,900 albums). Songs play as 30-second Deezer previews: opening an album fetches fresh preview links from Deezer's public API in the browser. Each skin's playlist browses artists, then albums, then songs, and its Shuffle button plays random songs from across the library. The audio runs through Web Audio, so visualizations react to the music and the equalizer, SRS WOW and balance change the sound.

## How it works

- `npm run skins:import <id>` (`scripts/skins/import-skin.mjs`) turns an original `.wmz` into web-ready assets (real transparency, sprite-sheet animations, button hit regions, slider value maps, sounds) and a typed manifest; `npm run skins:new <id>` scaffolds the port (meta, main window, album window, spec outline, registry entry). The whole process is in [docs/porting-a-skin.md](docs/porting-a-skin.md).
- `components/wmp/` reimplements WMP's skin elements in React: buttons, button groups, sliders, text, windows, sounds, preferences, timers, playlist, visualizer.
- `components/skins/<id>/` holds one hand-ported skin each, translated from the original layout and JScript.
- `contexts/player-context.tsx` gives skins a WMP-shaped player API over an `<audio>` element; `lib/deezer.ts` looks up preview links (JSONP, since the API sends no CORS headers); `components/wmp/audio-engine.ts` routes the sound through the equalizer and an analyser for the visualizations.
- `lib/library.json`, `public/album-info/` and `public/covers/` are built from record-company's `data/albums` by `npm run library:build [path/to/record-company]`.
- `components/skin-picker.tsx` is the home screen's skin grid. Its pictures never sit on a backdrop: `npm run previews:build` cuts solid backdrops out of the skins' previews, and `npm run previews:capture -- <id>` renders a skin whose preview is a promo card (both write `components/skins/previews.gen.ts`).
- Phones and tablets get **lite mode** (`lib/device.ts`): the same look, lighter to load and run. `npm run lite:build` (run before every `npm run build`) writes lossless WebP twins of the skins' PNGs (same pixels, about 40% smaller) and small home-screen thumbnails to `public/lite/`, plus a service worker (`public/lite-sw.js`) that serves the twins and caches skins for instant reopening. The visualizer draws at 30 fps and blur and shadows are skipped. Tablets held upright stack their windows like phones. Desktop browsers never get it unless asked with `?lite=1` (`?lite=0` turns it off).
- `components/wmp/library-browser.tsx` is the artist → album → song browser the playlists share.
- `docs/skin-specs/` has research notes for every skin, including its easter eggs.

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

`npm run build` produces a fully static site in `out/`.

## Tech

Next.js 16 (static export), React 19, TypeScript, Tailwind CSS 4.

## Credits

The original skins were created by TheSkinsFactory, Ed Averett / Averett Associates and Microsoft for Windows Media Player 7–10. All game, product and company names, logos, artwork and sounds belong to their respective owners (Microsoft, Bungie, Valve, Blizzard Entertainment, THQ / GSC Game World, NVIDIA, Alienware, Ubisoft). This is a non-commercial fan preservation project.

## License

Code is available under the GNU General Public License v3.0 (see `LICENSE`). Skin artwork and sounds are not covered by this license.
