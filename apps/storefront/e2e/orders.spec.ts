import { expect, test } from '@playwright/test'
import {
  BACKEND,
  adminHeaders,
  dbOrder,
  decodePayment,
  liqPayCallback,
  orderFor,
  placeOrder,
  reserve,
  reserveToken,
  resetStock,
  runExpiration,
  sql,
  stockStatus,
  storeHeaders,
} from './helpers'

// Двигуни лишаємо браузерним тестам: вітрина кешує каталог на хвилину
const A = 'gbx-0001'
const B = 'gbx-0002'

const priceOf = async (handle: string): Promise<number> => {
  const [row] = await sql<{ amount: string }>(
    `select p.amount from price p
     join product_variant_price_set l on l.price_set_id = p.price_set_id
     join product_variant v on v.id = l.variant_id
     where v.sku = $1 and p.currency_code = 'uah'`,
    [handle.toUpperCase()]
  )
  return Number(row.amount)
}

test.beforeEach(resetStock)

test.describe('резерв', () => {
  test('з десяти одночасних покупців позицію отримує один', async ({ request }) => {
    const responses = await Promise.all(Array.from({ length: 10 }, () => reserve(request, A)))
    const statuses = responses.map((response) => response.status())
    expect(statuses.filter((status) => status === 200)).toHaveLength(1)
    expect(statuses.filter((status) => status === 409)).toHaveLength(9)
  })

  test('знімає лише власник токена', async ({ request }) => {
    const token = await reserveToken(request, A)
    const release = (value: string) =>
      request.delete(`${BACKEND}/store/catalog/${A}/reserve`, {
        headers: { ...storeHeaders(), 'x-reservation-token': value },
      })
    await release('чужий'.replace(/./g, 'x'))
    expect(await stockStatus(A)).toBe('reserved')
    await release(token)
    expect(await stockStatus(A)).toBe('available')
  })

  test('прострочений переходить до наступного покупця', async ({ request }) => {
    const oldToken = await reserveToken(request, A)
    await sql(`update stock_item set reserved_until = now() - interval '1 minute'
      where inventory_number = 'GBX-0001'`)
    await reserveToken(request, A)
    const late = await placeOrder(request, [{ handle: A, token: oldToken }])
    expect(late.status()).toBe(409)
  })
})

test.describe('замовлення через менеджера', () => {
  test('утримує позицію, а продає після підтвердження', async ({ request }) => {
    const { id, payment } = await orderFor(request, A)
    expect(payment).toBeNull()
    expect(await stockStatus(A)).toBe('reserved')
    expect(await dbOrder(id)).toEqual({ status: 'new', payment_status: 'pending' })

    const confirm = await request.post(`${BACKEND}/admin/purchase-orders/${id}/status`, {
      headers: await adminHeaders(request),
      data: { status: 'confirmed' },
    })
    expect(confirm.status()).toBe(200)
    expect(await stockStatus(A)).toBe('sold')
  })

  test('скасування повертає позицію в продаж', async ({ request }) => {
    const { id } = await orderFor(request, A)
    await request.post(`${BACKEND}/admin/purchase-orders/${id}/status`, {
      headers: await adminHeaders(request),
      data: { status: 'cancelled' },
    })
    expect(await stockStatus(A)).toBe('available')
    expect((await dbOrder(id)).status).toBe('cancelled')
  })

  test('статус не може змінити той, хто не увійшов в адмінку', async ({ request }) => {
    const { id } = await orderFor(request, A)
    const response = await request.post(`${BACKEND}/admin/purchase-orders/${id}/status`, {
      data: { status: 'confirmed' },
    })
    expect(response.status()).toBe(401)
    expect(await stockStatus(A)).toBe('reserved')
  })

  test('рахує суму з цін бекенду й додає доставку', async ({ request }) => {
    const items = [
      { handle: A, token: await reserveToken(request, A) },
      { handle: B, token: await reserveToken(request, B) },
    ]
    const response = await placeOrder(request, items, {
      delivery: { method: 'nova_poshta', city: 'Київ', branch: '1' },
      total_uah: 1,
    })
    const { order } = (await response.json()) as { order: { id: string } }
    const [row] = await sql<{ total_uah: number; delivery_cost_uah: number }>(
      'select total_uah, delivery_cost_uah from purchase_order where id = $1',
      [order.id]
    )
    expect(row.delivery_cost_uah).toBeGreaterThan(0)
    expect(row.total_uah).toBe((await priceOf(A)) + (await priceOf(B)) + row.delivery_cost_uah)
  })

  test('чужий токен: замовлення не створюється, інші позиції не чіпаємо', async ({ request }) => {
    const tokenA = await reserveToken(request, A)
    await reserveToken(request, B)
    const response = await placeOrder(request, [
      { handle: A, token: tokenA },
      { handle: B, token: 'stolen' },
    ])
    expect(response.status()).toBe(409)
    expect(((await response.json()) as { handle: string }).handle).toBe(B)
    expect(await sql('select id from purchase_order')).toHaveLength(0)
    // Позиція A лишилася за своїм покупцем
    expect((await placeOrder(request, [{ handle: A, token: tokenA }])).status()).toBe(201)
  })

  test('подвійне натискання створює одне замовлення', async ({ request }) => {
    const items = [{ handle: A, token: await reserveToken(request, A) }]
    const responses = await Promise.all([1, 2, 3].map(() => placeOrder(request, items)))
    expect(responses.map((response) => response.status()).sort()).toEqual([201, 409, 409])
  })
})

test.describe('оплата LiqPay', () => {
  const online = { payment_method: 'online' }
  const place = async (request: Parameters<typeof orderFor>[0]) => ({
    ...(await orderFor(request, A, online)),
    amount: (await priceOf(A)) / 100,
  })

  test('форма оплати містить номер і повну суму', async ({ request }) => {
    const { id, payment, amount } = await place(request)
    expect(payment).not.toBeNull()
    const data = decodePayment(payment!.data)
    expect(data).toMatchObject({ order_id: id, currency: 'UAH', amount: amount.toFixed(2) })
  })

  test('успішна оплата продає позицію; повтор і запізніла відмова нічого не змінюють', async ({
    request,
  }) => {
    const { id, amount } = await place(request)
    for (const status of ['success', 'success', 'failure']) {
      const response = await liqPayCallback(request, { order_id: id, status, amount })
      expect(response.status()).toBe(200)
    }
    expect(await dbOrder(id)).toEqual({ status: 'confirmed', payment_status: 'paid' })
    expect(await stockStatus(A)).toBe('sold')
  })

  test('підроблений підпис відхиляється', async ({ request }) => {
    const { id, amount } = await place(request)
    const payload = { order_id: id, status: 'success', amount }
    expect((await liqPayCallback(request, payload, 'fake')).status()).toBe(400)
    expect((await dbOrder(id)).payment_status).toBe('pending')
  })

  test('тестовий платіж не зараховується в бойовому режимі', async ({ request }) => {
    const { id, amount } = await place(request)
    await liqPayCallback(request, { order_id: id, status: 'sandbox', amount })
    expect(await dbOrder(id)).toEqual({ status: 'new', payment_status: 'pending' })
  })

  for (const [title, change] of [
    ['менша сума', { amount: 1 }],
    ['інша валюта', { currency: 'USD' }],
  ] as const) {
    test(`${title}: замовлення чекає менеджера, позиція не продана`, async ({ request }) => {
      const { id, amount } = await place(request)
      await liqPayCallback(request, {
        ...{ order_id: id, status: 'success', amount },
        ...change,
      })
      expect((await dbOrder(id)).status).toBe('attention')
      expect(await stockStatus(A)).toBe('reserved')
    })
  }

  test('після невдалої спроби можна оплатити ще раз', async ({ request }) => {
    const { id, amount } = await place(request)
    await liqPayCallback(request, { order_id: id, status: 'failure', amount })
    expect((await dbOrder(id)).payment_status).toBe('failed')
    const view = await request.get(`${BACKEND}/store/orders/${id}`, { headers: storeHeaders() })
    expect(((await view.json()) as { payment: unknown }).payment).not.toBeNull()
    await liqPayCallback(request, { order_id: id, status: 'success', amount })
    expect(await dbOrder(id)).toEqual({ status: 'confirmed', payment_status: 'paid' })
  })

  test('повернення коштів', async ({ request }) => {
    const { id, amount } = await place(request)
    await liqPayCallback(request, { order_id: id, status: 'success', amount })
    await liqPayCallback(request, { order_id: id, status: 'reversed', amount })
    await liqPayCallback(request, { order_id: id, status: 'success', amount })
    expect((await dbOrder(id)).payment_status).toBe('refunded')
  })

  test('неоплачене скасовується, а пізня оплата не продає чужу позицію', async ({ request }) => {
    const { id, amount } = await place(request)
    await sql(`update purchase_order set payment_expires_at = now() - interval '2 hours'`)
    await sql(`update stock_item set reserved_until = now() - interval '1 minute'
      where order_id is not null`)
    runExpiration()
    expect((await dbOrder(id)).status).toBe('cancelled')
    expect(await stockStatus(A)).toBe('available')

    await reserveToken(request, A)
    await liqPayCallback(request, { order_id: id, status: 'success', amount })
    expect(await dbOrder(id)).toEqual({ status: 'attention', payment_status: 'paid' })
    expect(await stockStatus(A)).toBe('reserved')
  })
})
