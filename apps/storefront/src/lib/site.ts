// Базова URL сайту для канонічних посилань, sitemap і robots.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3001'

export function absoluteUrl(path: string): string {
  const base = SITE_URL.replace(/\/+$/, '')
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${base}${normalized}`
}
