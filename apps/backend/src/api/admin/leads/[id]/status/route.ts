import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { LEAD_MODULE } from '../../../../../modules/lead'
import LeadModuleService from '../../../../../modules/lead/service'
import { AdminUpdateLeadStatus } from '../../validators'

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminUpdateLeadStatus.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ message: 'Невірний статус' })
    return
  }

  const leadService = req.scope.resolve(LEAD_MODULE) as LeadModuleService
  const updated = await leadService.updateLeads({
    selector: { id: req.params.id as string },
    data: { status: parsed.data.status },
  })
  if (updated.length === 0) {
    res.status(404).json({ message: 'Звернення не знайдено' })
    return
  }

  res.json({ lead: updated[0] })
}
