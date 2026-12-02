import type { Metadata } from "next";
import Link from "next/link";
import { NAV_BUTTON } from "@/components/nav-button";

// Any URL the site doesn't have (GitHub Pages serves this as 404.html).
export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center" style={{ background: "#1f1f1f" }}>
      <p className="text-5xl font-light tracking-widest text-white/80">404</p>
      <p className="max-w-sm text-sm text-white/60">This page doesn&rsquo;t exist. The skins are all on the home screen.</p>
      <Link href="/" className={`${NAV_BUTTON} !h-auto !w-auto px-5 py-2 text-sm text-white`}>
        All skins
      </Link>
    </main>
  );
}
