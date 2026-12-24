import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Command Code is now the default LLM provider preset. Existing saved settings keep their
 * current provider/key so deployments already using OpenCode Go are not disrupted; only
 * the column default for new settings rows changes.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "agent_settings"
      ALTER COLUMN "provider" SET DEFAULT 'command-code'
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "agent_settings"
      ALTER COLUMN "provider" SET DEFAULT 'opencode-go'
  `)
}
