import { MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * The 22 Dec evening AI article was published before the image fallback was hardened and
 * had no hero image. Attach the existing Gracewood cut-list workshop photo so the live
 * post and its blog card show a proper relevant image.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    WITH pick AS (
      SELECT "id"
        FROM "media"
       WHERE "filename" LIKE 'blog-how-to-prepare-cut-list-cnc%'
       ORDER BY "id"
       LIMIT 1
    )
    UPDATE "blog_posts"
       SET "hero_image_id" = (SELECT "id" FROM pick)
     WHERE "slug" = 'mdf-cut-list-coastal-kanyakumari-nagercoil'
       AND "hero_image_id" IS NULL
       AND EXISTS (SELECT 1 FROM pick)
  `)
}

export async function down(): Promise<void> {}
