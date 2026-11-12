'use client'

import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { LiqPayWidget } from '@/components/liqpay-widget'
import type { Dictionary } from '@/i18n/dictionaries'
import { useCart } from '@/lib/cart-context'
import { formatPriceUah } from '@/lib/format'

interface ShippingOption {
  id: string
  price_uah: number
}

interface PaymentInit {
  data: string
  signature: string
}

export function CheckoutForm({ dict }: { dict: Dictionary }) {
  const { items, clear, totalUah } = useCart()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [options, setOptions] = useState<ShippingOption[]>([])
  const [method, setMethod] = useState('pickup')
  const [city, setCity] = useState('')
  const [branch, setBranch] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [payment, setPayment] = useState<PaymentInit | null>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/delivery-options')
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { options?: ShippingOption[] } | null) => {
        if (!cancelled && data?.options?.length) {
          setOptions(data.options)
        }
      })
      .catch(() => {
        // якщо опції не завантажились — лишаємо самовивіз (вартість 0)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const deliveryCost = options.find((option) => option.id === method)?.price_uah ?? 0
  const grandTotal = totalUah + deliveryCost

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
          delivery:
            method === 'nova_poshta'
              ? { method, city: city.trim(), branch: branch.trim() }
              : { method },
        }),
      })
      const data = (await response.json()) as { message?: string; payment?: PaymentInit }
      if (response.ok) {
        if (data.payment) {
          setPayment(data.payment)
        } else {
          clear()
          setMessage(dict.order.success)
          setName('')
          setPhone('')
          setNote('')
          setCity('')
          setBranch('')
        }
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

      <fieldset className="space-y-2">
        <legend className="block text-sm font-medium">{dict.delivery.title}</legend>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="delivery"
            value="pickup"
            checked={method === 'pickup'}
            onChange={() => setMethod('pickup')}
          />
          {dict.delivery.pickup}
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="radio"
            name="delivery"
            value="nova_poshta"
            checked={method === 'nova_poshta'}
            onChange={() => setMethod('nova_poshta')}
          />
          {dict.delivery.novaPoshta}
          {deliveryCost > 0 && (
            <span className="text-zinc-500">(+{formatPriceUah(deliveryCost)})</span>
          )}
        </label>
      </fieldset>

      {method === 'nova_poshta' && (
        <>
          <div>
            <label className="block text-sm font-medium">{dict.delivery.city}</label>
            <input
              value={city}
              onChange={(event) => setCity(event.target.value)}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium">{dict.delivery.branch}</label>
            <input
              value={branch}
              onChange={(event) => setBranch(event.target.value)}
              required
              className={inputClass}
            />
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium">{dict.order.note}</label>
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          rows={2}
          className={inputClass}
        />
      </div>

      <p className="text-right text-sm text-zinc-600">
        {dict.delivery.cost}: {formatPriceUah(deliveryCost)} · {dict.delivery.total}:{' '}
        {formatPriceUah(grandTotal)}
      </p>

      {payment ? (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">{dict.payment.title}</h3>
          <LiqPayWidget
            data={payment.data}
            signature={payment.signature}
            onPaid={() => {
              clear()
              setPayment(null)
              setMessage(dict.order.success)
              setName('')
              setPhone('')
              setNote('')
              setCity('')
              setBranch('')
            }}
          />
        </div>
      ) : (
        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-brand px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
        >
          {loading ? '…' : dict.order.submit}
        </button>
      )}

      {message && <p className="text-sm text-emerald-700">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  )
}
