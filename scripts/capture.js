import { chromium, webkit } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { matrix } from './matrix.js'
import { snapshot } from './snapshot.js'

const root = 'reports/screenshots'
mkdirSync(root, { recursive: true })
for (const engine of [chromium, webkit]) {
  const b = await engine.launch()
  for (const [width, height] of matrix) {
    if (engine === webkit && ![390, 1440].includes(width)) continue
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: width < 768,
      deviceScaleFactor: width === 390 ? 2 : 1,
      isMobile: width < 768,
    })
    const save = async (name, fullPage = false) => {
      await p.mouse.move(0, 0)
      await p.evaluate(() => document.fonts.ready)
      await p.screenshot({
        path: root + '/' + engine.name() + '-' + width + '-' + name + '.png',
        fullPage,
        scale: 'css',
      })
    }
    await p.goto('http://127.0.0.1:4173/')
    await p.locator('.food img').evaluate((img) => img.decode())
    await save('lv-hero')
    await save('lv-full', true)
    if ([390, 1440].includes(width)) {
      if (width === 390) {
        await p.locator('.toggle').click()
        await save('lv-nav')
        await p.keyboard.press('Escape')
      }
      await p.locator('button[lang=en]').first().click()
      await save('en-hero')
      await save('en-full', true)
      for (const id of snapshot.products.featuredOrder.slice(1)) {
        await p.locator('.controls button').last().click()
        await p.locator('[data-product="' + id + '"]').waitFor()
        await p.waitForFunction(() => getComputedStyle(document.querySelector('.food')).opacity === '1')
        await save('en-' + id)
      }
      await p.locator('.intro .primary').click()
      await p.locator('.filters button').last().click()
      await save('en-pasta')
    }
    await p.close()
  }
  await b.close()
}
