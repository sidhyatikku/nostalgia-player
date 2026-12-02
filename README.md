# Nostalgia Media Player

Classic Windows Media Player skins, rebuilt for the browser. Flip between skins — Half-Life 2, Halo 2, Xbox, World of Warcraft, Alienware and more — and play music through them, intro animations, sound effects and easter eggs included.

The successor to [music-player-skin](https://github.com/sidhyatikku/music-player-skin) ([music.sidhyatikku.com](https://music.sidhyatikku.com)), which did the same for the iPod, Nokia and Walkman.

## Status

Early work in progress. **Half-Life 2** is ported: the three-stage shutter intro and its sounds, the playlist (which doubles as the music library), equalizer, visualizations, and the hidden info gallery behind the lambda logo. The other skins are being ported one at a time; see [docs/porting-a-skin.md](docs/porting-a-skin.md).

Music comes from YouTube through a hidden player, so visualizations are simulated and the equalizer remembers its settings without changing the sound.

## How it works

- `scripts/skins/import-skin.mjs` turns an original `.wmz` into web-ready assets (real transparency, sprite-sheet animations, button hit regions, slider value maps, sounds) and a typed manifest.
- `components/wmp/` reimplements WMP's skin elements in React: buttons, button groups, sliders, text, windows, sounds, preferences, timers, playlist, visualizer.
- `components/skins/<id>/` holds one hand-ported skin each, translated from the original layout and JScript.
- `contexts/player-context.tsx` gives skins a WMP-shaped player API over the YouTube player.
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
