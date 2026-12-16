import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'

const browser = await chromium.launch()
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  })
  const session = await page.context().newCDPSession(page)
  const path = 'reports/touch'
  mkdirSync(path, { recursive: true })
  await page.goto('http://127.0.0.1:4173/')
  await page.evaluate(() => document.fonts.ready)
  async function swipe(id, dx, dy, tag) {
    const el = page.locator('#' + id + ' .scene')
    const rect = await el.boundingBox()
    const x = rect.x + rect.width / 2
    const y = rect.y + rect.height / 2
    async function touch(type, f) {
      const touchPoints = type === 'touchEnd' ? [] : [{ x: x + dx * f, y: y + dy * f, id: 1 }]
      await session.send('Input.dispatchTouchEvent', { type, touchPoints })
    }
    await touch('touchStart', 0)
    for (let i = 1; i <= 8; i++) await touch('touchMove', i / 8)
    if (tag) {
      assert.equal(await el.getAttribute('data-dragging'), 'true')
      await page.screenshot({ path: path + '/' + tag + '.png', scale: 'css' })
    }
    await touch('touchEnd', 1)
  }
  for (const [id, attr, before, after] of [
    ['home', 'product', 'buono-buono', 'prosciutto'],
    ['pasta', 'pasta', 'carbonara', 'alfredo'],
  ]) {
    await page.locator('#' + id).evaluate((el) => el.scrollIntoView())
    await page.locator('#' + id + ' .food img').evaluate((img) => img.decode())
    for (const [dx, target] of [
      [-130, after],
      [130, before],
    ]) {
      const y = await page.evaluate(() => scrollY)
      await swipe(id, dx, 2, id + (dx < 0 ? '-left' : '-right'))
      await page.locator('[data-' + attr + '="' + target + '"]').waitFor({ timeout: 4000 })
      await page.waitForFunction(
        (id) => getComputedStyle(document.querySelector('#' + id + ' .food')).opacity === '1',
        id,
      )
      assert.equal(await page.evaluate(() => scrollY), y)
      console.log(id, dx, target, 'ok')
    }
  }
  await page.locator('#home').evaluate((el) => el.scrollIntoView())
  await swipe('home', 5, -148)
  await page.waitForFunction(() => scrollY > 45, null, { timeout: 3000 })
  assert.equal(await page.locator('[data-product]').getAttribute('data-product'), 'buono-buono')
  console.log('Vertical pan scrolls without changing pizza')
} finally {
  await browser.close()
}
