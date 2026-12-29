'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { z } from 'zod'

const cartItemSchema = z.object({
  handle: z.string(),
  title: z.string(),
  href: z.string(),
  priceUah: z.number(),
  /** Токен резерву: доводить бекенду, що позицію зарезервував саме цей покупець. */
  token: z.string(),
  reservedUntil: z.string(),
})

export type CartItem = z.infer<typeof cartItemSchema>
export type CartProduct = Pick<CartItem, 'handle' | 'title' | 'href' | 'priceUah'>
export type ReserveResult = 'ok' | 'taken' | 'error'

const reservationSchema = z.object({ token: z.string(), reserved_until: z.string() })

const STORAGE_KEY = 'dm-cart-v2'
const EMPTY: CartItem[] = []
const listeners = new Set<() => void>()

// useSyncExternalStore вимагає стабільного посилання, доки вміст не змінився.
let snapshot: CartItem[] = EMPTY
let loaded = false

function load(): void {
  loaded = true
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = z.array(cartItemSchema).safeParse(raw ? JSON.parse(raw) : [])
    snapshot = parsed.success ? parsed.data : EMPTY
  } catch {
    snapshot = EMPTY
  }
}

function commit(next: CartItem[]): void {
  loaded = true
  snapshot = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // Сховище недоступне (приватний режим) — кошик живе до перезавантаження сторінки
  }
  listeners.forEach((listener) => listener())
}

function getSnapshot(): CartItem[] {
  if (!loaded) load()
  return snapshot
}

function handleStorage(event: StorageEvent): void {
  if (event.key !== null && event.key !== STORAGE_KEY) return
  load()
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) window.addEventListener('storage', handleStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', handleStorage)
  }
}

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)
}

const noopSubscribe = () => () => undefined

/** false під час SSR і гідрації, коли вміст кошика ще невідомий. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  )
}

/** Поточний час, що оновлюється кожні 5 с, — для строку резерву. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 5000)
    return () => window.clearInterval(timer)
  }, [])
  return now
}

export function isExpired(item: CartItem, now: number): boolean {
  return new Date(item.reservedUntil).getTime() <= now
}

/** Резервує позицію й кладе її в кошик (або поновлює прострочений резерв). */
export async function reserveToCart(product: CartProduct): Promise<ReserveResult> {
  try {
    const response = await fetch(`/api/reserve/${encodeURIComponent(product.handle)}`, {
      method: 'POST',
    })
    if (response.status === 409) return 'taken'
    const parsed = reservationSchema.safeParse(await response.json())
    if (!response.ok || !parsed.success) return 'error'

    const { handle, title, href, priceUah } = product
    const item: CartItem = {
      handle,
      title,
      href,
      priceUah,
      token: parsed.data.token,
      reservedUntil: parsed.data.reserved_until,
    }
    const current = getSnapshot()
    commit(
      current.some((entry) => entry.handle === handle)
        ? current.map((entry) => (entry.handle === handle ? item : entry))
        : [...current, item]
    )
    return 'ok'
  } catch {
    return 'error'
  }
}

/** Прибирає позицію з кошика й одразу повертає її в продаж. */
export function removeFromCart(item: CartItem): void {
  commit(getSnapshot().filter((entry) => entry.handle !== item.handle))
  // Якщо запит не дійде, резерв однаково зніметься за таймером
  fetch(`/api/reserve/${encodeURIComponent(item.handle)}`, {
    method: 'DELETE',
    headers: { 'x-reservation-token': item.token },
    keepalive: true,
  }).catch(() => undefined)
}

/** Бекенд повідомив, що резерв більше не діє. */
export function markExpired(handle: string): void {
  commit(
    getSnapshot().map((entry) =>
      entry.handle === handle ? { ...entry, reservedUntil: new Date(0).toISOString() } : entry
    )
  )
}

export function clearCart(): void {
  commit(EMPTY)
}
