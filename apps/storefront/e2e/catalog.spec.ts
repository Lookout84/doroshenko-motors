import { expect, test, type APIRequestContext } from '@playwright/test'
import { BACKEND, adminHeaders, resetStock, sql, storeHeaders } from './helpers'

interface Card {
  handle: string
  mileageKm: number
  description: string | null
  images: string[]
}

async function catalog(request: APIRequestContext, query: string): Promise<Card[]> {
  const response = await request.get(`${BACKEND}/store/catalog?perPage=50&${query}`, {
    headers: storeHeaders(),
  })
  expect(response.status()).toBe(200)
  return ((await response.json()) as { items: Card[] }).items
}

test.beforeAll(resetStock)

test('«Спочатку нові» — за датою додавання, а не за роком авто', async ({ request }) => {
  const before = await catalog(request, 'type=gearbox&sort=newest')
  const last = before[before.length - 1].handle
  const [{ created_at }] = await sql<{ created_at: Date }>(
    'select created_at from product where handle = $1',
    [last]
  )
  try {
    await sql(`update product set created_at = now() + interval '1 day' where handle = $1`, [last])
    expect((await catalog(request, 'type=gearbox&sort=newest'))[0].handle).toBe(last)
  } finally {
    await sql('update product set created_at = $2 where handle = $1', [last, created_at])
  }
})

test('імпорт CSV: опис, недоступні фото, повторний запуск, невідомий пробіг', async ({
  request,
}) => {
  const number = `TST-${Date.now()}`
  const csv = [
    'inventory_number,type,title,price_uah,donor_make,description,image_urls',
    `${number},gearbox,Тестова КПП,5000,Opel,"Перший рядок\nдругий",http://127.0.0.1/a.jpg`,
  ].join('\n')
  const runImport = async () =>
    (
      await request.post(`${BACKEND}/admin/stock-items/import`, {
        headers: await adminHeaders(request),
        data: { csv },
      })
    ).json()

  try {
    expect(await runImport()).toEqual({
      imported: 1,
      skipped: [],
      missingImages: [{ inventory_number: number, urls: ['http://127.0.0.1/a.jpg'] }],
    })
    expect(await runImport()).toMatchObject({ imported: 0, skipped: [{ reason: 'уже існує' }] })

    const cards = await catalog(request, 'type=gearbox&sort=mileage-asc')
    expect(cards[0].mileageKm).toBeGreaterThan(0)
    expect(cards[cards.length - 1]).toMatchObject({
      handle: number.toLowerCase(),
      mileageKm: 0,
      description: 'Перший рядок\nдругий',
      images: [],
    })
  } finally {
    await sql('update product set deleted_at = now() where handle = $1', [number.toLowerCase()])
    await sql('update stock_item set deleted_at = now() where inventory_number = $1', [number])
  }
})
