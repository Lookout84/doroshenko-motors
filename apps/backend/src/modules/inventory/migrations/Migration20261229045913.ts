import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261229045913 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "stock_item" add column if not exists "reservation_token_hash" text null, add column if not exists "order_id" text null;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table if exists "stock_item" drop column if exists "reservation_token_hash", drop column if exists "order_id";`
    )
  }
}
