import type { MetadataRoute } from 'next'
import { getCatalog, getServices } from '@/lib/api'
import { absoluteUrl } from '@/lib/site'

// Динамічна карта сайту: бекенд-дані змінюються, тож не кешуємо.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/uk'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/uk/catalog'), changeFrequency: 'daily', priority: 0.9 },
    { url: absoluteUrl('/uk/services'), changeFrequency: 'weekly', priority: 0.8 },
  ]

  try {
    const items = await getCatalog()
    for (const item of items) {
      entries.push({
        url: absoluteUrl(`/uk/catalog/${item.handle}`),
        changeFrequency: 'weekly',
        priority: 0.8,
      })
    }
  } catch {
    // якщо бекенд недоступний — лишаємо статичні маршрути
  }

  try {
    const services = await getServices()
    for (const service of services) {
      entries.push({
        url: absoluteUrl(`/uk/services/${service.slug}`),
        changeFrequency: 'weekly',
        priority: 0.7,
      })
    }
  } catch {
    // якщо бекенд недоступний — лишаємо статичні маршрути
  }

  return entries
}
