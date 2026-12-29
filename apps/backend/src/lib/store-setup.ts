import type { MedusaContainer } from '@medusajs/framework/types'
import { Modules } from '@medusajs/framework/utils'
import {
  createApiKeysWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
} from '@medusajs/medusa/core-flows'
import { SERVICE_MODULE } from '../modules/service'
import ServiceModuleService from '../modules/service/service'

const STOREFRONT_KEY_TITLE = 'Storefront'

const SERVICES = [
  {
    title: 'Заміна двигуна',
    slug: 'zamena-dvyguna',
    description: 'Заміна двигуна під ключ з гарантією на роботи.',
    price_from: 400_000,
    duration_hours: 16,
  },
  {
    title: 'Заміна двигуна + діагностика',
    slug: 'zamena-dvyguna-diagnostyka',
    description: 'Заміна двигуна з повною комп’ютерною діагностикою.',
    price_from: 550_000,
    duration_hours: 20,
  },
]

export interface StoreSetup {
  salesChannelId: string
  /** Публічний ключ для NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY. */
  publishableKey: string
}

/** Те, без чого магазин не працює: канал продажів, регіон, послуги, ключ. Повтор безпечний. */
export async function setupStore(container: MedusaContainer): Promise<StoreSetup> {
  const salesChannelService = container.resolve(Modules.SALES_CHANNEL)
  let [salesChannel] = await salesChannelService.listSalesChannels({ name: 'Default' })
  if (!salesChannel) {
    salesChannel = await salesChannelService.createSalesChannels({ name: 'Default' })
  }

  const regionService = container.resolve(Modules.REGION)
  let [region] = await regionService.listRegions({ currency_code: 'uah' })
  if (!region) {
    region = await regionService.createRegions({
      name: 'Ukraine',
      currency_code: 'uah',
      countries: ['ua'],
    })
  }

  const storeService = container.resolve(Modules.STORE)
  const [store] = await storeService.listStores()
  await storeService.updateStores(store.id, {
    default_sales_channel_id: salesChannel.id,
    default_region_id: region.id,
  })

  const serviceService = container.resolve(SERVICE_MODULE) as ServiceModuleService
  const existing = new Set((await serviceService.listServices()).map((service) => service.slug))
  for (const service of SERVICES) {
    if (!existing.has(service.slug)) await serviceService.createServices(service)
  }

  const apiKeyService = container.resolve(Modules.API_KEY)
  const keys = await apiKeyService.listApiKeys({ type: 'publishable', title: STOREFRONT_KEY_TITLE })
  let apiKey = keys.find((key) => !key.revoked_at)
  if (!apiKey) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: { api_keys: [{ title: STOREFRONT_KEY_TITLE, type: 'publishable', created_by: '' }] },
    })
    apiKey = result[0]
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: { id: apiKey.id, add: [salesChannel.id] },
    })
  }

  return { salesChannelId: salesChannel.id, publishableKey: apiKey.token }
}
