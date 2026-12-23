import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * The self-hosted/custom OpenAI-compatible endpoint option was removed from AI Agent Settings.
 * Map any previously saved custom provider to the default preset and clear its saved base URL.
 * The legacy column/enum value are left in place for zero-downtime rolling deploys.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "agent_settings"
      SET "provider" = 'opencode-go'
      WHERE "provider" = 'custom'
  `)
  await db.execute(sql`
    UPDATE "agent_settings"
      SET "custom_base_url" = NULL
      WHERE "custom_base_url" IS NOT NULL
  `)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Irreversible data cleanup: removed custom endpoints are intentionally not restored.
}
