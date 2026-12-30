import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { leadText, notifyManager } from '../../../lib/manager-notifications'
import { LEAD_MODULE } from '../../../modules/lead'
import LeadModuleService from '../../../modules/lead/service'
import { StoreCreateLead } from './validators'

/** Звернення з сайту: «Зворотний дзвінок» і «Повідомити про надходження». */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = StoreCreateLead.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ message: 'Перевірте номер телефону' })
    return
  }
  const input = parsed.data
  const leadService = req.scope.resolve(LEAD_MODULE) as LeadModuleService

  if (input.type === 'callback') {
    const lead = await leadService.createLeads({
      type: input.type,
      customer_name: input.customer_name || null,
      customer_phone: input.customer_phone,
    })
    void notifyManager(req.scope, leadText(lead))
    res.status(201).json({ created: true })
    return
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data } = await query.graph<'product'>({
    entity: 'product',
    fields: ['title', 'handle'],
    filters: { handle: input.product_handle },
  })
  const product = data[0] as unknown as { title: string; handle: string } | undefined
  if (!product) {
    res.status(404).json({ message: 'Товар не знайдено' })
    return
  }

  const lead = await leadService.createLeads({
    type: input.type,
    customer_phone: input.customer_phone,
    product_handle: product.handle,
    product_title: product.title,
  })
  void notifyManager(req.scope, leadText(lead))
  res.status(201).json({ created: true })
}
