import { Migration } from '@medusajs/framework/mikro-orm/migrations'

/** Поля картки товару для нового storefront: країна донора, комплектація, дата продажу. */
export class Migration20261228010000 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "stock_item" add column if not exists "donor_country" text null;`
    )
    this.addSql(
      `alter table if exists "stock_item" add column if not exists "equipment" text[] null;`
    )
    this.addSql(
      `alter table if exists "stock_item" add column if not exists "sold_at" timestamptz null;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "stock_item" drop column if exists "donor_country";`)
    this.addSql(`alter table if exists "stock_item" drop column if exists "equipment";`)
    this.addSql(`alter table if exists "stock_item" drop column if exists "sold_at";`)
  }
}
