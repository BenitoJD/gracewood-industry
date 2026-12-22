import { MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Public blog posts should not display image credit/license captions.
 * Strip the previously appended "Photo: ..." suffix from inline image captions
 * in existing posts and saved versions. Media records keep credit/license
 * metadata in admin for provenance.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "blog_posts"
       SET "content" = REGEXP_REPLACE("content"::text, ' Photo: [^"]*', '', 'g')::jsonb
     WHERE "content"::text LIKE '%Photo:%'
  `)
  await db.execute(sql`
    UPDATE "_blog_posts_v"
       SET "version_content" = REGEXP_REPLACE("version_content"::text, ' Photo: [^"]*', '', 'g')::jsonb
     WHERE "version_content"::text LIKE '%Photo:%'
  `)
}

export async function down(): Promise<void> {}
