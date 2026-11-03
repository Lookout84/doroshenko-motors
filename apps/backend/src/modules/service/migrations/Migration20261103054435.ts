import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261103054435 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `alter table if exists "engine_service" drop constraint if exists "engine_service_slug_unique";`
    )
    this.addSql(
      `create table if not exists "engine_service" ("id" text not null, "title" text not null, "slug" text not null, "description" text null, "price_from" integer not null, "duration_hours" integer not null, "is_active" boolean not null default true, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "engine_service_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_engine_service_slug_unique" ON "engine_service" ("slug") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_engine_service_deleted_at" ON "engine_service" ("deleted_at") WHERE deleted_at IS NULL;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "engine_service" cascade;`)
  }
}
