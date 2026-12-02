// Ocean's local helpers moved to the kit:
// - MappedGroup: components/wmp/button-group ButtonGroup (showBackground defaults to false, so
//   the up image is painted only inside the buttons' mapped regions, as MappedGroup did).
// - SteelSlider: components/wmp/sliders WmpSlider with STEEL_SLIDER below.
// - CompactPlaylist: components/wmp/playlist MiniPlaylist (see drawers.tsx).
// - Label: components/wmp/skin-text WmpText with sizePt={8} (or its own size).
// - useMover (borrowed from headspace): components/wmp/motion useMover.

/**
 * This port's <slider>s: positions rounded from the left / top edge, centred by the plain
 * thumb's size, the background drawn once, and a disabled slider still takes the mouse (its
 * tooltip shows) while presses reach the window. Arrow keys use the kit's "commit" default
 * (± step, onChange then onCommit). A slider whose range can be empty also needs
 * `tabStop={max > min}`.
 */
export const STEEL_SLIDER = {
  snap: "start",
  thumbSize: "base",
  tiled: false,
  disabledPointer: "bubble",
} as const
