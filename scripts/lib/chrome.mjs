/**
 * Headless Chrome over the DevTools protocol, for scripts that photograph the site
 * (scripts/capture-previews.mjs, scripts/capture-screenshots.mjs). No Puppeteer: Node's built-in
 * WebSocket talks to Chrome directly. Set CHROME to use another Chrome or Chromium binary.
 *
 *   const chrome = await launchChrome()
 *   const page = await chrome.newPage({ width: 1440, height: 900 })
 *   await page.goto("http://localhost:3100/")
 *   const png = await page.screenshot()
 *   await chrome.close()
 */

import { spawn } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const DEFAULT_CHROME = {
  darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  linux: "google-chrome",
  win32: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
}

export async function launchChrome() {
  const binary = process.env.CHROME ?? DEFAULT_CHROME[process.platform] ?? "google-chrome"
  const profile = mkdtempSync(path.join(tmpdir(), "nostalgia-chrome-"))
  const proc = spawn(binary, [
    "--headless=new",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "--hide-scrollbars",
    "--mute-audio",
    "--autoplay-policy=user-gesture-required",
    "about:blank",
  ])
  const endpoint = await new Promise((resolve, reject) => {
    let log = ""
    proc.stderr.on("data", (d) => {
      log += d
      const m = log.match(/DevTools listening on (ws:\/\/\S+)/)
      if (m) resolve(m[1])
    })
    proc.on("error", (e) => reject(new Error(`Couldn't start Chrome (${binary}): ${e.message}. Set CHROME to its path.`)))
    proc.on("exit", () => reject(new Error(`Chrome exited:\n${log}`)))
  })

  const ws = new WebSocket(endpoint)
  await new Promise((r) => ws.addEventListener("open", r, { once: true }))
  let nextId = 0
  const pending = new Map()
  ws.addEventListener("message", (e) => {
    const msg = JSON.parse(e.data)
    const p = pending.get(msg.id)
    if (!p) return
    pending.delete(msg.id)
    if (msg.error) p.reject(new Error(msg.error.message))
    else p.resolve(msg.result)
  })
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      const id = ++nextId
      pending.set(id, { resolve, reject })
      ws.send(JSON.stringify({ id, method, params, sessionId }))
    })

  return {
    /**
     * A new tab at this size. `mobile` emulates a phone (touch, coarse pointer, mobile viewport);
     * `transparent` paints nothing behind the page.
     */
    async newPage({ width, height, scale = 1, mobile = false, transparent = false }) {
      const { targetId } = await send("Target.createTarget", { url: "about:blank" })
      const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true })
      const run = (method, params) => send(method, params, sessionId)
      await run("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile })
      if (mobile) await run("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 })
      if (transparent) await run("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } })

      const page = {
        run,
        async evaluate(expression) {
          const { result, exceptionDetails } = await run("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })
          if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
          return result.value
        },
        goto: (url) => run("Page.navigate", { url }),
        /** Waits until `expression` is truthy in the page. */
        async waitFor(expression, timeout = 90_000) {
          const start = Date.now()
          while (!(await page.evaluate(expression).catch(() => false))) {
            if (Date.now() - start > timeout) throw new Error(`Timed out waiting for ${expression}`)
            await sleep(400)
          }
        },
        /** A click (a tap, on a mobile page) at viewport coordinates. */
        async click(x, y) {
          if (mobile) {
            await run("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] })
            await run("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
            return
          }
          for (const type of ["mousePressed", "mouseReleased"])
            await run("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 })
        },
        async key(key, code = key, keyCode = 0) {
          for (const type of ["keyDown", "keyUp"]) await run("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: keyCode })
        },
        /** Adds a <style> to the page. */
        addStyle: (css) => page.evaluate(`(() => { const s = document.createElement("style"); s.textContent = ${JSON.stringify(css)}; document.head.append(s) })()`),
        /** A PNG of the viewport, as a Buffer. */
        async screenshot() {
          const { data } = await run("Page.captureScreenshot", { format: "png" })
          return Buffer.from(data, "base64")
        },
        close: () => send("Target.closeTarget", { targetId }),
      }
      return page
    },
    async close() {
      ws.close()
      proc.kill()
      await sleep(300)
      rmSync(profile, { recursive: true, force: true })
    },
  }
}
