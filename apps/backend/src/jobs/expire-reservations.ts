import type { MedusaContainer } from '@medusajs/framework/types'
import { ContainerRegistrationKeys } from '@medusajs/framework/utils'
import { expireReservations } from '../lib/orders'

export const config = {
  name: 'expire-reservations',
  schedule: '*/5 * * * *',
}

export default async function expireReservationsJob(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const { released, cancelled } = await expireReservations(container)

  if (released > 0 || cancelled > 0) {
    logger.info(`Знято резервів: ${released}, скасовано неоплачених замовлень: ${cancelled}`)
  }
}
