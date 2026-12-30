import { createHash, timingSafeEqual } from 'node:crypto'
import { isIPv6 } from 'node:net'
import type { MedusaNextFunction, MedusaRequest, MedusaResponse } from '@medusajs/framework/http'

interface RateLimit {
  /** Лічильник: ліміти різних дій незалежні. */
  name: string
  max: number
  windowMs: number
}

interface Counter {
  count: number
  resetAt: number
}

/** Лічильники в пам'яті процесу: розраховано на один екземпляр бекенду. */
const counters = new Map<string, Counter>()
const SWEEP_SIZE = 10_000

function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest()
}

/** Запит прийшов від нашої вітрини, а не напряму з інтернету. */
function isFromStorefront(req: MedusaRequest): boolean {
  const secret = process.env.STOREFRONT_PROXY_SECRET
  const provided = req.headers['x-storefront-secret']
  return (
    Boolean(secret) &&
    typeof provided === 'string' &&
    timingSafeEqual(sha256(provided), sha256(secret as string))
  )
}

/** IPv6-клієнт зазвичай володіє цілою мережею /64, тому рахуємо її як одну адресу. */
export function addressKey(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip)
  if (mapped) return mapped[1]
  if (!isIPv6(ip)) return ip
  const [head, tail] = ip.toLowerCase().split('::')
  const left = head ? head.split(':') : []
  const right = tail ? tail.split(':') : []
  const zeros = ip.includes('::')
    ? Array(Math.max(0, 8 - left.length - right.length)).fill('0')
    : []
  return [...left, ...zeros, ...right]
    .slice(0, 4)
    .map((group) => group.replace(/^0+(?=.)/, ''))
    .join(':')
}

/**
 * Адреса відвідувача. Вітрина звертається до бекенду від свого імені, тому передає адресу
 * клієнта заголовком; без спільного секрету йому не віримо, інакше ліміт обходився б підміною.
 */
function clientKey(req: MedusaRequest): string {
  const forwarded = req.headers['x-client-ip']
  const ip = isFromStorefront(req) && typeof forwarded === 'string' ? forwarded : (req.ip ?? '')
  return addressKey(ip)
}

/** Обмежує кількість запитів з однієї адреси; понад ліміт — 429 із Retry-After. */
export function rateLimit({ name, max, windowMs }: RateLimit) {
  return (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction): void => {
    const now = Date.now()
    if (counters.size > SWEEP_SIZE) {
      for (const [key, counter] of counters) if (counter.resetAt <= now) counters.delete(key)
    }

    const key = `${name}:${clientKey(req)}`
    const current = counters.get(key)
    const counter =
      current && current.resetAt > now ? current : { count: 0, resetAt: now + windowMs }
    counter.count += 1
    counters.set(key, counter)

    if (counter.count > max) {
      res.setHeader('Retry-After', String(Math.ceil((counter.resetAt - now) / 1000)))
      res.status(429).json({ message: 'Забагато спроб. Спробуйте пізніше або зателефонуйте нам.' })
      return
    }
    next()
  }
}
