import type { ExecArgs } from '@medusajs/framework/types'
import { expireReservations } from '../lib/orders'

/** Те саме, що job expire-reservations, але на вимогу. */
export default async function run({ container }: ExecArgs) {
  const { released, cancelled } = await expireReservations(container)
  console.log(`Знято резервів: ${released}, скасовано замовлень: ${cancelled}`)
}
