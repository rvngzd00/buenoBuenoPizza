import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { snapshot, contact } from '../scripts/snapshot.js'
import { matrix } from '../scripts/matrix.js'
import { price } from '../src/data/format.js'

const { menu, products, lv } = snapshot
const next = '.controls button:nth-child(2)'
const prev = '.controls button:last-child'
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
    if (r.url().startsWith('http') && !r.url().startsWith('http://127.0.0.1:4173/'))
      issues.push(r.url())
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
  await expect(page.locator('.controls [aria-pressed=true]')).toHaveText(item.name)
  if (image) {
    const img = page.locator('#home .food img:not(.pending)')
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
  await expect(
    page.locator('link[rel=canonical],script[type="application/ld+json"],form'),
  ).toHaveCount(0)
  expect(webps.filter((src) => src.includes('-concept-'))).toHaveLength(1)
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv')
  await expect(page.locator('#disclosure')).toContainText('MI ilustrācijas')
  await expect(page.locator('footer')).toContainText(lv.footer.demo)
  await expect(page.locator('dl div').nth(1).locator('a')).toHaveAttribute(
    'href',
    'tel:+37122314281',
  )
  const hrefs = await page
    .locator('a')
    .evaluateAll((nodes) =>
      nodes.map((a) => a.getAttribute('href')).filter((x) => !x.startsWith('#')),
    )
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
        document.querySelector('.controls [aria-pressed=true]').textContent,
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
  await expect(page.locator('#home .food')).toHaveCSS('opacity', '1')
  const changes = await page.evaluate(() => window.changes)
  expect(changes).toHaveLength(1)
  expect(changes[0].slice(0, 2)).toEqual(['caro-adriano', 'Caro Adriano'])
  expect(changes[0][2]).toContain('Caro Adriano')
  // The observer runs after GSAP applies the first incoming frame.
  expect(+changes[0][3]).toBeLessThan(0.45)
  await page.keyboard.press('ArrowRight')
  await synced(page, 0)
  await page.focus(prev)
  await page.keyboard.press('Space')
  await synced(page, 3)
  expect(await page.locator('.plate').boundingBox()).toEqual(before)
})
test('rapid input before and after the midpoint', async ({ page }) => {
  await start(page)
  await page.locator(next).click()
  await synced(page, 1)
  await page.evaluate(() => {
    for (const dir of [3, 1, 0, 2, 1, 0, 1, 0, 2])
      document.querySelectorAll('.controls button')[dir].click()
  })
  await synced(page, 2)
  await expect(page.locator('#home .food')).toHaveCSS('opacity', '1')
  await expect(page.locator('#home .food img')).toHaveCount(1)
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
  await page.locator('.controls button').nth(2).click()
  await synced(page, 2)
  await page.evaluate(() => window.finishDecode())
  await expect(page.locator('#home .food')).toHaveCSS('opacity', '1')
  await synced(page, 2)
})
test('injected image loss preserves text and recovers', async ({ page }) => {
  await page.route('**/*prosciutto*.webp', (r) => r.abort())
  await start(page)
  await page.locator(next).click()
  await synced(page, 1, 'lv', false)
  await expect(page.locator('#home .food')).toContainText('Attēls nav pieejams')
  await expect(page.locator('#disclosure')).toBeVisible()
  await page.locator('.controls button').nth(2).click()
  await synced(page, 2)
})
test('reduced motion is instant and preserves filter, language and section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.locator(next).click()
  await synced(page, 1)
  expect(await page.locator('#home .food').getAttribute('style')).toBeNull()
  await page.locator('.intro .primary').click()
  await expect(page.locator('.category li')).toHaveCount(15)
  await page.locator('.filters button').nth(2).click()
  await page.locator(lang('en')).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator(next)).toHaveAccessibleName('Prosciutto')
  await expect(page.locator('#menu-title')).toBeInViewport()
  await expect(page.locator('.category li')).toHaveCount(7)
  await expect(page.locator('.filters button').nth(2)).toHaveAttribute('aria-pressed', 'true')
  await synced(page, 1, 'en')
  await page.locator('.filters button').first().click()
  for (const i of menu.items) {
    const row = page.locator('li[data-id="' + i.id + '"]')
    await expect(row.locator('.recipe p')).toHaveText(i.ingredients.en.join(', '))
    await expect(row.locator('h4 span').last()).toHaveText(price(i, 'en'))
  }
  await page.locator(lang('lv')).click()
  await synced(page, 1)
})
test.describe('touch device', () => {
  test.use({ hasTouch: true })
  test('mobile disclosure, focus return, outside click, swipe and rotation', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await start(page)
    await page.focus('.toggle')
    await page.keyboard.press('Space')
    await expect(page.locator('nav a').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('.toggle')).toBeFocused()
    await page.locator('.toggle').click()
    await page.mouse.click(100, 510)
    await expect(page.locator('nav')).toBeHidden()
    const stage = await page.locator('#home .scene').boundingBox()
    const drag = async (dx, dy) => {
      const x = stage.x + stage.width / 2,
        y = stage.y + stage.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 5 })
      await page.mouse.up()
    }
    await drag(30, 120)
    await drag(-130, 10)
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
})
test('responsive matrix and active links', async ({ page }) => {
  test.slow()
  await start(page)
  for (const [width, height] of matrix) {
    await page.setViewportSize({ width, height })
    await page.locator('.wordmark').click()
    await expect(page.locator('.intro .primary')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    )
    const scene = await page.locator('#home .scene').boundingBox()
    const img = await page.locator('#home .food img').boundingBox()
    expect(img.x).toBeGreaterThan(scene.x + 0.07 * scene.width)
    expect(img.x + img.width).toBeLessThan(scene.x + 0.93 * scene.width)
    for (const id of ['menu', 'pasta', 'story', 'visit']) {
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
    for (const locale of ['lv', 'ru', 'en']) {
      await page.locator(lang(locale)).click()
      if (locale === 'en') {
        await page.locator(next).click()
        await synced(page, 1, 'en')
        await expect(page.locator('#home .food')).toHaveCSS('opacity', '1')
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
  await expect(page.locator('#home .food')).toContainText('Attēls nav pieejams')
  await page.locator(next).click()
  await synced(page, 1)
  await expect(page.locator('#home .food')).toHaveCSS('opacity', '1')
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
test('direct choices, contact response, stationary plate and resizing', async ({ page }) => {
  await start(page)
  const scene = page.locator('#home .scene')
  const plate = page.locator('.plate')
  const rect = await plate.boundingBox()
  await scene.hover({ position: { x: 140, y: 180 } })
  await expect.poll(() => scene.evaluate((el) => el.style.getPropertyValue('--dx'))).not.toBe('')
  await page.mouse.move(1, 1)
  for (const index of [1, 3, 2, 0]) {
    await page.locator('.controls button').nth(index).click()
    await expect
      .poll(() => page.locator('#home .contact').evaluate((el) => +getComputedStyle(el).opacity))
      .toBeLessThan(1)
    await synced(page, index)
    await expect(page.locator('#home .food')).toHaveCSS('opacity', '1')
    expect(await plate.boundingBox()).toEqual(rect)
    const img = await page.locator('#home .food img').boundingBox()
    await expect(page.locator('#home .food')).toHaveCSS('transform', 'none')
    expect(Math.abs(img.x + img.width / 2 - rect.x - rect.width / 2)).toBeLessThan(1)
    expect(img.width / rect.width).toBeCloseTo(0.84 / 0.886, 2)
  }
  await page.locator(next).click()
  await page.setViewportSize({ width: 430, height: 932 })
  await synced(page, 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('#home .depth')).toHaveCSS('translate', 'none')
})

test('ingredient matching, bilingual search, save and story', async ({ page }) => {
  await start(page)
  await page.locator('nav a[href="#menu"]').click()
  const dish = page.locator('li[data-id=burrata]')
  await dish.locator('.dish-name').focus()
  await expect(page.locator('.index h3')).toHaveText('Burrata')
  await page.keyboard.press('Enter')
  await expect(page.locator('.index button').first()).toBeFocused()
  await page.locator('.index button').filter({ hasText: 'rukola' }).click()
  await expect(page.locator('.category li')).toHaveCount(2)
  await expect(page.locator('mark')).toHaveCount(2)
  await dish.locator('.save').click()
  await page.locator(lang('en')).click()
  await expect(page.locator('.match')).toContainText('arugula')
  await page.locator('.filters button').last().click()
  await expect(page.locator('.category li')).toHaveCount(1)
  await dish.locator('.save').click()
  await expect(page.locator('.empty')).toBeVisible()
  await page.locator('.empty button').click()
  await page.getByRole('searchbox').fill('pistacijas')
  await expect(page.locator('.category li')).toHaveCount(1)
  await expect(page.locator('.category .dish-name')).toHaveText('Buono Buono')
  await page.locator('nav a[href="#story"]').click()
  await page.locator('.chapters button').last().click()
  await expect(page.locator('#story [role=status]')).toContainText('wood-fired oven')
  await page.locator('nav a[href="#visit"]').click()
  await expect(page.locator('#visit .primary')).toHaveAttribute('href', contact.directions)
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          window.copied = text
        },
      },
    }),
  )
  await page.locator('button.copy').click()
  await expect(page.locator('button.copy')).toContainText('Address copied')
  expect(await page.evaluate(() => window.copied)).toEqual(contact.address)
})

test('touch choices, inline ingredients and landscape reflow', async ({ browser }) => {
  const p = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  await p.goto('http://127.0.0.1:4173/')
  for (const index of [2, 3, 1, 0]) {
    await p.locator('.controls button').nth(index).tap()
    await synced(p, index)
  }
  await p.locator('.intro .primary').tap()
  await p.locator('.dish-name').first().tap()
  await p.locator('.inline-index button').filter({ hasText: 'rukola' }).tap()
  await expect(p.locator('.category li')).toHaveCount(2)
  await p.setViewportSize({ width: 844, height: 390 })
  expect(await p.evaluate(() => document.documentElement.scrollWidth)).toBe(844)
  await p.close()
})
test('reverses an interrupted departure without a stale commit', async ({ page }) => {
  await start(page)
  await page.locator(next).click()
  await page.waitForFunction(
    () => +getComputedStyle(document.querySelector('.food')).opacity < 0.95,
  )
  await page.evaluate(() => {
    document.querySelectorAll('.controls button')[2].click()
  })
  await synced(page, 2)
  await expect(page.locator('#home .food')).toHaveCSS('opacity', '1')
  await expect(page.locator('#home .contact')).toHaveCSS('opacity', '1')
  await expect(page.locator('#home .food img')).toHaveCount(1)
})
test('phone and desktop ingredient paths, localization and tablet focus', async ({ page }) => {
  await start(page)
  for (const [width, height] of [
    [320, 740],
    [768, 1024],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    await page.locator('#menu').evaluate((el) => el.scrollIntoView())
    await page.locator(lang('lv')).click()
    for (const i of menu.items) {
      const row = page.locator('li[data-id="' + i.id + '"]')
      await expect(row.locator('.recipe p')).toHaveText(i.ingredients.lv.join(', '))
      await expect(row.locator('h4 span').last()).toHaveText(price(i, 'lv'))
    }
    await page.locator('.dish-name').nth(3).click()
    await expect(page.locator('.index h3')).toHaveText('Burrata')
    await page.locator(lang('en')).click()
    await expect(page.locator('.index button')).toHaveCount(7)
    await expect(page.locator('.index')).toContainText('arugula')
    await page.locator('.filters button').first().click()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})

test('mouse drags left and right on both tables, including outside release', async ({ page }) => {
  await start(page)
  for (const [section, attribute, initial, nextId, previous] of [
    ['home', 'product', 'buono-buono', 'prosciutto', 'caro-adriano'],
    ['pasta', 'pasta', 'carbonara', 'alfredo', 'pancheta-e-pera'],
  ]) {
    const area = page.locator('#' + section)
    await area.evaluate((el) => el.scrollIntoView())
    const scene = area.locator('.scene')
    const box = await scene.boundingBox()
    const drag = async (dx) => {
      const x = box.x + box.width / 2,
        y = box.y + box.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y, { steps: 5 })
      await expect(scene).toHaveAttribute('data-dragging', 'true')
      await page.mouse.up()
      await expect(scene).not.toHaveAttribute('data-dragging')
    }
    for (const [dx, id] of [
      [15, initial],
      [-box.width * 0.57, nextId],
      [150, initial],
      [150, previous],
    ]) {
      await drag(dx)
      await expect(area.locator('[data-' + attribute + ']')).toHaveAttribute(
        'data-' + attribute,
        id,
      )
      await expect(area.locator('.food')).toHaveCSS('opacity', '1')
      await expect(area.locator('.food img')).toHaveAttribute('src', new RegExp(id))
    }
  }
})

test('translated pasta, menu photos and accessible image dialog', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  await page.locator(lang('ru')).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
  await expect(page.locator('#menu-title')).toHaveText('Меню')
  await page.locator('nav [href="#pasta"]').click()
  for (const dish of menu.items.filter((i) => i.category === 'pasta')) {
    await page.locator('[data-choice="' + dish.id + '"]').click()
    await expect(page.locator('[data-pasta]')).toHaveAttribute('data-pasta', dish.id)
    await expect(page.locator('#pasta .food img')).toHaveAttribute('src', new RegExp(dish.id))
    await expect(page.locator('.pasta-info h3 span').last()).toHaveText(price(dish, 'ru'))
    await expect(page.locator('.pasta-info p')).toHaveText(/[а-я]/)
  }
  await page.locator('[data-choice="carbonara"]').focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('[data-pasta]')).toHaveAttribute('data-pasta', 'alfredo')
  await page.locator('nav [href="#menu"]').click()
  await expect(page.locator('.thumbnail img')).toHaveCount(15)
  for (const dish of menu.items) {
    const thumb = page.locator('[data-id="' + dish.id + '"] .thumbnail')
    await thumb.focus()
    await page.keyboard.press('Enter')
    const modal = page.locator('dialog[open]')
    await expect(modal.locator('.close-photo')).toBeFocused()
    await expect(modal.locator('img')).toHaveAttribute('src', new RegExp(dish.id))
    await expect(modal.locator('img')).toHaveJSProperty('naturalWidth', 600)
    await expect(modal.locator('.ingredients')).toHaveText(/[а-я]/)
    await expect(thumb.locator('img')).toHaveJSProperty('naturalWidth', 128)
    await page.keyboard.press('Escape')
    await expect(thumb).toBeFocused()
  }
  await page.getByRole('searchbox').fill('фисташки')
  await expect(page.locator('.category li')).toHaveCount(1)
  await page.locator(lang('lv')).click()
  await expect(page.locator('[data-pasta]')).toHaveAttribute('data-pasta', 'alfredo')
  await expect(page.locator('.category li')).toHaveCount(1)
})
