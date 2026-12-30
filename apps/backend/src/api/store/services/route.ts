import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { SERVICE_MODULE } from '../../../modules/service'
import ServiceModuleService from '../../../modules/service/service'

interface ServiceListItem {
  id: string
  slug: string
  title: string
  description: string | null
  price_from: number
  duration_hours: number
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const serviceService = req.scope.resolve(SERVICE_MODULE) as ServiceModuleService
  const services = await serviceService.listServices({ is_active: true })

  const items: ServiceListItem[] = services.map((service) => ({
    id: service.id,
    slug: service.slug,
    title: service.title,
    description: service.description,
    price_from: service.price_from,
    duration_hours: service.duration_hours,
  }))

  res.json({ services: items })
}
