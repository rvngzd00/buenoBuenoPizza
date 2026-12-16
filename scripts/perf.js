import { chromium } from '@playwright/test'
import { writeFileSync } from 'node:fs'

const browser = await chromium.launch()
const report = { browser: browser.version(), profiles: {} }
const profiles = [
  { name: 'desktop', width: 1440, height: 900, cpu: 1, latency: 20, mbps: 10 },
  { name: 'mobile', width: 390, height: 844, cpu: 4, latency: 150, mbps: 1.6 },
]
for (const profile of profiles) {
  const { name, width, height, cpu, latency, mbps } = profile
  const runs = []
  for (let n = 0; n < 3; n++) {
    const mobile = name === 'mobile'
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
      deviceScaleFactor: mobile ? 2 : 1,
    })
    const session = await page.context().newCDPSession(page)
    await session.send('Network.enable')
    await session.send('Network.setCacheDisabled', { cacheDisabled: true })
    await session.send('Emulation.setCPUThrottlingRate', { rate: cpu })
    await session.send('Network.emulateNetworkConditions', {
      offline: false,
      latency,
      downloadThroughput: mbps * 125000,
      uploadThroughput: mbps * 62500,
    })
    await page.addInitScript(() => {
      window.lab = { lcp: 0, cls: 0, longTasks: [] }
      function watch(type, fn) {
        new PerformanceObserver((list) => list.getEntries().forEach(fn)).observe({
          type,
          buffered: true,
        })
      }
      watch('largest-contentful-paint', (e) => {
        window.lab.lcp = e.startTime
        window.lab.element = e.element?.tagName
      })
      watch('layout-shift', (e) => {
        if (!e.hadRecentInput) window.lab.cls += e.value
      })
      watch('longtask', (e) => window.lab.longTasks.push([e.startTime, e.duration]))
    })
    await page.goto('http://127.0.0.1:4173/')
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(600)
    const result = await page.evaluate(() => {
      const waterfall = [
        ...performance.getEntriesByType('navigation'),
        ...performance.getEntriesByType('resource'),
      ].map((r) => [
        r.name.split('/').pop(),
        r.transferSize,
        Math.round(r.startTime),
        Math.round(r.responseEnd),
      ])
      return { ...window.lab, waterfall, bytes: waterfall.reduce((sum, r) => sum + r[1], 0) }
    })
    // Capture a short frame-time trace over a cold first interaction.
    await page.evaluate(() => {
      const start = performance.now()
      window.frames = []
      function record(t) {
        window.frames.push(+(t - start).toFixed(1))
        if (t - start < 2600) requestAnimationFrame(record)
      }
      window.lab.longTasks = []
      requestAnimationFrame(record)
      document.querySelector('.controls button:nth-child(2)').click()
    })
    await page.waitForFunction(
      () =>
        document.querySelector('[data-product]').dataset.product === 'prosciutto' &&
        getComputedStyle(document.querySelector('.food')).opacity === '1',
    )
    result.motion = await page.evaluate(() => ({
      frameTimes: window.frames,
      longTasks: window.lab.longTasks,
    }))
    runs.push(result)
    console.log(name, n + 1, result.lcp, result.cls, result.bytes, result.motion.longTasks)
    await page.close()
  }
  const median = (key) => runs.map((r) => r[key]).sort((a, b) => a - b)[1]
  report.profiles[name] = { profile, medianLCP: median('lcp'), medianCLS: median('cls'), runs }
}
await browser.close()
writeFileSync('reports/performance.json', JSON.stringify(report, null, 2) + '\n')
