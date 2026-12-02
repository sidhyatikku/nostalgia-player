// Phones and tablets: touch input and "lite" mode.
//
// Lite mode makes the site cheaper to run on phones and tablets: small WebP thumbnails on the
// home screen, a 30 fps visualizer, no blur or drop shadows, and no image prefetching. It looks
// the same; desktop browsers never get it unless asked. (The service worker that serves the
// skins' images as WebP, public/lite-sw.js, runs for everyone. Touch devices also open skins
// without their album and playlist windows: see isTouch().)
//
// It's on for touch-only devices (no mouse or trackpad). `?lite=1` / `?lite=0` turn it on or off
// on any device and are remembered. DEVICE_SCRIPT runs in the page's <head>, before anything is
// drawn, and marks <html data-touch data-lite>; CSS and code below read those marks.

const KEY = "nostalgia:lite"

/** Runs before first paint (app/layout.tsx): sets data-touch and data-lite on <html>. */
export const DEVICE_SCRIPT = `(function(){try{var d=document.documentElement,k=${JSON.stringify(KEY)},q=new URLSearchParams(location.search).get("lite");if(q==="1"||q==="0")localStorage.setItem(k,q);var s=localStorage.getItem(k),t=matchMedia("(pointer: coarse)").matches&&!matchMedia("(any-pointer: fine)").matches;if(t)d.dataset.touch="1";if(s==="1"||(s!=="0"&&t))d.dataset.lite="1"}catch(e){}})()`

const mark = (name: "touch" | "lite") => typeof document !== "undefined" && document.documentElement.dataset[name] === "1"

/** A touch-only device (phone, tablet). */
export const isTouch = () => mark("touch")

/** Lite mode is on (touch-only device, or `?lite=1`). */
export const isLite = () => mark("lite")

/** Lite mode was asked for with `?lite=1` (as opposed to on by default for touch devices). */
export const liteForced = () => {
  try {
    return localStorage.getItem(KEY) === "1"
  } catch {
    return false
  }
}
