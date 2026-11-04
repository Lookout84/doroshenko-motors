import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { searchCatalog, type SearchType } from '../../../lib/search'

function asString(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (Array.isArray(value) && typeof value[0] === 'string') return value[0]
  return undefined
}

function asType(value: unknown): SearchType | undefined {
  const stringValue = asString(value)
  if (stringValue === 'engine' || stringValue === 'gearbox' || stringValue === 'part') {
    return stringValue
  }
  return undefined
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const q = (asString(req.query.q) ?? '').trim()
  const type = asType(req.query.type)

  const limitRaw = asString(req.query.limit)
  const parsedLimit = limitRaw ? Number.parseInt(limitRaw, 10) : 20
  const limit = Number.isNaN(parsedLimit) ? 20 : Math.min(Math.max(parsedLimit, 1), 60)

  if (!q) {
    res.json({ items: [], count: 0 })
    return
  }

  try {
    const { items, count } = await searchCatalog(q, { type, limit })
    res.json({ items, count })
  } catch {
    res.status(503).json({ message: 'Пошук тимчасово недоступний' })
  }
}
