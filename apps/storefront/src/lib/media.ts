import { BACKEND_URL } from '@/lib/medusa/config'

/** Домен файлового сховища, якщо фото віддає не сам бекенд (S3, CDN). */
const MEDIA_URL = process.env.NEXT_PUBLIC_MEDIA_URL

/**
 * Чи можна стискати фото через next/image. Оптимізатор приймає лише дозволені в
 * next.config.ts домени й відмовляється від локальних адрес; решту віддаємо як є.
 */
export function isOptimizable(src: string): boolean {
  try {
    const { hostname, host } = new URL(src)
    if (hostname === 'localhost' || hostname === '127.0.0.1') return false
    return [BACKEND_URL, MEDIA_URL].some((url) => url && new URL(url).host === host)
  } catch {
    return false
  }
}

export type VideoSource = { kind: 'youtube'; id: string } | { kind: 'file'; url: string }

/** Розпізнає YouTube (watch, youtu.be, shorts, embed); решта http(s) — пряме посилання на файл. */
export function parseVideo(value: string | null): VideoSource | null {
  if (!value) return null
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null

  const host = url.hostname.replace(/^(www|m)\./, '')
  if (host !== 'youtu.be' && host !== 'youtube.com') return { kind: 'file', url: url.href }

  const [first, second] = url.pathname.split('/').filter(Boolean)
  const id =
    host === 'youtu.be'
      ? first
      : first === 'shorts' || first === 'embed'
        ? second
        : url.searchParams.get('v')
  return id && /^[\w-]{6,20}$/.test(id) ? { kind: 'youtube', id } : null
}
