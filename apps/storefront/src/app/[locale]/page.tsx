import type { Metadata } from 'next'
import type { Locale } from '@doroshenko-motors/shared'
import { getDictionary } from '@/i18n/dictionaries'
import { sdk } from '@/lib/medusa/sdk'

interface StoreInfo {
  ok: boolean
  productCount: number
}

async function getStoreInfo(): Promise<StoreInfo> {
  try {
    const { count } = await sdk.store.product.list({ limit: 1, fields: 'id' })
    return { ok: true, productCount: count ?? 0 }
  } catch {
    return { ok: false, productCount: 0 }
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>
}): Promise<Metadata> {
  const { locale } = await params
  const dict = getDictionary(locale)
  return {
    title: dict.seo.homeTitle,
    description: dict.seo.homeDescription,
    alternates: { canonical: `/${locale}` },
  }
}

export default async function HomePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  const dict = getDictionary(locale)
  const { ok, productCount } = await getStoreInfo()

  return (
    <div>
      <section className="bg-zinc-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-24">
          <h1 className="max-w-2xl text-4xl font-bold leading-tight">{dict.home.title}</h1>
          <p className="mt-4 max-w-xl text-lg text-zinc-300">{dict.home.subtitle}</p>
          <p className="mt-6 text-sm font-medium text-zinc-400">{dict.home.stockHint}</p>
          <button
            type="button"
            className="mt-8 inline-flex items-center rounded-md bg-brand px-6 py-3 text-sm font-semibold text-white"
          >
            {dict.home.cta}
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <p
          className={`rounded-md border px-4 py-3 text-sm ${
            ok
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-amber-200 bg-amber-50 text-amber-800'
          }`}
        >
          {ok ? dict.status.ok.replace('{count}', String(productCount)) : dict.status.error}
        </p>
      </section>
    </div>
  )
}

export const dynamic = 'force-dynamic'
