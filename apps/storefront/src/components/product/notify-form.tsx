'use client'

import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { uk } from '@/i18n/uk'
import { notifySchema, type NotifyInput } from '@/lib/validation'

interface NotifyFormProps {
  /** Заглушка server action: поки що лише локальний стан. */
  onSubmit?: (values: NotifyInput) => Promise<void>
}

/** Форма «Повідомити про надходження» для проданої позиції. */
export function NotifyForm({ onSubmit }: NotifyFormProps) {
  const id = useId()
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = notifySchema.safeParse({ phone })
    if (!parsed.success) {
      setError(uk.sold.errors.phone)
      return
    }

    setError(null)
    setPending(true)
    try {
      await onSubmit?.(parsed.data)
      setSuccess(true)
      setPhone('')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor={`${id}-phone`} className="mt-5 block text-[13px] text-muted">
        {uk.sold.phoneLabel}
      </label>
      <input
        id={`${id}-phone`}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        value={phone}
        onChange={(event) => {
          setPhone(event.target.value)
          setError(null)
        }}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        placeholder="+38 (0XX) XXX-XX-XX"
        className="mt-1 h-12 w-full rounded-btn border border-field-border bg-card px-3 text-[15px] text-ink"
      />
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] text-danger">
          {error}
        </p>
      )}

      <Button type="submit" variant="accent" size="lg" className="mt-3 w-full" disabled={pending}>
        {uk.sold.submit}
      </Button>

      {success && (
        <p role="status" className="mt-3 text-[14px] text-success">
          {uk.sold.success}
        </p>
      )}
    </form>
  )
}
