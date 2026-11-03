import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { SERVICE_MODULE } from '../../../../../modules/service'
import ServiceModuleService from '../../../../../modules/service/service'

interface BookBody {
  customer_name?: unknown
  customer_phone?: unknown
  preferred_date?: unknown
  note?: unknown
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const serviceService = req.scope.resolve(SERVICE_MODULE) as ServiceModuleService
  const slug = req.params.slug as string
  const body = (req.body ?? {}) as BookBody

  const customerName = typeof body.customer_name === 'string' ? body.customer_name.trim() : ''
  const customerPhone = typeof body.customer_phone === 'string' ? body.customer_phone.trim() : ''
  const preferredDateRaw = typeof body.preferred_date === 'string' ? body.preferred_date : ''
  const note =
    typeof body.note === 'string' && body.note.trim() !== '' ? body.note.trim() : undefined

  if (!customerName || !customerPhone || !preferredDateRaw) {
    res.status(400).json({ message: 'Заповніть ім’я, телефон і дату' })
    return
  }

  const preferredDate = new Date(preferredDateRaw)
  if (Number.isNaN(preferredDate.getTime())) {
    res.status(400).json({ message: 'Некоректна дата' })
    return
  }

  const services = await serviceService.listServices({ slug, is_active: true })
  const service = services[0]
  if (!service) {
    res.status(404).json({ message: 'Послугу не знайдено' })
    return
  }

  const booking = await serviceService.createServiceBookings({
    service_id: service.id,
    customer_name: customerName,
    customer_phone: customerPhone,
    preferred_date: preferredDate,
    note,
  })

  res.status(201).json({
    booking: {
      id: booking.id,
      status: booking.status,
      preferred_date: booking.preferred_date,
    },
  })
}
