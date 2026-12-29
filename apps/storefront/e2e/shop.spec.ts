import { expect, test, type Page } from '@playwright/test'
import {
  dbOrder,
  decodePayment,
  liqPayCallback,
  nextIp,
  reserveToken,
  resetStock,
  sql,
  stockStatus,
} from './helpers'

test.beforeAll(resetStock)
test.beforeEach(({ context }) => context.setExtraHTTPHeaders({ 'x-forwarded-for': nextIp() }))

/** Відкриває позицію з каталогу за інвентарним номером. */
async function openProduct(page: Page, handle: string): Promise<void> {
  await page.goto('/dviguny')
  await page.locator(`a[href$="${handle}"]`).first().click()
  await expect(page).toHaveURL(new RegExp(`${handle}$`))
}

async function checkout(page: Page, handle: string): Promise<void> {
  await openProduct(page, handle)
  await page.getByRole('button', { name: 'Додати в кошик' }).click()
  await page.getByRole('link', { name: 'Перейти до оформлення' }).click()
  await page.getByLabel('Ваше ім’я').fill('Олена')
  await page.getByLabel('Телефон', { exact: false }).first().fill('0671234567')
}

test('покупка через менеджера', async ({ page }) => {
  await checkout(page, 'eng-0002')
  await page.getByRole('radio', { name: /менеджер/i }).check()
  await page.locator('form button[type=submit]').click()
  await expect(page.getByRole('heading', { name: 'Замовлення прийнято' })).toBeVisible()
  expect(await stockStatus('eng-0002')).toBe('reserved')
})

test('онлайн-оплата: перехід на LiqPay і сторінка результату', async ({ page, request }) => {
  let form = ''
  await page.route('https://www.liqpay.ua/**', async (route) => {
    form = route.request().postData() ?? ''
    await route.fulfill({ contentType: 'text/html', body: '<h1>LiqPay</h1>' })
  })
  await checkout(page, 'eng-0003')
  await page.getByRole('radio', { name: /онлайн/i }).check()
  await page.locator('form button[type=submit]').click()
  await expect(page.getByRole('heading', { name: 'LiqPay' })).toBeVisible()

  const payment = decodePayment(new URLSearchParams(form).get('data') ?? '')
  const id = String(payment.order_id)
  await page.goto(`/zamovlennya/${id}`)
  await expect(page.getByRole('heading', { name: 'Очікуємо оплату' })).toBeVisible()

  await liqPayCallback(request, {
    order_id: id,
    status: 'success',
    amount: Number(payment.amount),
  })
  expect(await dbOrder(id)).toEqual({ status: 'confirmed', payment_status: 'paid' })
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Оплату отримано' })).toBeVisible()
})

test('позицію вже забрав інший покупець', async ({ page, request }) => {
  await openProduct(page, 'eng-0004')
  await reserveToken(request, 'eng-0004')
  await page.getByRole('button', { name: 'Додати в кошик' }).click()
  await expect(page.getByRole('button', { name: 'Додати в кошик' })).toBeHidden()
  await page.goto('/koshyk')
  await expect(page.getByRole('link', { name: /каталог/i }).last()).toBeVisible()
})

test('зворотний дзвінок зберігається', async ({ page }) => {
  await page.goto('/#callback')
  const section = page.locator('#callback')
  await section.getByLabel('Ваш телефон').fill('0501112233')
  await section.getByRole('button').click()
  await expect(section.getByRole('status')).toBeVisible()
  const rows = await sql<{ type: string }>(
    `select type from lead where customer_phone = '+380501112233'`
  )
  expect(rows).toEqual([{ type: 'callback' }])
})

for (const width of [390, 1360]) {
  test(`сторінки відкриваються без горизонтальної прокрутки, ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const path of ['/', '/dviguny', '/zamina-dviguna', '/garantiya', '/dostavka', '/koshyk']) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(200)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
  })
}
