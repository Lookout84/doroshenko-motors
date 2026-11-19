import type { MetadataRoute } from 'next'
import { getAllProducts, productHref, getMakes } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

/** Карта сайту нового дизайну: статичні сторінки, марки та картки позицій. */
export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/dviguny'), changeFrequency: 'daily', priority: 0.9 },
    { url: absoluteUrl('/zamina-dviguna'), changeFrequency: 'weekly', priority: 0.8 },
  ]

  for (const make of getMakes()) {
    entries.push({
      url: absoluteUrl(`/dviguny/${make.slug}`),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  for (const product of getAllProducts()) {
    entries.push({
      url: absoluteUrl(productHref(product)),
      changeFrequency: 'weekly',
      priority: product.status === 'sold' ? 0.4 : 0.8,
    })
  }

  return entries
}
