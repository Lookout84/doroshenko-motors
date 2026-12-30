import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { LEAD_MODULE } from '../../../modules/lead'
import LeadModuleService from '../../../modules/lead/service'
import { AdminLeadsQuery } from './validators'

/** Звернення з сайту, новіші перші; фільтр за статусом і пагінація. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminLeadsQuery.safeParse(req.query)
  if (!parsed.success) {
    res.status(400).json({ message: 'Невірні параметри фільтрації' })
    return
  }

  const { status, limit = 50, offset = 0 } = parsed.data
  const leadService = req.scope.resolve(LEAD_MODULE) as LeadModuleService
  const [leads, count] = await leadService.listAndCountLeads(status ? { status } : {}, {
    take: limit,
    skip: offset,
    order: { created_at: 'DESC' },
  })

  res.json({ leads, count, limit, offset })
}
