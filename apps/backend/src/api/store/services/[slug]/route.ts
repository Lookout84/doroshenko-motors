import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { SERVICE_MODULE } from '../../../../modules/service'
import ServiceModuleService from '../../../../modules/service/service'

interface ServiceDetail {
  id: string
  slug: string
  title: string
  description: string | null
  price_from: number
  duration_hours: number
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const serviceService = req.scope.resolve(SERVICE_MODULE) as ServiceModuleService
  const slug = req.params.slug as string

  const services = await serviceService.listServices({ slug, is_active: true })
  const service = services[0]

  if (!service) {
    res.status(404).json({ message: 'Послугу не знайдено' })
    return
  }

  const detail: ServiceDetail = {
    id: service.id,
    slug: service.slug,
    title: service.title,
    description: service.description,
    price_from: service.price_from,
    duration_hours: service.duration_hours,
  }

  res.json({ service: detail })
}
