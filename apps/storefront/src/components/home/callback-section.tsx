'use client'

import { PhoneLeadForm } from '@/components/content/phone-lead-form'
import { Container } from '@/components/ui/container'
import { Section } from '@/components/ui/section'
import { uk } from '@/i18n/uk'

/** «Зворотний дзвінок» на головній; сюди веде кнопка в шапці. */
export function CallbackSection() {
  const t = uk.home.callback
  return (
    <Section id="callback" className="bg-paper">
      <Container className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <h2 className="text-[32px] leading-none md:text-h2">{t.title}</h2>
          <p className="mt-4 max-w-[460px] text-[16px] leading-relaxed text-muted">{t.lead}</p>
        </div>
        <div className="rounded-panel border border-line bg-card p-5 md:p-8">
          <PhoneLeadForm
            withName
            submitLabel={t.submit}
            successText={t.success}
            toLead={({ name, phone }) => ({
              type: 'callback',
              customer_name: name || undefined,
              customer_phone: phone,
            })}
          />
        </div>
      </Container>
    </Section>
  )
}
