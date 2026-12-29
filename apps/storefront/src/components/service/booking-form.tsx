'use client'

import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import {
  bookingSchema,
  invalidBookingFields,
  type BookingField,
  type BookingInput,
} from '@/lib/validation'

type EngineSource = BookingInput['engineSource']

interface BookingValues {
  name: string
  make: string
  model: string
  year: string
  vin: string
  date: string
  phone: string
  engineSource: EngineSource
}

const INITIAL: BookingValues = {
  name: '',
  make: '',
  model: '',
  year: '',
  vin: '',
  date: '',
  phone: '',
  engineSource: 'buy-from-us',
}

const ERROR_MESSAGES: Record<BookingField, string> = {
  name: uk.service.booking.errors.name,
  make: uk.service.booking.errors.make,
  model: uk.service.booking.errors.model,
  year: uk.service.booking.errors.year,
  vin: uk.service.booking.errors.vin,
  date: uk.service.booking.errors.date,
  phone: uk.service.booking.errors.phone,
}

const inputClass =
  'mt-1.5 h-12 w-full rounded-btn border border-field-border bg-card px-3 text-[15px] text-ink'

/** Надсилає заявку в Medusa через проксі-маршрут; кидає помилку, якщо її не збережено. */
async function sendBooking(input: BookingInput): Promise<void> {
  const response = await fetch(`/api/services/${site.replacementServiceSlug}/book`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customer_name: input.name,
      customer_phone: input.phone,
      preferred_date: input.date,
      vehicle_make: input.make,
      vehicle_model: input.model,
      vehicle_year: Number(input.year),
      vehicle_vin: input.vin,
      engine_source: input.engineSource,
    }),
  })
  if (!response.ok) throw new Error(`Booking API ${response.status}`)
}

/** Форма запису на заміну двигуна з валідацією zod на клієнті. */
export function BookingForm() {
  const id = useId()
  const [values, setValues] = useState<BookingValues>(INITIAL)
  const [errors, setErrors] = useState<Partial<Record<BookingField, string>>>({})
  const [success, setSuccess] = useState(false)
  const [failed, setFailed] = useState(false)
  const [pending, setPending] = useState(false)

  function update<K extends keyof BookingValues>(key: K, value: BookingValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (key !== 'engineSource') {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
    setSuccess(false)
    setFailed(false)
  }

  function fieldError(field: BookingField): string | undefined {
    return errors[field]
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = bookingSchema.safeParse(values)
    if (!parsed.success) {
      const next: Partial<Record<BookingField, string>> = {}
      for (const field of invalidBookingFields(values)) {
        next[field] = ERROR_MESSAGES[field]
      }
      setErrors(next)
      return
    }

    setErrors({})
    setFailed(false)
    setPending(true)
    try {
      await sendBooking(parsed.data)
      setSuccess(true)
      setValues(INITIAL)
    } catch {
      // Введені дані лишаємо у формі, щоб клієнт міг повторити спробу
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  const textField = (
    field: Exclude<BookingField, 'phone'>,
    label: string,
    extra?: {
      type?: string
      placeholder?: string
      inputMode?: 'text' | 'numeric'
      autoComplete?: string
      maxLength?: number
    }
  ) => (
    <div>
      <label htmlFor={`${id}-${field}`} className="text-[13px] text-muted">
        {label}
      </label>
      <input
        id={`${id}-${field}`}
        name={field}
        type={extra?.type ?? 'text'}
        inputMode={extra?.inputMode}
        autoComplete={extra?.autoComplete}
        placeholder={extra?.placeholder}
        maxLength={extra?.maxLength ?? 100}
        value={values[field]}
        onChange={(event) => update(field, event.target.value)}
        aria-invalid={fieldError(field) ? true : undefined}
        aria-describedby={fieldError(field) ? `${id}-${field}-error` : undefined}
        className={cn(inputClass, fieldError(field) && 'border-danger')}
      />
      {fieldError(field) && (
        <p id={`${id}-${field}-error`} role="alert" className="mt-1.5 text-[13px] text-danger">
          {fieldError(field)}
        </p>
      )}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {textField('make', uk.service.booking.fields.make, {
          autoComplete: 'off',
          placeholder: uk.service.booking.placeholders.make,
        })}
        {textField('model', uk.service.booking.fields.model, {
          autoComplete: 'off',
          placeholder: uk.service.booking.placeholders.model,
        })}
        {textField('year', uk.service.booking.fields.year, {
          inputMode: 'numeric',
          autoComplete: 'off',
          placeholder: uk.service.booking.placeholders.year,
          maxLength: 4,
        })}
        {textField('vin', uk.service.booking.fields.vin, {
          autoComplete: 'off',
          placeholder: uk.service.booking.placeholders.vin,
          maxLength: 40,
        })}
      </div>

      <fieldset>
        <legend className="text-[13px] text-muted">{uk.service.booking.engineSource}</legend>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-6">
          {(
            [
              ['buy-from-us', uk.service.booking.engineOptions.buyFromUs],
              ['bring-own', uk.service.booking.engineOptions.bringOwn],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] text-ink"
            >
              <input
                type="radio"
                name="engineSource"
                value={value}
                checked={values.engineSource === value}
                onChange={() => update('engineSource', value)}
                className="size-[18px] accent-ink"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        {textField('name', uk.service.booking.fields.name, { autoComplete: 'name' })}

        <div>
          <label htmlFor={`${id}-phone`} className="text-[13px] text-muted">
            {uk.service.booking.fields.phone}
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+38 (0XX) XXX-XX-XX"
            value={values.phone}
            onChange={(event) => update('phone', event.target.value)}
            aria-invalid={fieldError('phone') ? true : undefined}
            aria-describedby={fieldError('phone') ? `${id}-phone-error` : undefined}
            className={cn(inputClass, fieldError('phone') && 'border-danger')}
          />
          {fieldError('phone') && (
            <p id={`${id}-phone-error`} role="alert" className="mt-1.5 text-[13px] text-danger">
              {fieldError('phone')}
            </p>
          )}
        </div>

        {textField('date', uk.service.booking.fields.date, { type: 'date' })}
      </div>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        className="w-full min-h-[56px]"
        disabled={pending}
      >
        {pending ? uk.service.booking.submitting : uk.service.booking.submit}
      </Button>

      {success && (
        <p role="status" className="text-[15px] text-success">
          {uk.service.booking.success}
        </p>
      )}

      {failed && (
        <p role="alert" className="text-[15px] text-danger">
          {uk.service.booking.failure}{' '}
          <a href={site.phoneHref} className="font-semibold underline">
            {site.phoneLabel}
          </a>
        </p>
      )}
    </form>
  )
}
