import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261103202139 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table if not exists "service_booking" ("id" text not null, "customer_name" text not null, "customer_phone" text not null, "preferred_date" timestamptz not null, "note" text null, "status" text check ("status" in ('pending', 'confirmed', 'cancelled')) not null default 'pending', "service_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "service_booking_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_service_booking_service_id" ON "service_booking" ("service_id") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_service_booking_deleted_at" ON "service_booking" ("deleted_at") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `alter table if exists "service_booking" add constraint "service_booking_service_id_foreign" foreign key ("service_id") references "engine_service" ("id") on update cascade;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "service_booking" cascade;`)
  }
}
