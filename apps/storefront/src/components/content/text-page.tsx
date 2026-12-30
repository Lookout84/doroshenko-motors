import type { ReactNode } from 'react'
import { PageShell } from '@/components/layout/page-shell'
import { Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Container } from '@/components/ui/container'
import { site } from '@/config/site'
import { uk } from '@/i18n/uk'

export interface TextSection {
  title: string
  items: readonly string[]
}

interface TextPageProps {
  title: string
  lead: string
  sections: readonly TextSection[]
  children?: ReactNode
}

/** Інформаційна сторінка: вступ, розділи списками й телефон. */
export function TextPage({ title, lead, sections, children }: TextPageProps) {
  return (
    <PageShell>
      <Container className="py-6 pb-12 md:py-8 md:pb-20">
        <Breadcrumbs items={[{ label: uk.nav.home, href: '/' }, { label: title }]} />
        <h1 className="mt-4 text-[40px] leading-none md:text-h1">{title}</h1>
        <p className="mt-5 max-w-[760px] text-[17px] leading-relaxed text-muted">{lead}</p>

        <div className="mt-8 grid max-w-[1000px] gap-5 md:grid-cols-2">
          {sections.map((section) => (
            <section key={section.title} className="rounded-panel border border-line bg-card p-6">
              <h2 className="text-[26px] leading-none">{section.title}</h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px] leading-relaxed">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {children}

        <p className="mt-8 text-[15px] text-muted">
          {uk.order.questions}{' '}
          <a href={site.phoneHref} className="font-semibold text-ink hover:underline">
            {site.phoneLabel}
          </a>
        </p>
      </Container>
    </PageShell>
  )
}
