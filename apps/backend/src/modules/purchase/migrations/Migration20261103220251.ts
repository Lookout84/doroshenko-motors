import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261103220251 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "purchase_order" add column if not exists "delivery_method" text check ("delivery_method" in ('pickup', 'nova_poshta')) not null default 'pickup', add column if not exists "delivery_city" text null, add column if not exists "delivery_branch" text null, add column if not exists "delivery_cost_uah" integer not null default 0;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table if exists "purchase_order" drop column if exists "delivery_method", drop column if exists "delivery_city", drop column if exists "delivery_branch", drop column if exists "delivery_cost_uah";`
    )
  }
}
