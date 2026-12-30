import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261229045247 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "service_booking" add column if not exists "vehicle_make" text null, add column if not exists "vehicle_model" text null, add column if not exists "vehicle_year" integer null, add column if not exists "vehicle_vin" text null, add column if not exists "engine_source" text check ("engine_source" in ('buy-from-us', 'bring-own')) null;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table if exists "service_booking" drop column if exists "vehicle_make", drop column if exists "vehicle_model", drop column if exists "vehicle_year", drop column if exists "vehicle_vin", drop column if exists "engine_source";`
    )
  }
}
