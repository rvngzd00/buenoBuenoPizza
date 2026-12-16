import { defineConfig } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Headless Nightly on macOS still resolves an application support folder.
const firefoxOptions = {}
if (process.platform === 'darwin') {
  const home = join(tmpdir(), 'buono-playwright-firefox')
  mkdirSync(join(home, 'Library/Application Support/Firefox/Profiles'), { recursive: true })
  firefoxOptions.env = { ...process.env, HOME: home, CFFIXED_USER_HOME: home }
}
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  workers: 2,
  use: {
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://127.0.0.1:4173',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox', launchOptions: firefoxOptions } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
})
