'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react'
import type { ReactNode } from 'react'

export interface CartItem {
  handle: string
  title: string
  price_uah: number | null
}

interface CartContextValue {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (handle: string) => void
  clear: () => void
  count: number
  totalUah: number
}

const CartContext = createContext<CartContextValue | null>(null)

const STORAGE_KEY = 'dm-cart'
const EMPTY: CartItem[] = []

const listeners = new Set<() => void>()

// Стабільний снапшот для useSyncExternalStore (одна адреса між подіями).
let snapshot: CartItem[] = EMPTY

function parseItems(stored: string | null): CartItem[] {
  if (!stored) return EMPTY
  try {
    const parsed: unknown = JSON.parse(stored)
    return Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY
  } catch {
    return EMPTY
  }
}

function getSnapshot(): CartItem[] {
  return snapshot
}

function getServerSnapshot(): CartItem[] {
  return EMPTY
}

function emitChange(): void {
  listeners.forEach((listener) => listener())
}

function setSnapshot(next: CartItem[]): void {
  snapshot = next
  emitChange()
}

function commit(next: CartItem[]): void {
  setSnapshot(next)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ігноруємо помилки localStorage
  }
}

function handleStorageEvent(): void {
  setSnapshot(parseItems(window.localStorage.getItem(STORAGE_KEY)))
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  window.addEventListener('storage', handleStorageEvent)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', handleStorageEvent)
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  // Після монтування зчитуємо localStorage (уникнення розбіжності SSR/CSR).
  useEffect(() => {
    commit(parseItems(window.localStorage.getItem(STORAGE_KEY)))
  }, [])

  const addItem = useCallback((item: CartItem) => {
    const current = getSnapshot()
    if (current.some((entry) => entry.handle === item.handle)) return
    commit([...current, item])
  }, [])

  const removeItem = useCallback((handle: string) => {
    commit(getSnapshot().filter((entry) => entry.handle !== handle))
  }, [])

  const clear = useCallback(() => {
    commit(EMPTY)
  }, [])

  const count = items.length
  const totalUah = useMemo(
    () => items.reduce((sum, item) => sum + (item.price_uah ?? 0), 0),
    [items]
  )

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clear, count, totalUah }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart має використовуватися всередині CartProvider')
  }
  return context
}
