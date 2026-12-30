import { createHash, randomUUID } from 'node:crypto'
import type { Context } from '@medusajs/framework/types'
import type { EntityManager } from '@medusajs/framework/mikro-orm/postgresql'
import { InjectTransactionManager, MedusaContext, MedusaService } from '@medusajs/framework/utils'
import { StockItem } from './models/stock-item'

export type StockStatus = 'available' | 'reserved' | 'sold'

export interface Reservation {
  token: string
  reservedUntil: Date
}

export interface HeldItem {
  stockItemId: string
  token: string
}

/** Позицію не вдалося закріпити за замовленням: резерв чужий, сплив або вже використаний. */
export class HoldConflictError extends Error {
  constructor(readonly stockItemId: string) {
    super(`Stock item ${stockItemId} is not reserved by this customer`)
    this.name = 'HoldConflictError'
  }
}

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex')
}

/**
 * Переходи статусів виконуються одним UPDATE … WHERE … RETURNING. Згенерований
 * updateStockItems({ selector }) спершу читає рядки, а потім оновлює їх за id, тому
 * не захищає від двох одночасних покупців.
 */
class InventoryModuleService extends MedusaService({
  StockItem,
}) {
  @InjectTransactionManager()
  protected async updateReturningIds(
    sql: string,
    params: unknown[],
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<string[]> {
    const manager = context.transactionManager as EntityManager
    const rows = await manager.execute<Array<{ id: string }>>(
      `update "stock_item" set "updated_at" = now(), ${sql} and "deleted_at" is null returning "id"`,
      params
    )
    return rows.map((row) => row.id)
  }

  /** Резервує вільну позицію; null — якщо її вже зайнято. */
  @InjectTransactionManager()
  async reserveStockItem(
    id: string,
    ttlMs: number,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<Reservation | null> {
    const token = randomUUID()
    const reservedUntil = new Date(Date.now() + ttlMs)
    const updated = await this.updateReturningIds(
      `"status" = 'reserved', "reserved_until" = ?, "reservation_token_hash" = ?
       where "id" = ? and ("status" = 'available'
         or ("status" = 'reserved' and "order_id" is null and "reserved_until" <= now()))`,
      [reservedUntil, hashToken(token), id],
      context
    )
    return updated.length > 0 ? { token, reservedUntil } : null
  }

  /** Знімає резерв покупця (видалення з кошика). */
  @InjectTransactionManager()
  async releaseReservation(
    id: string,
    token: string,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<boolean> {
    const updated = await this.updateReturningIds(
      `"status" = 'available', "reserved_until" = null, "reservation_token_hash" = null
       where "id" = ? and "status" = 'reserved' and "order_id" is null
         and "reservation_token_hash" = ?`,
      [id, hashToken(token)],
      context
    )
    return updated.length > 0
  }

  /**
   * Закріплює всі позиції за замовленням або жодної (транзакція відкочується).
   * until = null — утримувати, доки менеджер не підтвердить чи не скасує замовлення.
   */
  @InjectTransactionManager()
  async holdForOrder(
    orderId: string,
    items: HeldItem[],
    until: Date | null,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<void> {
    // Сталий порядок блокування рядків, щоб зустрічні замовлення не дали взаємного блокування
    const sorted = [...items].sort((a, b) => a.stockItemId.localeCompare(b.stockItemId))
    for (const item of sorted) {
      const updated = await this.updateReturningIds(
        `"order_id" = ?, "reserved_until" = ?, "reservation_token_hash" = null
         where "id" = ? and "status" = 'reserved' and "order_id" is null
           and "reservation_token_hash" = ?`,
        [orderId, until, item.stockItemId, hashToken(item.token)],
        context
      )
      if (updated.length === 0) throw new HoldConflictError(item.stockItemId)
    }
  }

  /** Позначає позиції замовлення проданими; повторний виклик безпечний. Повертає їх кількість. */
  @InjectTransactionManager()
  async sellForOrder(
    orderId: string,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<number> {
    const updated = await this.updateReturningIds(
      `"status" = 'sold', "sold_at" = coalesce("sold_at", now()), "reserved_until" = null
       where "order_id" = ? and "status" in ('reserved', 'sold')`,
      [orderId],
      context
    )
    return updated.length
  }

  /** Повертає позиції замовлення в продаж. */
  @InjectTransactionManager()
  async releaseForOrder(
    orderId: string,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<number> {
    const updated = await this.updateReturningIds(
      `"status" = 'available', "sold_at" = null, "reserved_until" = null,
       "reservation_token_hash" = null, "order_id" = null
       where "order_id" = ?`,
      [orderId],
      context
    )
    return updated.length
  }

  /** Знімає всі прострочені резерви: і кошиків, і неоплачених замовлень. */
  @InjectTransactionManager()
  async releaseExpired(@MedusaContext() context: Context<EntityManager> = {}): Promise<number> {
    const updated = await this.updateReturningIds(
      `"status" = 'available', "reserved_until" = null, "reservation_token_hash" = null,
       "order_id" = null
       where "status" = 'reserved' and "reserved_until" <= now()`,
      [],
      context
    )
    return updated.length
  }

  /** Ручна зміна статусу в адмінці; false — позиція належить замовленню або не існує. */
  @InjectTransactionManager()
  async setStatusManually(
    id: string,
    status: StockStatus,
    reservedUntil: Date | null,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<boolean> {
    const updated = await this.updateReturningIds(
      `"status" = ?, "reserved_until" = ?, "reservation_token_hash" = null, "sold_at" = ?
       where "id" = ? and "order_id" is null`,
      [status, reservedUntil, status === 'sold' ? new Date() : null, id],
      context
    )
    return updated.length > 0
  }
}

export default InventoryModuleService
