'use client'

import { PhoneLeadForm } from '@/components/content/phone-lead-form'
import { uk } from '@/i18n/uk'

/** Форма «Повідомити про надходження» для проданої позиції. */
export function NotifyForm({ handle }: { handle: string }) {
  return (
    <div className="mt-5">
      <PhoneLeadForm
        submitLabel={uk.sold.submit}
        successText={uk.sold.success}
        toLead={({ phone }) => ({
          type: 'restock',
          customer_phone: phone,
          product_handle: handle,
        })}
      />
    </div>
  )
}
