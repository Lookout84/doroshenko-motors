import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { SERVICE_MODULE } from '../../../../../modules/service'
import ServiceModuleService from '../../../../../modules/service/service'
import { AdminUpdateServiceBookingStatus } from '../../validators'

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminUpdateServiceBookingStatus.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ message: 'Невірний статус' })
    return
  }

  const serviceService = req.scope.resolve(SERVICE_MODULE) as ServiceModuleService
  const updated = await serviceService.updateServiceBookings({
    selector: { id: req.params.id as string },
    data: { status: parsed.data.status },
  })

  if (updated.length === 0) {
    res.status(404).json({ message: 'Запис не знайдено' })
    return
  }

  res.json({ booking: updated[0] })
}
