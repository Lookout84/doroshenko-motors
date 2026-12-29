import { revalidateTag } from 'next/cache'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { STORE_HEADERS, storeUrl } from '@/lib/medusa/config'

interface ProxyInit {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: string
  headers?: Record<string, string>
  /** Запит змінює наявність: скидаємо кеш каталогу. */
  touchesCatalog?: boolean
}

/**
 * Адреса відвідувача для лімітів бекенду. Останню в x-forwarded-for дописав наш
 * reverse proxy (або сам Next); попередні міг вигадати клієнт.
 */
async function clientAddress(): Promise<Record<string, string>> {
  const secret = process.env.STOREFRONT_PROXY_SECRET
  const ip = (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim()
  return secret && ip ? { 'x-storefront-secret': secret, 'x-client-ip': ip } : {}
}

/** Передає запит браузера в Medusa Store API; недоступний бекенд → 502, а не «успіх». */
export async function proxyStore(path: string, init: ProxyInit = {}): Promise<NextResponse> {
  try {
    const response = await fetch(storeUrl(path), {
      method: init.method ?? 'GET',
      headers: {
        ...(init.body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...STORE_HEADERS,
        ...init.headers,
        ...(await clientAddress()),
      },
      body: init.body,
      cache: 'no-store',
    })
    const data: unknown = await response.json().catch(() => ({}))
    if (init.touchesCatalog) revalidateTag('catalog', { expire: 0 })
    return NextResponse.json(data, { status: response.status })
  } catch {
    return NextResponse.json({ message: 'Сервіс тимчасово недоступний' }, { status: 502 })
  }
}
