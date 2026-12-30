import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { buildFacets, loadCatalogCards } from '../../../../lib/store-catalog'

/** Опції фільтрів (марки, моделі за маркою, роки) для сайдбара й мобільної шторки. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const type = typeof req.query.type === 'string' ? req.query.type : undefined
  const cards = await loadCatalogCards(req.scope)
  const filtered = type ? cards.filter((card) => card.type === type) : cards
  res.json(buildFacets(filtered))
}
