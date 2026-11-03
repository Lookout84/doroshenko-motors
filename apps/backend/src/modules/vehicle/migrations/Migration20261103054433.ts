import { Migration } from '@medusajs/framework/mikro-orm/migrations'

export class Migration20261103054433 extends Migration {
  override async up(): Promise<void> {
    this.addSql(
      `create table if not exists "vehicle_make" ("id" text not null, "name" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vehicle_make_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_vehicle_make_deleted_at" ON "vehicle_make" ("deleted_at") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `create table if not exists "vehicle_model" ("id" text not null, "name" text not null, "make_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vehicle_model_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_vehicle_model_make_id" ON "vehicle_model" ("make_id") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_vehicle_model_deleted_at" ON "vehicle_model" ("deleted_at") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `create table if not exists "vehicle_generation" ("id" text not null, "name" text not null, "year_start" integer null, "year_end" integer null, "model_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vehicle_generation_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_vehicle_generation_model_id" ON "vehicle_generation" ("model_id") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_vehicle_generation_deleted_at" ON "vehicle_generation" ("deleted_at") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `create table if not exists "vehicle_modification" ("id" text not null, "name" text not null, "engine_code" text null, "generation_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "vehicle_modification_pkey" primary key ("id"));`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_vehicle_modification_generation_id" ON "vehicle_modification" ("generation_id") WHERE deleted_at IS NULL;`
    )
    this.addSql(
      `CREATE INDEX IF NOT EXISTS "IDX_vehicle_modification_deleted_at" ON "vehicle_modification" ("deleted_at") WHERE deleted_at IS NULL;`
    )

    this.addSql(
      `alter table if exists "vehicle_model" add constraint "vehicle_model_make_id_foreign" foreign key ("make_id") references "vehicle_make" ("id") on update cascade;`
    )

    this.addSql(
      `alter table if exists "vehicle_generation" add constraint "vehicle_generation_model_id_foreign" foreign key ("model_id") references "vehicle_model" ("id") on update cascade;`
    )

    this.addSql(
      `alter table if exists "vehicle_modification" add constraint "vehicle_modification_generation_id_foreign" foreign key ("generation_id") references "vehicle_generation" ("id") on update cascade;`
    )
  }

  override async down(): Promise<void> {
    this.addSql(
      `alter table if exists "vehicle_model" drop constraint if exists "vehicle_model_make_id_foreign";`
    )

    this.addSql(
      `alter table if exists "vehicle_generation" drop constraint if exists "vehicle_generation_model_id_foreign";`
    )

    this.addSql(
      `alter table if exists "vehicle_modification" drop constraint if exists "vehicle_modification_generation_id_foreign";`
    )

    this.addSql(`drop table if exists "vehicle_make" cascade;`)

    this.addSql(`drop table if exists "vehicle_model" cascade;`)

    this.addSql(`drop table if exists "vehicle_generation" cascade;`)

    this.addSql(`drop table if exists "vehicle_modification" cascade;`)
  }
}
