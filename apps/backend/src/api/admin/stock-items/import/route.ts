import type { MedusaRequest, MedusaResponse } from '@medusajs/framework/http'
import {
  importInventoryRows,
  InventoryImportError,
  parseInventoryCsv,
} from '../../../../lib/inventory-import'
import { AdminImportInventory } from './validators'

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const parsed = AdminImportInventory.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({ message: parsed.error.issues[0]?.message ?? 'Некоректний запит' })
    return
  }

  let rows
  try {
    rows = parseInventoryCsv(parsed.data.csv)
  } catch (error) {
    if (error instanceof InventoryImportError) {
      res.status(400).json({ message: error.message })
      return
    }
    throw error
  }

  if (rows.length === 0) {
    res.status(400).json({ message: 'У файлі немає рядків з даними' })
    return
  }

  try {
    const result = await importInventoryRows(req.scope, rows)
    res.json(result)
  } catch (error) {
    res.status(500).json({ message: `Помилка імпорту: ${(error as Error).message}` })
  }
}
