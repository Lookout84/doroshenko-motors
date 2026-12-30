import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261104162141 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "purchase_order" add column if not exists "payment_status" text check ("payment_status" in ('pending', 'paid', 'failed')) not null default 'pending', add column if not exists "payment_provider" text null, add column if not exists "payment_reference" text null, add column if not exists "paid_at" timestamptz null;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table if exists "purchase_order" drop column if exists "payment_status", drop column if exists "payment_provider", drop column if exists "payment_reference", drop column if exists "paid_at";`
    )
  }
}
