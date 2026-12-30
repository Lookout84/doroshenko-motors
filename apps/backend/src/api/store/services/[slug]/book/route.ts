import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { bookingText, notifyManager } from '../../../../../lib/manager-notifications'
import { SERVICE_MODULE } from '../../../../../modules/service'
import ServiceModuleService from '../../../../../modules/service/service'
import { StoreCreateServiceBooking } from './validators'

/** Заявка на запис: контакти клієнта, авто, бажана дата та джерело двигуна. */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = StoreCreateServiceBooking.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({
      message: 'Перевірте дані заявки',
      errors: parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    })
    return
  }

  const serviceService = req.scope.resolve(SERVICE_MODULE) as ServiceModuleService
  const slug = req.params.slug as string

  const services = await serviceService.listServices({ slug, is_active: true })
  const service = services[0]
  if (!service) {
    res.status(404).json({ message: 'Послугу не знайдено' })
    return
  }

  const { preferred_date, note, ...details } = parsed.data
  const booking = await serviceService.createServiceBookings({
    ...details,
    service_id: service.id,
    preferred_date: new Date(preferred_date),
    note: note || null,
  })

  void notifyManager(req.scope, bookingText(booking, service.title))
  res.status(201).json({
    booking: {
      id: booking.id,
      status: booking.status,
      preferred_date: booking.preferred_date,
    },
  })
}
