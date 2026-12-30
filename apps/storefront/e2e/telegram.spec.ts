import { createServer, type Server } from 'node:http'
import { expect, test } from '@playwright/test'
import {
  BACKEND,
  liqPayCallback,
  decodePayment,
  orderFor,
  resetStock,
  storeHeaders,
} from './helpers'

interface SentMessage {
  path: string
  chat_id: string
  text: string
  parse_mode?: string
}

const A = 'gbx-0001'
const messages: SentMessage[] = []
let failNext: string | null = null
let server: Server

/** Сервер замість Telegram. Повідомлення попередніх тестів теж можуть дійти сюди з черги. */
test.beforeAll(async () => {
  server = createServer((request, response) => {
    let body = ''
    request.on('data', (chunk: Buffer) => (body += chunk.toString('utf8')))
    request.on('end', () => {
      const message = { path: request.url ?? '', ...JSON.parse(body) } as SentMessage
      if (failNext && message.text.includes(failNext)) {
        failNext = null
        response.writeHead(502).end('bad gateway')
        return
      }
      messages.push(message)
      response.setHeader('content-type', 'application/json')
      response.end(JSON.stringify({ ok: true, result: {} }))
    })
  })
  await new Promise<void>((done, fail) => {
    server.once('error', fail)
    server.listen(3290, '127.0.0.1', done)
  })
})
test.afterAll(() => {
  server.closeAllConnections()
  server.close()
})
test.beforeEach(resetStock)

const about = (part: string) => messages.filter((message) => message.text.includes(part))
const waitFor = (part: string, count = 1, timeout = 10_000) =>
  expect.poll(() => about(part).length, { timeout }).toBe(count)

test('нове замовлення: клієнт, позиція й спосіб оплати', async ({ request }) => {
  const { id } = await orderFor(request, A, { customer_name: '<b>Іван</b>', note: 'після 18:00' })
  await waitFor(id)
  const [message] = about(id)
  expect(message).toMatchObject({ path: '/bote2e-bot/sendMessage', chat_id: '-100' })
  expect(message.parse_mode).toBeUndefined()
  for (const part of ['НОВЕ ЗАМОВЛЕННЯ', '<b>Іван</b>, +380671234567', 'GBX-0001', 'після 18:00'])
    expect(message.text).toContain(part)
})

test('про оплату повідомляє один раз, навіть якщо LiqPay повторює callback', async ({
  request,
}) => {
  const { id, payment } = await orderFor(request, A, { payment_method: 'online' })
  await waitFor(id)
  expect(about(id)[0].text).toContain('ще не оплачено')

  const amount = Number(decodePayment(payment!.data).amount)
  for (let i = 0; i < 3; i++)
    await liqPayCallback(request, { order_id: id, status: 'success', amount })
  await waitFor(id, 2)
  expect(about(id)[1].text).toContain('ОПЛАЧЕНО')

  // Черга обробляє по порядку: після цього замовлення повтори вже дійшли б
  await resetStock()
  const next = await orderFor(request, A)
  await waitFor(next.id)
  expect(about(id)).toHaveLength(2)
})

test('неправильна сума: потрібне рішення менеджера', async ({ request }) => {
  const { id } = await orderFor(request, A, { payment_method: 'online' })
  await waitFor(id)
  await liqPayCallback(request, { order_id: id, status: 'success', amount: 1 })
  await waitFor(id, 2)
  expect(about(id)[1].text).toContain('ПОТРІБНЕ РІШЕННЯ')
})

test('запис на заміну та звернення', async ({ request }) => {
  const services = await request.get(`${BACKEND}/store/services`, { headers: storeHeaders() })
  const [service] = ((await services.json()) as { services: Array<{ slug: string }> }).services
  const booking = await request.post(`${BACKEND}/store/services/${service.slug}/book`, {
    headers: storeHeaders(),
    data: {
      customer_name: 'Марія',
      customer_phone: '0670000001',
      preferred_date: '2099-03-05',
      vehicle_make: 'Skoda',
      vehicle_model: 'Octavia',
      vehicle_year: 2012,
      vehicle_vin: 'CAYC',
      engine_source: 'bring-own',
    },
  })
  expect(booking.status()).toBe(201)
  await waitFor('+380670000001')
  const [text] = about('+380670000001').map((message) => message.text)
  for (const part of ['05.03.2099', 'Skoda Octavia, 2012', 'CAYC', 'привезе свій'])
    expect(text).toContain(part)

  const lead = (data: Record<string, unknown>) =>
    request.post(`${BACKEND}/store/leads`, { headers: storeHeaders(), data })
  await lead({ type: 'callback', customer_phone: '0670000002' })
  await lead({ type: 'restock', customer_phone: '0670000003', product_handle: A })
  await waitFor('+380670000002')
  await waitFor('+380670000003')
  expect(about('+380670000002')[0].text).toContain('ЗВОРОТНИЙ ДЗВІНОК')
  expect(about('+380670000003')[0].text).toContain('GBX-0001')
})

test('збій Telegram: замовлення прийнято, повідомлення доходить повторно', async ({ request }) => {
  failNext = 'Повторна Спроба'
  const { id } = await orderFor(request, A, { customer_name: 'Повторна Спроба' })
  await waitFor(id, 1, 30_000)
  expect(failNext).toBeNull()
})
