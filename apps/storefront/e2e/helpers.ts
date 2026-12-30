import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { expect, type APIRequestContext, type APIResponse } from '@playwright/test'

function required(name: string): string {
  const value = process.env[name]
  if (!value) throw new Error(`Немає ${name}: запускайте тести командою pnpm e2e`)
  return value
}

export const BACKEND = required('E2E_BACKEND_URL')
const backendDir = resolve(process.cwd(), '../backend')

interface PgClient {
  connect(): Promise<void>
  query<T>(sql: string, params?: unknown[]): Promise<{ rows: T[] }>
  end(): Promise<void>
}
// pg уже є в Medusa, окрему залежність вітрині не додаємо
const { Client } = createRequire(resolve(backendDir, 'package.json'))('@medusajs/framework/pg') as {
  Client: new (config: { connectionString: string }) => PgClient
}

/** Запит до тестової бази: стан складу й «перемотування» часу. */
export async function sql<T = unknown>(query: string, params: unknown[] = []): Promise<T[]> {
  const connectionString = required('DATABASE_URL')
  if (!connectionString.endsWith('/medusa_e2e')) throw new Error('Це не тестова база')
  const client = new Client({ connectionString })
  await client.connect()
  try {
    return (await client.query<T>(query, params)).rows
  } finally {
    await client.end()
  }
}

/** Повертає весь склад у продаж і прибирає замовлення. */
export async function resetStock(): Promise<void> {
  await sql(`update stock_item set status = 'available', reserved_until = null, order_id = null,
    reservation_token_hash = null, sold_at = null`)
  await sql('delete from purchase_order')
}

export async function stockStatus(handle: string): Promise<string> {
  const [row] = await sql<{ status: string }>(
    'select status from stock_item where inventory_number = $1',
    [handle.toUpperCase()]
  )
  return row.status
}

export async function dbOrder(id: string): Promise<{ status: string; payment_status: string }> {
  const [row] = await sql<{ status: string; payment_status: string }>(
    'select status, payment_status from purchase_order where id = $1',
    [id]
  )
  return row
}

/** Нова адреса клієнта для кожного виклику, щоб тести не впиралися в ліміти запитів. */
let lastIp = 0
export function nextIp(): string {
  lastIp += 1
  return `10.0.${Math.floor(lastIp / 250)}.${(lastIp % 250) + 1}`
}

export function storeHeaders(ip = nextIp()): Record<string, string> {
  return {
    'x-publishable-api-key': required('NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY'),
    'x-storefront-secret': required('STOREFRONT_PROXY_SECRET'),
    'x-client-ip': ip,
  }
}

export function reserve(
  request: APIRequestContext,
  handle: string,
  headers = storeHeaders()
): Promise<APIResponse> {
  return request.post(`${BACKEND}/store/catalog/${handle}/reserve`, { headers })
}

export async function reserveToken(request: APIRequestContext, handle: string): Promise<string> {
  const response = await reserve(request, handle)
  expect(response.status()).toBe(200)
  return ((await response.json()) as { token: string }).token
}

export function placeOrder(
  request: APIRequestContext,
  items: Array<{ handle: string; token: string }>,
  overrides: Record<string, unknown> = {}
): Promise<APIResponse> {
  return request.post(`${BACKEND}/store/orders`, {
    headers: storeHeaders(),
    data: {
      customer_name: 'Тестовий покупець',
      customer_phone: '0671234567',
      items,
      delivery: { method: 'pickup' },
      payment_method: 'manager',
      ...overrides,
    },
  })
}

export interface PlacedOrder {
  id: string
  payment: { data: string; signature: string } | null
}

export async function orderFor(
  request: APIRequestContext,
  handle: string,
  overrides: Record<string, unknown> = {}
): Promise<PlacedOrder> {
  const token = await reserveToken(request, handle)
  const response = await placeOrder(request, [{ handle, token }], overrides)
  expect(response.status()).toBe(201)
  const body = (await response.json()) as { order: { id: string }; payment: PlacedOrder['payment'] }
  return { id: body.order.id, payment: body.payment }
}

function sign(data: string): string {
  const key = required('LIQPAY_PRIVATE_KEY')
  return createHash('sha1')
    .update(key + data + key)
    .digest('base64')
}

/** Повідомлення LiqPay про платіж, підписане тестовим ключем. */
export function liqPayCallback(
  request: APIRequestContext,
  payload: { order_id: string; status: string; amount: number; currency?: string },
  signature?: string
): Promise<APIResponse> {
  const data = Buffer.from(
    JSON.stringify({ currency: 'UAH', payment_id: 777, ...payload })
  ).toString('base64')
  return request.post(`${BACKEND}/payment/liqpay/callback`, {
    form: { data, signature: signature ?? sign(data) },
  })
}

export function decodePayment(data: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(data, 'base64').toString('utf8')) as Record<string, unknown>
}

let adminToken: string | null = null
export async function adminHeaders(request: APIRequestContext): Promise<Record<string, string>> {
  if (!adminToken) {
    const response = await request.post(`${BACKEND}/auth/user/emailpass`, {
      data: { email: required('E2E_ADMIN_EMAIL'), password: required('E2E_ADMIN_PASSWORD') },
    })
    adminToken = ((await response.json()) as { token: string }).token
  }
  return { authorization: `Bearer ${adminToken}` }
}

/** Запускає те саме, що фоновий job кожні 5 хвилин. */
export function runExpiration(): void {
  execFileSync(
    process.execPath,
    [
      resolve(backendDir, 'node_modules/@medusajs/cli/cli.js'),
      'exec',
      './src/scripts/expire-reservations.js',
    ],
    { cwd: resolve(backendDir, '.medusa/server'), env: process.env, stdio: 'pipe' }
  )
}
