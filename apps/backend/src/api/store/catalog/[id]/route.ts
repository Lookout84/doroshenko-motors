import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { loadCatalogProduct, toCatalogDetail } from '../../../../lib/store-catalog'

/** Деталі позиції за handle (або id) для сторінки товару. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const id = req.params.id as string
  const product = await loadCatalogProduct(req.scope, id)
  const detail = product ? toCatalogDetail(product) : null
  if (!detail) {
    res.status(404).json({ message: 'Товар не знайдено' })
    return
  }
  res.json({ item: detail })
}
