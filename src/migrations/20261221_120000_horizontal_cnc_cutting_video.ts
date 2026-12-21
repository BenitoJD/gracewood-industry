import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * The featured "CNC cutting in close-up" reel now ships as a 16:9 landscape crop
 * (`gracewood-cnc-cutting-closeup-landscape.*`) so the homepage video band and gallery
 * play it full-width instead of as a portrait strip. Point the existing Videos record at
 * the landscape assets; the original vertical files stay public for rollback.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "videos"
       SET "orientation" = 'landscape',
           "video_url" = '/cnc/videos/gracewood-cnc-cutting-closeup-landscape.mp4',
           "poster_url" = '/cnc/videos/gracewood-cnc-cutting-closeup-landscape.jpg',
           "updated_at" = now()
     WHERE "slug" = 'cnc-cutting-close-up';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "videos"
       SET "orientation" = 'portrait',
           "video_url" = '/cnc/videos/gracewood-cnc-cutting-closeup.mp4',
           "poster_url" = '/cnc/videos/gracewood-cnc-cutting-closeup.jpg',
           "updated_at" = now()
     WHERE "slug" = 'cnc-cutting-close-up';
  `)
}
