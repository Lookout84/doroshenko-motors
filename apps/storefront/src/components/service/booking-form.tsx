'use client'

import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { uk } from '@/i18n/uk'
import { cn } from '@/lib/cn'
import { bookingSchema, invalidBookingFields, type BookingField } from '@/lib/validation'

type EngineSource = 'buy-from-us' | 'bring-own'

interface BookingValues {
  make: string
  model: string
  year: string
  vin: string
  date: string
  phone: string
  engineSource: EngineSource
}

const INITIAL: BookingValues = {
  make: '',
  model: '',
  year: '',
  vin: '',
  date: '',
  phone: '',
  engineSource: 'buy-from-us',
}

const ERROR_MESSAGES: Record<BookingField, string> = {
  make: uk.service.booking.errors.make,
  model: uk.service.booking.errors.model,
  year: uk.service.booking.errors.year,
  vin: uk.service.booking.errors.vin,
  date: uk.service.booking.errors.date,
  phone: uk.service.booking.errors.phone,
}

const inputClass =
  'mt-1.5 h-12 w-full rounded-btn border border-field-border bg-card px-3 text-[15px] text-ink'

interface BookingFormProps {
  /** Заглушка server action: поки що лише локальний стан. */
  onSubmit?: (values: BookingValues) => Promise<void>
}

/** Форма запису на заміну двигуна з валідацією zod на клієнті. */
export function BookingForm({ onSubmit }: BookingFormProps) {
  const id = useId()
  const [values, setValues] = useState<BookingValues>(INITIAL)
  const [errors, setErrors] = useState<Partial<Record<BookingField, string>>>({})
  const [success, setSuccess] = useState(false)
  const [pending, setPending] = useState(false)

  function update<K extends keyof BookingValues>(key: K, value: BookingValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    if (key !== 'engineSource') {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
    setSuccess(false)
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
    setPending(true)
    try {
      await onSubmit?.(parsed.data)
      setSuccess(true)
      setValues(INITIAL)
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
        {textField('make', uk.service.booking.fields.make, { autoComplete: 'off' })}
        {textField('model', uk.service.booking.fields.model, {
          autoComplete: 'off',
          placeholder: '[МОДЕЛЬ]',
        })}
        {textField('year', uk.service.booking.fields.year, {
          inputMode: 'numeric',
          autoComplete: 'off',
          placeholder: '[РІК]',
        })}
        {textField('vin', uk.service.booking.fields.vin, {
          autoComplete: 'off',
          placeholder: '[VIN]',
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
        {textField('date', uk.service.booking.fields.date, { type: 'date' })}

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
      </div>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        className="w-full min-h-[56px]"
        disabled={pending}
      >
        {uk.service.booking.submit}
      </Button>

      {success && (
        <p role="status" className="text-[15px] text-success">
          {uk.service.booking.success}
        </p>
      )}
    </form>
  )
}
