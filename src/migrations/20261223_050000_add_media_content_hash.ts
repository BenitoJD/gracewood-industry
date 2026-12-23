import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/** Persist a SHA-256 fingerprint for every Media image so the agent never repeats an image. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "media"
      ADD COLUMN IF NOT EXISTS "content_hash" varchar
  `)
  await db.execute(sql`
    CREATE INDEX IF NOT EXISTS "media_content_hash_idx"
      ON "media" USING btree ("content_hash")
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "media_content_hash_idx";
    ALTER TABLE "media" DROP COLUMN IF EXISTS "content_hash";
  `)
}
