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
    const jump = (id) => p.locator('#' + id).evaluate((el) => el.scrollIntoView())
    await p.goto('http://127.0.0.1:4173/')
    await p.locator('#home .food img').evaluate((img) => img.decode())
    await save('lv-hero')
    // Bring lazy artwork into view first, then restore the top for full captures.
    await jump('pasta')
    await p.locator('#pasta .food img').evaluate((img) => img.decode())
    await save('lv-pasta-table')
    await jump('menu')
    await p.locator('.thumbnail img').first().waitFor()
    await p.locator('.thumbnail img').evaluateAll((nodes) =>
      Promise.all(
        nodes.map((img) => {
          img.loading = 'eager'
          return img.decode()
        }),
      ),
    )
    await jump('story')
    await p.locator('.story img').evaluate((img) => img.decode())
    await jump('home')
    await save('lv-full', true)
    await jump('menu')
    await save('lv-menu')
    await jump('home')
    if ([390, 1440].includes(width)) {
      if (width === 390) {
        await p.locator('.toggle').click()
        await save('lv-nav')
        await p.keyboard.press('Escape')
      }
      await p.locator('button[lang=ru]').click()
      await save('ru-hero')
      await jump('pasta')
      await p.locator('[data-choice="funghi-pasta"]').click()
      await p.locator('[data-pasta="funghi-pasta"]').waitFor()
      await p.waitForFunction(
        () => getComputedStyle(document.querySelector('#pasta .food')).opacity === '1',
      )
      await save('ru-pasta')
      await jump('menu')
      await save('ru-menu')
      await p.locator('.thumbnail').nth(1).click()
      await p.locator('dialog[open] img').evaluate((img) => img.decode())
      await save('ru-photo')
      await p.keyboard.press('Escape')
      await jump('home')
      await p.locator('button[lang=en]').first().click()
      await save('en-hero')
      await save('en-full', true)
      for (const id of snapshot.products.featuredOrder.slice(1)) {
        await p.locator('[data-choice="' + id + '"]').click()
        if (id === 'prosciutto' && engine === chromium) {
          await p.waitForFunction(
            () => +getComputedStyle(document.querySelector('.food')).opacity < 0.95,
          )
          await save('departure')
          await p.locator('[data-product="' + id + '"]').waitFor()
          await save('arrival')
        }
        await p.locator('[data-product="' + id + '"]').waitFor()
        await p.waitForFunction(
          () => getComputedStyle(document.querySelector('.food')).opacity === '1',
        )
        await save('en-' + id)
      }
      await p.locator('.intro .primary').click()
      await p.locator('.filters button').nth(2).click()
      await save('en-pasta')
      await p.locator('.filters button').first().click()
      await p.locator('.save').first().click()
      await p.locator('.dish-name').first().click()
      if (width === 390)
        await p
          .locator('.category')
          .first()
          .evaluate((el) => el.scrollIntoView())
      await save('en-index')
      await p.locator('.index button').filter({ hasText: 'arugula' }).click()
      await save('en-match')
      await p.locator('.filters button').last().click()
      await save('en-saved')
      await jump('story')
      await p.locator('.chapters button').last().click()
      await p.waitForTimeout(500)
      await save('en-story')
      await jump('visit')
      await save('en-visit')
      if (width === 390) {
        await p.setViewportSize({ width: 844, height: 390 })
        await jump('home')
        await save('en-landscape')
      }
    }
    await p.close()
  }
  await b.close()
}
