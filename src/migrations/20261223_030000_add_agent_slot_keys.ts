import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Persist slot occurrences for the daily content agent:
 * - blog_posts.agent_slot_key: which scheduled slot created an AI post (stable dedupe key).
 * - agent_runs.slot_key: which slot each run/skip/failure belonged to (audit + catch-up).
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "blog_posts"
      ADD COLUMN IF NOT EXISTS "agent_slot_key" varchar;
    ALTER TABLE "_blog_posts_v"
      ADD COLUMN IF NOT EXISTS "version_agent_slot_key" varchar;
    ALTER TABLE "agent_runs"
      ADD COLUMN IF NOT EXISTS "slot_key" varchar;
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "blog_posts_agent_slot_key_idx"
      ON "blog_posts" USING btree ("agent_slot_key");
    CREATE INDEX IF NOT EXISTS "_blog_posts_v_version_version_agent_slot_key_idx"
      ON "_blog_posts_v" USING btree ("version_agent_slot_key");
    CREATE INDEX IF NOT EXISTS "agent_runs_slot_key_idx"
      ON "agent_runs" USING btree ("slot_key");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "blog_posts_agent_slot_key_idx";
    DROP INDEX IF EXISTS "_blog_posts_v_version_version_agent_slot_key_idx";
    DROP INDEX IF EXISTS "agent_runs_slot_key_idx";
    ALTER TABLE "blog_posts" DROP COLUMN IF EXISTS "agent_slot_key";
    ALTER TABLE "_blog_posts_v" DROP COLUMN IF EXISTS "version_agent_slot_key";
    ALTER TABLE "agent_runs" DROP COLUMN IF EXISTS "slot_key";
  `)
}
