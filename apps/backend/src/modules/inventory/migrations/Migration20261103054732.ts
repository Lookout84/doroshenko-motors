import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261103054732 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "stock_item" drop constraint if exists "stock_item_inventory_number_unique";`
    )
    this.addSql(
      `create table if not exists "stock_item" ("id" text not null, "inventory_number" text not null, "status" text check ("status" in ('available', 'reserved', 'sold')) not null default 'available', "reserved_until" timestamptz null, "type" text check ("type" in ('engine', 'gearbox', 'part')) not null, "condition" text null, "donor_make" text null, "donor_model" text null, "donor_year" integer null, "donor_vin" text null, "engine_code" text null, "volume_cc" integer null, "fuel" text check ("fuel" in ('petrol', 'diesel', 'hybrid', 'electric', 'gas')) null, "power_hp" integer null, "mileage_km" integer null, "warranty_months" integer null, "video_url" text null, "gearbox_type" text check ("gearbox_type" in ('manual', 'automatic', 'robot', 'cvt')) null, "gearbox_code" text null, "gears_count" integer null, "drive_type" text check ("drive_type" in ('fwd', 'rwd', 'awd')) null, "category" text null, "oem_numbers" text[] null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "stock_item_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_stock_item_inventory_number_unique" ON "stock_item" ("inventory_number") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_stock_item_deleted_at" ON "stock_item" ("deleted_at") WHERE deleted_at IS NULL;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "stock_item" cascade;`)
  }
}
