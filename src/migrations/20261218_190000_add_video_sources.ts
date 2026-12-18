import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TYPE "public"."enum_videos_source" AS ENUM('youtube', 'mp4');
    CREATE TYPE "public"."enum_videos_orientation" AS ENUM('landscape', 'portrait');
    ALTER TABLE "videos" ALTER COLUMN "youtube_url" DROP NOT NULL;
    ALTER TABLE "videos" ADD COLUMN "source" "public"."enum_videos_source" DEFAULT 'youtube';
    ALTER TABLE "videos" ADD COLUMN "video_url" varchar;
    ALTER TABLE "videos" ADD COLUMN "poster_url" varchar;
    ALTER TABLE "videos" ADD COLUMN "instagram_url" varchar;
    ALTER TABLE "videos" ADD COLUMN "orientation" "public"."enum_videos_orientation" DEFAULT 'landscape';
    ALTER TABLE "videos" ADD COLUMN "duration" varchar;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "videos" DROP COLUMN "duration";
    ALTER TABLE "videos" DROP COLUMN "orientation";
    ALTER TABLE "videos" DROP COLUMN "instagram_url";
    ALTER TABLE "videos" DROP COLUMN "poster_url";
    ALTER TABLE "videos" DROP COLUMN "video_url";
    ALTER TABLE "videos" DROP COLUMN "source";
    DROP TYPE "public"."enum_videos_orientation";
    DROP TYPE "public"."enum_videos_source";
    ALTER TABLE "videos" ALTER COLUMN "youtube_url" SET NOT NULL;
  `)
}
