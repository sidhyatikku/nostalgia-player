## Summary

<!-- What does this change, and why? For a skin port: which skin, and anything the port does differently from the original. -->

## Type of change

- [ ] New skin port
- [ ] Skin fix (faithfulness, a bug in a port)
- [ ] Feature
- [ ] Bug fix
- [ ] Phones / tablets / lite mode
- [ ] Docs
- [ ] Refactor or tooling

## Screenshots

<!-- Before / after for anything visual. For a skin: its main window, album window and home-screen tile. -->

## Checklist

- [ ] `npx tsc --noEmit -p .` passes
- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds
- [ ] Checked on desktop, at phone width, and with `?lite=1`
- [ ] For a skin: the checks in `docs/porting-a-skin.md` § Check it, and the spec's *Port notes* filled in
- [ ] Desktop unchanged, if this is a phone / tablet change
- [ ] `CHANGELOG.md` and docs updated, if behaviour changed
