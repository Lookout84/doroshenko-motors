import type { ExecArgs } from '@medusajs/framework/types'
import { setupStore } from '../lib/store-setup'

/** Перше налаштування магазину на новому сервері (без тестових товарів). */
export default async function run({ container }: ExecArgs) {
  const { publishableKey } = await setupStore(container)
  console.log(`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${publishableKey}`)
}
