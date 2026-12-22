import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** Optional TinyFish free search/image-search API key stored encrypted in AI Agent Settings. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "agent_settings"
      ADD COLUMN IF NOT EXISTS "tinyfish_api_key" varchar,
      ADD COLUMN IF NOT EXISTS "clear_tinyfish_api_key" boolean DEFAULT false
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "agent_settings"
      DROP COLUMN IF EXISTS "tinyfish_api_key",
      DROP COLUMN IF EXISTS "clear_tinyfish_api_key"
  `)
}
