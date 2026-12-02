# The album window

Every skin has an **Album** window. It shows the playing album's details and cover art from the [record-company](https://github.com/sidhyatikku/record-company) collection, inside the skin's own chrome, so it looks like it shipped with the skin. The original skins had no such window: it is an addition, made to match.

Reference implementation: **Half-Life 2**.

- [`components/skins/half-life-2/index.tsx`](../components/skins/half-life-2/index.tsx) has the open state (`useAlbumWindow()`), the placement and the phone order.
- [`side-views.tsx`](../components/skins/half-life-2/side-views.tsx) `AlbumView` reuses the frame and maps the button strip.
- [`main-view.tsx`](../components/skins/half-life-2/main-view.tsx) toggles the window when the now-playing title is clicked.

## The kit

[`components/wmp/album-info.tsx`](../components/wmp/album-info.tsx):

```tsx
<AlbumInfoPanel w={w} h={h} page={page} onPage={setPage} look={look} />
```

- **Pages.**
  - `"info"` is the default. It shows the cover, title, artist, year, type, length, rating, genres, the description, release and edition, links, and the artist's other albums (click one to play it).
  - `"art"` is the cover zoomed to fill the window.
  - Clicking the cover switches between them. Keep `page` in the window (`useState<AlbumPage>("info")`) so the skin's own buttons can flip it too.
- **`look`.** It takes these fields:
  - `background`
  - `color` (body text)
  - `accent` (title, stars, links)
  - `muted?` (labels, secondary text)
  - `border?` (dividers, chips)
  - `font?`
  - `sizePt?`
  - `titleFont?`

  Take them from the skin's own palette, usually the `look` its `PlaylistControl` already uses.
- **What it handles for you:** loading (`public/album-info/<id>.json`), scrolling, links that open in a new tab, a missing cover, and nothing playing.
- **Square.** The panel keeps itself 1:1, so the zoomed cover fills it. It resizes its window (through `WindowContext`) by the difference, so pass it a `w` / `h` that follow the window's size.
- **Placement is the stage's job.** Label the window `"Album"` (`ALBUM_WINDOW_LABEL`). The stage then keeps it clear of the skin:
  1. its own spot if clear;
  2. otherwise below or above the main window, or above or below a side window;
  3. otherwise it shows the skin smaller until there's room.

  Dragging it takes it out of that layout.

## Rules for each skin

1. **Chrome from the skin's own art.**
   - Reuse the frame of one of the skin's existing side windows: playlist, equalizer, visualization or info. That means its slices, title bar and buttons. Copy its frame code, or pull a local `Frame` out within the skin.
   - A skin with only one window builds a frame from its own images: borders, background tiles, panel art.
   - Only if nothing fits, use a CSS frame whose colours, borders, corner radius and fonts are sampled from the skin's art.
2. **Buttons.**
   - Give it a close button in the skin's style, which calls `setAlbum(false)`.
   - Where a button strip offers more, one button can flip between info and art.
   - Reuse existing button art, such as another window's close button.
3. **Open state.** Use `const [album, setAlbum] = useAlbumWindow()` from the kit. It is one setting for every skin, open by default on desktop and closed by default on phones and tablets (where it would cover the skin), and remembered. The library's **View Album** button (in every playlist's browse bar) flips it too, and opens it on the album being browsed.
4. **Placement.**
   - Put it beside the main window, covering neither the main window nor the windows that are open by default (usually the playlist).
   - Size it at about 300–400 × 260–320 skin pixels, resizable where the frame supports it (`minW` / `minH`).
   - Use the skin's `place()` / compact helpers.
   - On phones (`compact`), follow the skin's one-side-window-at-a-time rule and list `"album"` first, before the playlist. Closing the album window then brings the playlist back, and View Album swaps them again. Where opening another side window closes the others, it also calls `setAlbum(false)`.
5. **Reopening.**
   - Clicking the main window's now-playing title toggles the window, with the tooltip "Show Album Info" / "Hide Album Info". Remove `passThrough` from that text; dragging still works from the rest of the window.
   - With no such text, use the most natural spot (a display or artwork area) and say which in the port notes.
6. **Nothing else changes.**
   - Keep the original behaviour as it is.
   - Shared code stays untouched: `components/wmp/*`, `contexts/*`, `lib/*`, `components/stage.tsx` and other skins. If the kit lacks something, work around it inside the skin and note it.
7. **Port notes.** Add one line to `docs/skin-specs/<id>.md` under Port notes: `Album window: <frame source>, <position>, opened by <…>.`

## Checks

- `npx tsc --noEmit -p .` is clean.
- `npx eslint components/skins/<id>` is clean.
