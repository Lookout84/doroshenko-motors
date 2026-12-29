'use client'

import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { sendLead, type LeadInput } from '@/lib/leads'
import { phoneSchema } from '@/lib/validation'

interface PhoneLeadFormProps {
  submitLabel: string
  successText: string
  /** Показати необов'язкове поле імені. */
  withName?: boolean
  toLead: (values: { name: string; phone: string }) => LeadInput
}

const FIELD =
  'mt-1 h-12 w-full rounded-btn border border-field-border bg-card px-3 text-[15px] text-ink'
const LABEL = 'block text-[13px] text-muted'

/** Коротка форма з телефоном: успіх показуємо лише після збереження звернення. */
export function PhoneLeadForm({
  submitLabel,
  successText,
  withName = false,
  toLead,
}: PhoneLeadFormProps) {
  const id = useId()
  const t = uk.leadForm
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [invalid, setInvalid] = useState(false)
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'failed'>('idle')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = phoneSchema.safeParse(phone)
    setInvalid(!parsed.success)
    if (!parsed.success) return

    setStatus('pending')
    try {
      await sendLead(toLead({ name: name.trim(), phone: parsed.data }))
      setStatus('success')
      setName('')
      setPhone('')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      {withName && (
        <div>
          <label htmlFor={`${id}-name`} className={LABEL}>
            {t.name}
          </label>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            maxLength={100}
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={FIELD}
          />
        </div>
      )}
      <div>
        <label htmlFor={`${id}-phone`} className={LABEL}>
          {t.phone}
        </label>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="+38 (0XX) XXX-XX-XX"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value)
            setInvalid(false)
            setStatus('idle')
          }}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className={cn(FIELD, invalid && 'border-danger')}
        />
        {invalid && (
          <p id={`${id}-error`} role="alert" className="mt-1.5 text-[13px] text-danger">
            {t.phoneError}
          </p>
        )}
      </div>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        className="w-full"
        disabled={status === 'pending'}
      >
        {status === 'pending' ? t.submitting : submitLabel}
      </Button>

      {status === 'success' && (
        <p role="status" className="text-[14px] text-success">
          {successText}
        </p>
      )}
      {status === 'failed' && (
        <p role="alert" className="text-[14px] text-danger">
          {t.failure}{' '}
          <a href={site.phoneHref} className="font-semibold whitespace-nowrap underline">
            {site.phoneLabel}
          </a>
        </p>
      )}
    </form>
  )
}
