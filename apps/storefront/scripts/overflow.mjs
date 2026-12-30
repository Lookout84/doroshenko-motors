// Пошук елементів, що виходять за межі viewport (причина горизонтального скролу).
import { chromium } from '@playwright/test'

const BASE_URL = process.env.SCREENSHOT_BASE_URL ?? 'http://localhost:3001'
const path = process.argv[2] ?? '/'
const width = Number(process.argv[3] ?? 390)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width, height: 900 } })
await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle' })

const offenders = await page.evaluate((viewportWidth) => {
  const result = []
  document.querySelectorAll('*').forEach((el) => {
    const rect = el.getBoundingClientRect()
    if (rect.right > viewportWidth + 0.5 && rect.width > 0) {
      result.push({
        tag: el.tagName.toLowerCase(),
        cls: (el.getAttribute('class') ?? '').slice(0, 120),
        text: (el.textContent ?? '').trim().slice(0, 40),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
      })
    }
  })
  return result.slice(0, 15)
}, width)

console.log(`viewport ${width}px, path ${path}`)
console.log(offenders)
await browser.close()
