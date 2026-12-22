import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "translations" (
    "id" serial PRIMARY KEY NOT NULL,
    "key" varchar NOT NULL,
    "locale" varchar NOT NULL,
    "source" text,
    "translated" text,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );

   CREATE UNIQUE INDEX "translations_key_idx" ON "translations" USING btree ("key");
   CREATE INDEX "translations_locale_idx" ON "translations" USING btree ("locale");
   CREATE INDEX "translations_updated_at_idx" ON "translations" USING btree ("updated_at");
   CREATE INDEX "translations_created_at_idx" ON "translations" USING btree ("created_at");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "translations" CASCADE;`)
}
