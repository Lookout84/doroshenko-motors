'use client'

import { useState } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import type { StockStatus } from '@/lib/api'
import { useCart } from '@/lib/cart-context'

interface AddToCartButtonProps {
  handle: string
  title: string
  priceUah: number | null
  status: StockStatus
  dict: Dictionary
}

export function AddToCartButton({ handle, title, priceUah, status, dict }: AddToCartButtonProps) {
  const { addItem } = useCart()
  const [message, setMessage] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  if (status !== 'available') {
    return (
      <span className="rounded-full bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600">
        {status === 'sold' ? dict.reserve.sold : dict.reserve.unavailable}
      </span>
    )
  }

  async function handleClick() {
    setLoading(true)
    setMessage(null)
    try {
      const response = await fetch(`/api/reserve/${handle}`, { method: 'POST' })
      if (response.ok) {
        addItem({ handle, title, price_uah: priceUah })
        setMessage(dict.cart.added)
      } else {
        const data = (await response.json()) as { message?: string }
        setMessage(data.message ?? dict.reserve.conflict)
      }
    } catch {
      setMessage(dict.reserve.error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="rounded-md bg-brand px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {loading ? '…' : dict.cart.add}
      </button>
      {message && <p className="mt-2 text-sm text-zinc-600">{message}</p>}
    </div>
  )
}
