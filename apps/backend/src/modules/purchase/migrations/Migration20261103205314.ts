import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261103205314 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table if not exists "purchase_order" ("id" text not null, "customer_name" text not null, "customer_phone" text not null, "note" text null, "total_uah" integer not null, "items" jsonb not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "purchase_order_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_purchase_order_deleted_at" ON "purchase_order" ("deleted_at") WHERE deleted_at IS NULL;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "purchase_order" cascade;`)
  }
}
