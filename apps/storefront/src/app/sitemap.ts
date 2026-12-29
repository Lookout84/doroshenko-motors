import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { getAllProducts, getFacets, productHref } from '@/lib/data'
import { absoluteUrl } from '@/lib/site'

export const dynamic = 'force-dynamic'

/** Карта сайту нового дизайну: статичні сторінки, марки та картки позицій. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), changeFrequency: 'daily', priority: 1 },
    { url: absoluteUrl('/dviguny'), changeFrequency: 'daily', priority: 0.9 },
    { url: absoluteUrl('/zamina-dviguna'), changeFrequency: 'weekly', priority: 0.8 },
  ]

  if (site.policiesReady) {
    for (const path of ['/garantiya', '/dostavka']) {
      entries.push({ url: absoluteUrl(path), changeFrequency: 'monthly', priority: 0.4 })
    }
  }

  const [facets, products] = await Promise.all([getFacets('engine'), getAllProducts()])

  for (const make of facets.makes) {
    entries.push({
      url: absoluteUrl(`/dviguny/${make.slug}`),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }

  for (const product of products) {
    entries.push({
      url: absoluteUrl(productHref(product)),
      changeFrequency: 'weekly',
      priority: product.status === 'sold' ? 0.4 : 0.8,
    })
  }

  return entries
}
