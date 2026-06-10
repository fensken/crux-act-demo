import { chromium } from "playwright"

const log = (...a) => console.log(...a)
const errors = []
let browser

try {
  log("step: launching msedge")
  browser = await chromium.launch({ channel: "msedge", headless: true })
  const page = await browser.newPage()
  page.setDefaultTimeout(15000)

  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`)
  })

  log("step: goto /")
  await page.goto("http://localhost:3000/", { waitUntil: "domcontentloaded" })
  await page.waitForLoadState("load")

  log("step: locate user-menu trigger")
  const trigger = page.getByRole("button", { name: /shadcn/i })
  await trigger.waitFor({ state: "visible" })

  log("step: click trigger to open menu")
  await trigger.click()

  log("step: wait for 'Log out' menuitem")
  const logout = page.getByRole("menuitem", { name: /log out/i })
  let menuOpened = false
  try {
    await logout.waitFor({ state: "visible" })
    menuOpened = true
  } catch {
    menuOpened = false
  }

  log("RESULT menuOpened:", menuOpened)
  log("RESULT errorCount:", errors.length)
  errors.forEach((e) => log("  -", e))
  await browser.close()
  process.exit(menuOpened && errors.length === 0 ? 0 : 1)
} catch (err) {
  log("FATAL:", err?.message || String(err))
  errors.forEach((e) => log("  -", e))
  if (browser) await browser.close()
  process.exit(2)
}
