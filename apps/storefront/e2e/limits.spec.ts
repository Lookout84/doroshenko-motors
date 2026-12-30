import { expect, test, type APIRequestContext } from '@playwright/test'
import { BACKEND, nextIp, reserve, resetStock, sql, storeHeaders } from './helpers'

const LEAD_LIMIT = 10
const RESERVE_LIMIT = 15

const sendLead = (request: APIRequestContext, headers: Record<string, string>) =>
  request.post(`${BACKEND}/store/leads`, {
    headers,
    data: { type: 'callback', customer_phone: '0671234567' },
  })

test.beforeEach(resetStock)
test.afterAll(async () => {
  await sql('delete from lead')
})

test('бот не може резервувати без кінця, інші покупці не страждають', async ({ request }) => {
  const headers = storeHeaders()
  for (let i = 0; i < RESERVE_LIMIT; i += 1) {
    expect((await reserve(request, 'prt-0001', headers)).status()).not.toBe(429)
  }
  const blocked = await reserve(request, 'prt-0002', headers)
  expect(blocked.status()).toBe(429)
  expect(Number(blocked.headers()['retry-after'])).toBeGreaterThan(0)

  expect((await reserve(request, 'prt-0002')).status()).toBe(200)
})

test('підміна адреси без секрету вітрини не обходить ліміт', async ({ request }) => {
  const statuses: number[] = []
  for (let i = 0; i <= LEAD_LIMIT; i += 1) {
    const headers = { ...storeHeaders(nextIp()), 'x-storefront-secret': 'wrong' }
    statuses.push((await sendLead(request, headers)).status())
  }
  expect(statuses.at(-1)).toBe(429)
})

test('адреси однієї мережі IPv6 рахуються разом', async ({ request }) => {
  for (let i = 0; i < LEAD_LIMIT; i += 1) {
    const response = await sendLead(request, storeHeaders(`2001:db8:1:2::${i + 1}`))
    expect(response.status()).toBe(201)
  }
  expect((await sendLead(request, storeHeaders('2001:db8:1:2:ffff::1'))).status()).toBe(429)
  expect((await sendLead(request, storeHeaders('2001:db8:1:3::1'))).status()).toBe(201)
})

test('вітрина передає адресу клієнта, а не свою', async ({ request }) => {
  const viaStorefront = (ip: string) =>
    request.post('/api/leads', {
      headers: { 'x-forwarded-for': `1.1.1.1, ${ip}` },
      data: { type: 'callback', customer_phone: '0671234567' },
    })
  const ip = nextIp()
  for (let i = 0; i < LEAD_LIMIT; i += 1) expect((await viaStorefront(ip)).status()).toBe(201)
  expect((await viaStorefront(ip)).status()).toBe(429)
  expect((await viaStorefront(nextIp())).status()).toBe(201)
})
