import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_agent_settings_provider" AS ENUM('opencode-go', 'command-code', 'custom');

   CREATE TABLE "agent_settings" (
    "id" serial PRIMARY KEY NOT NULL,
    "provider" "public"."enum_agent_settings_provider" DEFAULT 'opencode-go' NOT NULL,
    "api_key" varchar,
    "custom_base_url" varchar,
    "model" varchar,
    "clear_api_key" boolean DEFAULT false,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
   );`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "agent_settings" CASCADE;
   DROP TYPE "public"."enum_agent_settings_provider";`)
}
