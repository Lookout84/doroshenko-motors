'use client'

import { useId, useState } from 'react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'
import type { CheckoutOptions } from '@/lib/api'
import { markExpired, type CartItem } from '@/lib/cart'
import { cn } from '@/lib/cn'
import { formatHryvnia } from '@/lib/format'
import { checkoutSchema, invalidCheckoutFields, type CheckoutField } from '@/lib/validation'

const placedSchema = z.object({
  order: z.object({ id: z.string() }),
  payment: z.object({ data: z.string(), signature: z.string() }).nullable(),
})
const conflictSchema = z.object({ message: z.string(), handle: z.string().optional() })

export interface PlacedOrder {
  id: string
  payment: { data: string; signature: string } | null
}

interface CheckoutFormProps {
  items: CartItem[]
  options: CheckoutOptions
  /** Є прострочені резерви — оформлювати ще не можна. */
  blocked: boolean
  onPlaced: (order: PlacedOrder) => void
}

const FIELD =
  'mt-1.5 w-full rounded-btn border border-field-border bg-card px-3 text-[15px] text-ink'
const LABEL = 'text-[13px] text-muted'

interface RadioProps {
  name: string
  checked: boolean
  onChange: () => void
  label: string
  hint?: string
}

function Radio({ name, checked, onChange, label, hint }: RadioProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px]">
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className="size-[18px] shrink-0 accent-ink"
      />
      <span className="flex-1">{label}</span>
      {hint && <span className="text-[14px] whitespace-nowrap text-muted">{hint}</span>}
    </label>
  )
}

/** Контакти, доставка й спосіб оплати. */
export function CheckoutForm({ items, options, blocked, onPlaced }: CheckoutFormProps) {
  const id = useId()
  const t = uk.checkout
  const [values, setValues] = useState({ name: '', phone: '', city: '', branch: '', note: '' })
  const [delivery, setDelivery] = useState<'pickup' | 'nova_poshta'>('pickup')
  const [payment, setPayment] = useState<'online' | 'manager'>(
    options.onlinePayment ? 'online' : 'manager'
  )
  const [errors, setErrors] = useState<CheckoutField[]>([])
  const [failure, setFailure] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const goodsTotal = items.reduce((sum, item) => sum + item.priceUah, 0)
  const deliveryCost = delivery === 'nova_poshta' ? options.novaPoshtaUah : 0

  function update(field: keyof typeof values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
    setErrors((prev) => prev.filter((entry) => entry !== field))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = { ...values, delivery }
    const parsed = checkoutSchema.safeParse(input)
    setErrors(invalidCheckoutFields(input))
    if (!parsed.success) return

    setFailure(null)
    setPending(true)
    try {
      const { name, phone, note, city, branch } = parsed.data
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          note: note || undefined,
          items: items.map(({ handle, token }) => ({ handle, token })),
          delivery:
            delivery === 'nova_poshta' ? { method: delivery, city, branch } : { method: delivery },
          payment_method: payment,
        }),
      })
      const body: unknown = await response.json()

      if (response.status === 409) {
        const conflict = conflictSchema.safeParse(body)
        if (conflict.success && conflict.data.handle) markExpired(conflict.data.handle)
        setFailure(conflict.success ? conflict.data.message : t.failure)
        return
      }
      const placed = placedSchema.safeParse(body)
      if (!response.ok || !placed.success) {
        setFailure(t.failure)
        return
      }
      onPlaced({ id: placed.data.order.id, payment: placed.data.payment })
    } catch {
      setFailure(t.failure)
    } finally {
      setPending(false)
    }
  }

  const field = (name: CheckoutField, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => {
    const invalid = errors.includes(name)
    return (
      <div>
        <label htmlFor={`${id}-${name}`} className={LABEL}>
          {t.fields[name]}
        </label>
        <input
          id={`${id}-${name}`}
          name={name}
          maxLength={100}
          value={values[name]}
          onChange={(event) => update(name, event.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? `${id}-${name}-error` : undefined}
          className={cn(FIELD, 'h-12', invalid && 'border-danger')}
          {...props}
        />
        {invalid && (
          <p id={`${id}-${name}-error`} role="alert" className="mt-1.5 text-[13px] text-danger">
            {t.errors[name]}
          </p>
        )}
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="space-y-5 rounded-panel border border-line bg-card p-5 md:p-8"
    >
      <h2 className="text-[28px] leading-none md:text-[32px]">{t.title}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', { autoComplete: 'name' })}
        {field('phone', {
          type: 'tel',
          autoComplete: 'tel',
          placeholder: '+38 (0XX) XXX-XX-XX',
        })}
      </div>

      <fieldset>
        <legend className={LABEL}>{t.delivery}</legend>
        <Radio
          name="delivery"
          checked={delivery === 'pickup'}
          onChange={() => setDelivery('pickup')}
          label={t.pickup}
          hint={t.free}
        />
        <Radio
          name="delivery"
          checked={delivery === 'nova_poshta'}
          onChange={() => setDelivery('nova_poshta')}
          label={t.novaPoshta}
          hint={formatHryvnia(options.novaPoshtaUah)}
        />
      </fieldset>

      {delivery === 'nova_poshta' && (
        <div className="grid gap-4 sm:grid-cols-2">
          {field('city', { autoComplete: 'address-level2' })}
          {field('branch')}
        </div>
      )}

      {options.onlinePayment && (
        <fieldset>
          <legend className={LABEL}>{t.payment}</legend>
          <Radio
            name="payment"
            checked={payment === 'online'}
            onChange={() => setPayment('online')}
            label={t.online}
          />
          <Radio
            name="payment"
            checked={payment === 'manager'}
            onChange={() => setPayment('manager')}
            label={t.manager}
          />
        </fieldset>
      )}

      <div>
        <label htmlFor={`${id}-note`} className={LABEL}>
          {t.note}
        </label>
        <textarea
          id={`${id}-note`}
          name="note"
          rows={2}
          maxLength={1000}
          value={values.note}
          onChange={(event) => update('note', event.target.value)}
          className={cn(FIELD, 'py-2.5')}
        />
      </div>

      <dl className="space-y-2 border-t border-line pt-5 text-[15px]">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t.goods}</dt>
          <dd>{formatHryvnia(goodsTotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">{t.delivery}</dt>
          <dd>{deliveryCost > 0 ? formatHryvnia(deliveryCost) : t.free}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt className="font-semibold">{t.total}</dt>
          <dd className="font-display text-[30px] leading-none font-bold">
            {formatHryvnia(goodsTotal + deliveryCost)}
          </dd>
        </div>
      </dl>

      <Button
        type="submit"
        variant="accent"
        size="lg"
        className="w-full"
        disabled={pending || blocked}
      >
        {pending ? t.submitting : payment === 'online' ? t.submitOnline : t.submit}
      </Button>

      {blocked && <p className="text-[14px] text-muted">{t.blocked}</p>}
      {payment === 'manager' && !blocked && (
        <p className="text-[14px] text-muted">{t.managerNote}</p>
      )}
      {failure && (
        <p role="alert" className="text-[15px] text-danger">
          {failure} {t.orCall}{' '}
          <a href={site.phoneHref} className="font-semibold whitespace-nowrap underline">
            {site.phoneLabel}
          </a>
        </p>
      )}
    </form>
  )
}
