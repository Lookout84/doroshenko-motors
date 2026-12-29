import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { loadCatalogCards, parseCatalogQuery, queryCatalog } from '../../../lib/store-catalog'

/**
 * Каталог для storefront: фільтри, сортування й пагінація.
 * Параметри збігаються з URL-фільтрами сторінки /dviguny.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = parseCatalogQuery(req.query as Record<string, unknown>)
  const cards = await loadCatalogCards(req.scope)
  res.json(queryCatalog(cards, query))
}
