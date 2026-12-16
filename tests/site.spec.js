import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { snapshot, contact } from '../scripts/snapshot.js'
import { matrix } from '../scripts/matrix.js'
import { price, number } from '../src/data/format.js'

const { menu, products, lv, en } = snapshot
const next = '.controls button:last-child'
const prev = '.controls button:first-child'
const lang = (code) => '.languages button[lang="' + code + '"]'
const errors = new WeakMap()
test.beforeEach(async ({ page }) => {
  const issues = []
  errors.set(page, issues)
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('requestfailed', (r) => issues.push(r.url() + ' ' + r.failure()?.errorText))
  page.on('response', (r) => {
    if (r.status() >= 400) issues.push(r.url() + ' ' + r.status())
  })
  page.on('request', (r) => {
    if (r.url().startsWith('http') && !r.url().startsWith('http://127.0.0.1:4173/')) issues.push(r.url())
  })
})
test.afterEach(async ({ page }, info) => {
  const issues = errors.get(page)
  if (info.title.includes('injected')) return
  expect(issues).toEqual([])
})

async function start(page) {
  const response = await page.goto('/')
  await page.locator('h1').waitFor()
  await page.evaluate(() => document.fonts.ready)
  return response
}
async function synced(page, index, locale = 'lv', image = true) {
  const id = products.featuredOrder[index]
  const item = menu.items.find((i) => i.id === id)
  const details = page.locator('[data-product]')
  await expect(details).toHaveAttribute('data-product', id)
  await expect(details.locator('h2 span').first()).toHaveText(item.name)
  await expect(details.locator('h2 span').last()).toHaveText(price(item, locale))
  await expect(details.locator('p')).toHaveText(item.ingredients[locale].join(', '))
  await expect(page.locator('.count')).toHaveText(number(index + 1) + ' / 04')
  if (image) {
    const img = page.locator('.food img:not(.pending)')
    await expect(img).toHaveAttribute('src', new RegExp(id + '-concept'))
    await expect(img).toHaveAttribute('alt', new RegExp(item.name))
    await expect(img).toHaveJSProperty('naturalWidth', 600)
  }
}
test('privacy, initial requests, real contact channels and unclear hours', async ({ page }) => {
  const webps = []
  page.on('request', (r) => {
    if (r.url().includes('.webp')) webps.push(r.url())
  })
  const response = await start(page)
  expect(response.headers()['x-robots-tag']).toBe('noindex, nofollow')
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex,nofollow')
  await expect(page.locator('link[rel=canonical],script[type="application/ld+json"],form')).toHaveCount(
    0,
  )
  expect(webps).toHaveLength(1)
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv')
  await expect(page.locator('figcaption')).toContainText(lv.signature.imageNote)
  await expect(page.locator('footer')).toContainText(lv.footer.demo)
  await expect(page.locator('dl div').nth(1).locator('a')).toHaveAttribute('href', 'tel:+37122314281')
  const hrefs = await page
    .locator('a')
    .evaluateAll((nodes) => nodes.map((a) => a.getAttribute('href')).filter((x) => !x.startsWith('#')))
  expect([...new Set(hrefs)].sort()).toEqual(
    ['tel:' + contact.phone, contact.directions, contact.instagram, contact.facebook].sort(),
  )
})
test('motion, atomic commits, keyboard and wrap', async ({ page }) => {
  await start(page)
  await synced(page, 0)
  await page.evaluate(() => {
    window.changes = []
    new MutationObserver(() => {
      window.changes.push([
        document.querySelector('[data-product]').dataset.product,
        document.querySelector('.count').textContent,
        document.querySelector('.food img').alt,
        getComputedStyle(document.querySelector('.food')).opacity,
      ])
    }).observe(document.querySelector('[data-product]'), {
      attributes: true,
      attributeFilter: ['data-product'],
    })
  })
  const before = await page.locator('.plate').boundingBox()
  await page.focus(prev)
  await page.keyboard.press('Enter')
  await synced(page, 3)
  await expect(page.locator(prev)).toBeFocused()
  await expect(page.locator('.food')).toHaveCSS('opacity', '1')
  const changes = await page.evaluate(() => window.changes)
  expect(changes).toHaveLength(1)
  expect(changes[0].slice(0, 2)).toEqual(['caro-adriano', '04 / 04'])
  expect(changes[0][2]).toContain('Caro Adriano')
  // The observer runs after GSAP applies the first incoming frame.
  expect(+changes[0][3]).toBeLessThan(0.45)
  await page.keyboard.press('ArrowRight')
  await synced(page, 0)
  await page.keyboard.press('Space')
  await synced(page, 3)
  expect(await page.locator('.plate').boundingBox()).toEqual(before)
})
test('rapid input before and after the midpoint', async ({ page }) => {
  await start(page)
  await page.locator(next).click()
  await synced(page, 1)
  await page.evaluate(() => {
    for (const dir of [1, 1, 0, 1, 1, 0, 1, 0, 0])
      document.querySelectorAll('.controls button')[dir].click()
  })
  await synced(page, 2)
  await expect(page.locator('.food')).toHaveCSS('opacity', '1')
  await expect(page.locator('.food img')).toHaveCount(1)
})
test('slow decode cannot overwrite a later choice', async ({ page }) => {
  await page.addInitScript(() => {
    const decode = HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode = async function () {
      await decode.call(this)
      if (this.src.includes('prosciutto')) await new Promise((r) => (window.finishDecode = r))
    }
  })
  await start(page)
  await page.locator(next).click()
  await page.waitForFunction(() => window.finishDecode !== undefined)
  await synced(page, 0)
  await page.locator(next).click()
  await synced(page, 2)
  await page.evaluate(() => window.finishDecode())
  await expect(page.locator('.food')).toHaveCSS('opacity', '1')
  await synced(page, 2)
})
test('injected image loss preserves text and recovers', async ({ page }) => {
  await page.route('**/*prosciutto*.webp', (r) => r.abort())
  await start(page)
  await page.locator(next).click()
  await synced(page, 1, 'lv', false)
  await expect(page.locator('.food')).toContainText('Attēls nav pieejams')
  await expect(page.locator('figcaption')).toBeVisible()
  await page.locator(next).click()
  await synced(page, 2)
})
test('reduced motion is instant and preserves filter, language and section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.locator(next).click()
  await synced(page, 1)
  expect(await page.locator('.food').getAttribute('style')).toBeNull()
  await page.locator('.intro a').first().click()
  await expect(page.locator('.category li')).toHaveCount(15)
  await page.locator('.filters button').last().click()
  await page.locator(lang('en')).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator(next)).toHaveAccessibleName(en.signature.next)
  await expect(page.locator('#menu-title')).toBeInViewport()
  await expect(page.locator('.category li')).toHaveCount(7)
  await expect(page.locator('.filters button').last()).toHaveAttribute('aria-pressed', 'true')
  await synced(page, 1, 'en')
  await page.locator('.filters button').first().click()
  for (const i of menu.items) {
    const row = page.locator('li[data-id="' + i.id + '"]')
    await expect(row.locator('p')).toHaveText(i.ingredients.en.join(', '))
    await expect(row.locator('h4 span').last()).toHaveText(price(i, 'en'))
  }
  await page.locator(lang('lv')).click()
  await synced(page, 1)
})
test('mobile disclosure, focus return, outside click, swipe and rotation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await start(page)
  await page.focus('.toggle')
  await page.keyboard.press('Space')
  await expect(page.locator('nav a').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.toggle')).toBeFocused()
  await page.locator('.toggle').click()
  await page.locator('.scene').click()
  await expect(page.locator('nav')).toBeHidden()
  const touch = async (name, x, y) =>
    page.dispatchEvent('.scene', name, {
      touches: [{ identifier: 1, clientX: x, clientY: y }],
      changedTouches: [{ identifier: 1, clientX: x, clientY: y }],
    })
  await touch('touchstart', 280, 500)
  await touch('touchend', 200, 690)
  await touch('touchstart', 280, 500)
  await touch('touchend', 130, 510)
  await synced(page, 1)
  await page.locator('.toggle').click()
  await page.locator('nav a').first().click()
  await expect(page.locator('nav')).toBeHidden()
  await expect(page.locator('#menu-title')).toBeInViewport()
  for (const code of ['en', 'lv']) {
    await page.locator(lang(code)).click()
    await expect(page.locator('#menu-title')).toBeInViewport()
    await expect(page.locator('nav a').first()).toHaveAttribute('aria-current', 'location')
  }
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.category li')).toHaveCount(15)
  await synced(page, 1)
})
test('responsive matrix and active links', async ({ page }) => {
  await start(page)
  for (const [width, height] of matrix) {
    await page.setViewportSize({ width, height })
    await page.locator('.wordmark').click()
    await expect(page.locator('.intro .primary')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    const scene = await page.locator('.scene').boundingBox()
    const img = await page.locator('.food img').boundingBox()
    expect(img.x).toBeGreaterThan(scene.x + 0.07 * scene.width)
    expect(img.x + img.width).toBeLessThan(scene.x + 0.93 * scene.width)
    for (const id of ['menu', 'story', 'visit']) {
      if (width < 900) await page.locator('.toggle').click()
      const link = page.locator('nav a[href="#' + id + '"]')
      await link.click()
      await expect(page.locator('#' + id + '-title')).toBeInViewport()
      await expect(link).toHaveAttribute('aria-current', 'location', { timeout: 1200 })
      if (id === 'menu') {
        await page.locator('.filters button').nth(1).click()
        await expect(page.locator('.category li')).toHaveCount(8)
        await page.locator('.filters button').first().click()
      }
    }
  }
})
for (const width of [390, 1440])
  test('axe LV + EN at ' + width, async ({ page, browserName }) => {
    test.info().annotations.push({ type: 'axe', description: browserName })
    await page.setViewportSize({ width, height: 900 })
    await start(page)
    for (const locale of ['lv', 'en']) {
      await page.locator(lang(locale)).click()
      if (locale === 'en') {
        await page.locator(next).click()
        await synced(page, 1, 'en')
        await expect(page.locator('.food')).toHaveCSS('opacity', '1')
        if (width === 390) await page.locator('.toggle').click()
      }
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      expect(result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
    }
  })
test('initial injected hero failure and no motion module fallback', async ({ page }) => {
  await page.route('**/*buono-buono-concept*.webp', (r) => r.abort())
  await page.route('**/gsap-*.js', (r) => r.abort())
  await start(page)
  await synced(page, 0, 'lv', false)
  await expect(page.locator('.food')).toContainText('Attēls nav pieejams')
  await page.locator(next).click()
  await synced(page, 1)
  await expect(page.locator('.food')).toHaveCSS('opacity', '1')
})
test('keyboard skip and static fallback', async ({ page, browser }) => {
  await start(page)
  await page.focus('.skip')
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
  const staticPage = await browser.newPage({ javaScriptEnabled: false })
  await staticPage.goto('http://127.0.0.1:4173/')
  await expect(staticPage.locator('noscript a')).toHaveAttribute('href', 'tel:' + contact.phone)
  await expect(staticPage.locator('noscript p').nth(1)).toContainText(lv.menu.notice)
  await staticPage.close()
})
