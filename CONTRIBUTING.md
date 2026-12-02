# Contributing

Thanks for helping keep these skins alive. Bug fixes, new skin ports, research on how the originals behaved, and docs are all welcome.

## Getting set up

```bash
git clone https://github.com/sidhyatikku/nostalgia-player.git
cd nostalgia-player
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). See the [README](README.md#quick-start) for prerequisites and every script.

## Workflow

1. **Branch from `main`.** Use a short, descriptive name, e.g. `skin/winamp-classic`, `fix/halo-2-seek` or `docs/album-window`.
2. **Keep changes focused.** One skin, feature or fix per pull request.
3. **Write clear commits** in the imperative mood: "Port the Winamp Classic skin", not "Ported…".
4. **Open a pull request** using the template, with screenshots for anything visual.
5. **Add a line to the changelog** under [Unreleased](CHANGELOG.md#unreleased) for anything a visitor would notice.

Don't push to `main` directly: every push to `main` deploys the live site ([docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)).

## Porting a skin

New skins follow **[docs/porting-a-skin.md](docs/porting-a-skin.md)**:

```bash
npm run skins:import <id>   # after adding the .wmz to scripts/skins/skins.config.mjs
npm run skins:new <id>      # scaffold: meta, main window, album window, spec outline, registry entry
```

then research the original into `docs/skin-specs/<id>.md`, port it with the kit, build its album window ([docs/album-window.md](docs/album-window.md)), give it a home-screen picture with no backdrop (`npm run previews:build`), and run the checks.

- **Be faithful.** Port what the original's layout and script actually do, quirks included. Where the port has to differ (no video, no file dialog), say how and why in the spec's *Port notes*.
- **Follow the house rules** every skin shares: the main window stays centred, minimize does nothing, X goes home, nothing autoplays, links open in a new tab. They're listed in [porting-a-skin.md](docs/porting-a-skin.md#5-house-rules-how-skins-behave-in-this-app).
- **Only skins that were given away for free.** Credit the creator in `meta.ts` and the spec.

Want a skin ported but can't do it yourself? Open a [skin request](.github/ISSUE_TEMPLATE/skin_request.md).

## Code guidelines

- **TypeScript everywhere.** `npx tsc --noEmit -p .` must pass.
- **Kit first.** If a skin needs something WMP had that the kit lacks, add it to `components/wmp/` (backward compatibly) rather than a one-off helper, and note it in [docs/kit-migration.md](docs/kit-migration.md).
- **Generated files aren't edited by hand:** `components/skins/<id>/assets.gen.ts`, `components/skins/previews.gen.ts`, `lib/library.json`, `public/covers/`, `public/album-info/`, `public/lite/`, `public/lite-sw.js`. Change the script that writes them, then re-run it.
- **Desktop stays as it is.** Changes for phones and tablets go behind lite mode or touch: the `data-lite` / `data-touch` marks in CSS, `isLite()` / `isTouch()` in code (`lib/device.ts`).
- **Accessibility.** Skin controls are keyboard-reachable, labelled (tooltips double as labels), and show WMP's dotted focus rectangle (`wmp-focus`).
- **No new runtime dependencies** without a good reason: the site is static and every byte reaches phones.

## Pull request checklist

- [ ] `npx tsc --noEmit -p .` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds
- [ ] Checked in the browser on desktop, at phone width, and with `?lite=1`
- [ ] For a skin: every item in [porting-a-skin.md § Check it](docs/porting-a-skin.md#7-check-it), and its spec's *Port notes* filled in
- [ ] Screenshots attached for visual changes
- [ ] Docs and [CHANGELOG.md](CHANGELOG.md) updated if behaviour changed

## Reporting issues

Use the issue templates for [bug reports](.github/ISSUE_TEMPLATE/bug_report.md), [skin requests](.github/ISSUE_TEMPLATE/skin_request.md) and [feature requests](.github/ISSUE_TEMPLATE/feature_request.md).

## License

By contributing, you agree that your code is released under the project's [GPL-3.0 license](LICENSE). Skin artwork and sounds stay their creators' and owners'.
