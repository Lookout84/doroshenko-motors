import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { reindexCatalog } from '../../../../lib/search-index'

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const count = await reindexCatalog(req.scope)
    res.json({ indexed: count })
  } catch {
    res.status(503).json({ message: 'Не вдалося переіндексувати пошук' })
  }
}
