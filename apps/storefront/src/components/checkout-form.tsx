'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'
import { useCart } from '@/lib/cart-context'

export function CheckoutForm({ dict }: { dict: Dictionary }) {
  const { items, clear } = useCart()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setMessage(null)
    setError(null)
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          note: note.trim() || undefined,
          items: items.map((item) => ({ handle: item.handle })),
        }),
      })
      const data = (await response.json()) as { message?: string }
      if (response.ok) {
        clear()
        setMessage(dict.order.success)
        setName('')
        setPhone('')
        setNote('')
      } else {
        setError(data.message ?? dict.order.error)
      }
    } catch {
      setError(dict.order.error)
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm'

  return (
    <form onSubmit={handleSubmit} className="mt-8 max-w-md space-y-4">
      <h2 className="text-lg font-semibold">{dict.order.title}</h2>

      <div>
        <label className="block text-sm font-medium">{dict.order.name}</label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium">{dict.order.phone}</label>
        <input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          required
          type="tel"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium">{dict.order.note}</label>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-brand px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {loading ? '…' : dict.order.submit}
      </button>

      {message && <p className="text-sm text-emerald-700">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  )
}
