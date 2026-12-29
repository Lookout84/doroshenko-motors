import type { Context } from '@medusajs/framework/types'
import type { EntityManager } from '@medusajs/framework/mikro-orm/postgresql'
import { InjectTransactionManager, MedusaContext, MedusaService } from '@medusajs/framework/utils'
import { PurchaseOrder } from './models/purchase-order'

export type OrderStatus = 'new' | 'confirmed' | 'attention' | 'cancelled'

class PurchaseModuleService extends MedusaService({
  PurchaseOrder,
}) {
  /** Атомарний перехід статусу; false — замовлення вже не в одному зі станів from. */
  @InjectTransactionManager()
  async transitionStatus(
    id: string,
    from: OrderStatus[],
    to: OrderStatus,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<boolean> {
    const manager = context.transactionManager as EntityManager
    const rows = await manager.execute<Array<{ id: string }>>(
      `update "purchase_order" set "status" = ?, "updated_at" = now()
       where "id" = ? and "status" in (${from.map(() => '?').join(', ')}) returning "id"`,
      [to, id, ...from]
    )
    return rows.length > 0
  }

  /**
   * Записує результат платежу. Оплачене замовлення не можна перевести в failed
   * запізнілим повідомленням про попередню невдалу спробу.
   */
  @InjectTransactionManager()
  async recordPayment(
    id: string,
    outcome: 'paid' | 'failed' | 'refunded',
    reference: string | null,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<boolean> {
    const allowedFrom = {
      paid: ['pending', 'failed', 'paid'],
      failed: ['pending', 'failed'],
      refunded: ['pending', 'failed', 'paid', 'refunded'],
    }[outcome]
    const manager = context.transactionManager as EntityManager
    const rows = await manager.execute<Array<{ id: string }>>(
      `update "purchase_order" set "payment_status" = ?, "payment_provider" = 'liqpay',
         "payment_reference" = coalesce(?, "payment_reference"),
         "paid_at" = case when ? = 'paid' then coalesce("paid_at", now()) else "paid_at" end,
         "updated_at" = now()
       where "id" = ? and "payment_status" in (${allowedFrom.map(() => '?').join(', ')})
       returning "id"`,
      [outcome, reference, outcome, id, ...allowedFrom]
    )
    return rows.length > 0
  }

  /** Скасовує неоплачені онлайн-замовлення, час оплати яких минув до deadline. */
  @InjectTransactionManager()
  async cancelUnpaid(
    deadline: Date,
    @MedusaContext() context: Context<EntityManager> = {}
  ): Promise<number> {
    const manager = context.transactionManager as EntityManager
    const rows = await manager.execute<Array<{ id: string }>>(
      `update "purchase_order" set "status" = 'cancelled', "updated_at" = now()
       where "status" = 'new' and "payment_method" = 'online'
         and "payment_status" in ('pending', 'failed') and "payment_expires_at" <= ?
       returning "id"`,
      [deadline]
    )
    return rows.length
  }
}

export default PurchaseModuleService
