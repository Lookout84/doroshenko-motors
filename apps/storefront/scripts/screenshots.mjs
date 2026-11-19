// Скриншоти сторінок у docs/impl/ для візуальної звірки з макетом.
// Використання: node scripts/screenshots.mjs home=/ catalog=/dviguny
import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'

const BASE_URL = process.env.SCREENSHOT_BASE_URL ?? 'http://localhost:3001'
const OUT_DIR = resolve(process.cwd(), '../../docs/impl')

const targets = process.argv.slice(2).map((arg) => {
  const separator = arg.indexOf('=')
  if (separator === -1) return { name: arg, path: '/' }
  return { name: arg.slice(0, separator), path: arg.slice(separator + 1) }
})

if (targets.length === 0) {
  console.error('Передайте пари slug=/path')
  process.exit(1)
}

await mkdir(OUT_DIR, { recursive: true })

const browser = await chromium.launch()
const viewports = [
  { suffix: 'mobile', width: 390, height: 844 },
  { suffix: 'desktop', width: 1360, height: 900 },
]

for (const target of targets) {
  for (const viewport of viewports) {
    const page = await browser.newPage({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1,
    })
    const url = `${BASE_URL}${target.path}`
    const response = await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForTimeout(400)
    const file = resolve(OUT_DIR, `${target.name}-${viewport.suffix}.png`)
    await page.screenshot({ path: file, fullPage: true })
    console.log(`${response?.status() ?? '???'} ${url} → ${file}`)
    await page.close()
  }
}

await browser.close()
