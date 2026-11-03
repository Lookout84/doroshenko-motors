'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Dictionary } from '@/i18n/dictionaries'

interface BookingFormProps {
  slug: string
  dict: Dictionary
}

export function BookingForm({ slug, dict }: BookingFormProps) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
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
      const response = await fetch(`/api/services/${slug}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          preferred_date: date,
          note: note.trim() || undefined,
        }),
      })
      const data = (await response.json()) as { message?: string }
      if (response.ok) {
        setMessage(dict.booking.success)
        setName('')
        setPhone('')
        setDate('')
        setNote('')
      } else {
        setError(data.message ?? dict.booking.error)
      }
    } catch {
      setError(dict.booking.error)
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm'

  return (
    <form onSubmit={handleSubmit} className="mt-10 max-w-md space-y-4">
      <h2 className="text-lg font-semibold">{dict.booking.title}</h2>

      <div>
        <label className="block text-sm font-medium">{dict.booking.name}</label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium">{dict.booking.phone}</label>
        <input
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          required
          type="tel"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium">{dict.booking.date}</label>
        <input
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
          type="datetime-local"
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium">{dict.booking.note}</label>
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
        {loading ? '…' : dict.booking.submit}
      </button>

      {message && <p className="text-sm text-emerald-700">{message}</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  )
}
