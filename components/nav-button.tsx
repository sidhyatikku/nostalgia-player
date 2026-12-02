// The round, frosted chevron buttons the app uses for its own navigation (the skin arrows on
// the stage and the arrows on the home screen), as on music-player-skin.

/** 32 px circles (42 px from the md breakpoint, 768 px). */
export const NAV_BUTTON =
  "flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm transition-all duration-300 hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 md:h-[42px] md:w-[42px]"

/** NAV_BUTTON's diameter at a viewport width. */
export const navButtonSize = (viewportWidth: number) => (viewportWidth >= 768 ? 42 : 32)

const PATH = {
  left: "m15 18-6-6 6-6",
  right: "m9 18 6-6-6-6",
  up: "m18 15-6-6-6 6",
  down: "m6 9 6 6 6-6",
} as const

/** Lucide-style chevron (the same paths as the icons music-player-skin used). `size` in px overrides the default 16 / 20. */
export function Chevron({ direction, size }: { direction: keyof typeof PATH; size?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={size ? "text-white" : "h-4 w-4 text-white md:h-5 md:w-5"}
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATH[direction]} />
    </svg>
  )
}
