import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261229045914 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "purchase_order" drop constraint if exists "purchase_order_payment_status_check";`
    )

    this.addSql(
      `alter table if exists "purchase_order" add column if not exists "status" text check ("status" in ('new', 'confirmed', 'attention', 'cancelled')) not null default 'new', add column if not exists "payment_method" text check ("payment_method" in ('online', 'manager')) not null default 'manager', add column if not exists "payment_expires_at" timestamptz null;`
    )
    this.addSql(
      `alter table if exists "purchase_order" add constraint "purchase_order_payment_status_check" check("payment_status" in ('pending', 'paid', 'failed', 'refunded'));`
    )
    // Раніше позиції ставали проданими одразу при оформленні, тому наявні замовлення — підтверджені
    this.addSql(`update "purchase_order" set "status" = 'confirmed';`)
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table if exists "purchase_order" drop constraint if exists "purchase_order_payment_status_check";`
    )

    this.addSql(
      `alter table if exists "purchase_order" drop column if exists "status", drop column if exists "payment_method", drop column if exists "payment_expires_at";`
    )

    this.addSql(
      `alter table if exists "purchase_order" add constraint "purchase_order_payment_status_check" check("payment_status" in ('pending', 'paid', 'failed'));`
    )
  }
}
