import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { SERVICE_MODULE } from '../../../modules/service'
import ServiceModuleService from '../../../modules/service/service'
import { AdminServiceBookingsQuery } from './validators'

/** Записи на сервіс, новіші перші; фільтр за статусом і пагінація. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminServiceBookingsQuery.safeParse(req.query)
  if (!parsed.success) {
    res.status(400).json({ message: 'Невірні параметри фільтрації' })
    return
  }

  const { status, limit = 50, offset = 0 } = parsed.data
  const serviceService = req.scope.resolve(SERVICE_MODULE) as ServiceModuleService

  const [bookings, count] = await serviceService.listAndCountServiceBookings(
    status ? { status } : {},
    { take: limit, skip: offset, order: { created_at: 'DESC' }, relations: ['service'] }
  )

  res.json({ bookings, count, limit, offset })
}
