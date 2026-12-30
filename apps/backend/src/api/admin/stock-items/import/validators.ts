import { z } from '@medusajs/framework/zod'

export const AdminImportInventory = z.object({
  csv: z.string().min(1, 'CSV порожній'),
})
