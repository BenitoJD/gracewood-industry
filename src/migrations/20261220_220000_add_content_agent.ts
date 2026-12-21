import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_agent_runs_status" AS ENUM ('success', 'failed', 'skipped');

  ALTER TABLE "blog_posts" ADD COLUMN "ai_generated" boolean DEFAULT false;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_ai_generated" boolean DEFAULT false;
  ALTER TABLE "media" ADD COLUMN "credit" varchar;
  ALTER TABLE "media" ADD COLUMN "source_url" varchar;
  ALTER TABLE "media" ADD COLUMN "license" varchar;

  CREATE TABLE "blog_posts_ai_sources" (
   "_order" integer NOT NULL,
   "_parent_id" integer NOT NULL,
   "id" varchar PRIMARY KEY NOT NULL,
   "title" varchar,
   "url" varchar,
   "publisher" varchar
  );
  CREATE TABLE "_blog_posts_v_version_ai_sources" (
   "id" serial PRIMARY KEY NOT NULL,
   "_order" integer NOT NULL,
   "_parent_id" integer NOT NULL,
   "title" varchar,
   "url" varchar,
   "publisher" varchar,
   "_uuid" varchar
  );
  CREATE TABLE "agent_runs" (
   "id" serial PRIMARY KEY NOT NULL,
   "status" "public"."enum_agent_runs_status" NOT NULL,
   "started_at" timestamp(3) with time zone NOT NULL,
   "finished_at" timestamp(3) with time zone,
   "topic" varchar,
   "model" varchar,
   "post_id" integer,
   "summary" varchar,
   "error" varchar,
   "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
   "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "agent_runs_id" integer;

  ALTER TABLE "blog_posts_ai_sources" ADD CONSTRAINT "blog_posts_ai_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_version_ai_sources" ADD CONSTRAINT "_blog_posts_v_version_ai_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "agent_runs" ADD CONSTRAINT "agent_runs_post_id_blog_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."blog_posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_agent_runs_fk" FOREIGN KEY ("agent_runs_id") REFERENCES "public"."agent_runs"("id") ON DELETE cascade ON UPDATE no action;

  CREATE INDEX "blog_posts_ai_sources_order_idx" ON "blog_posts_ai_sources" USING btree ("_order");
  CREATE INDEX "blog_posts_ai_sources_parent_id_idx" ON "blog_posts_ai_sources" USING btree ("_parent_id");
  CREATE INDEX "_blog_posts_v_version_ai_sources_order_idx" ON "_blog_posts_v_version_ai_sources" USING btree ("_order");
  CREATE INDEX "_blog_posts_v_version_ai_sources_parent_id_idx" ON "_blog_posts_v_version_ai_sources" USING btree ("_parent_id");
  CREATE INDEX "agent_runs_status_idx" ON "agent_runs" USING btree ("status");
  CREATE INDEX "agent_runs_post_idx" ON "agent_runs" USING btree ("post_id");
  CREATE INDEX "agent_runs_updated_at_idx" ON "agent_runs" USING btree ("updated_at");
  CREATE INDEX "agent_runs_created_at_idx" ON "agent_runs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_agent_runs_id_idx" ON "payload_locked_documents_rels" USING btree ("agent_runs_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_agent_runs_fk";
  DROP INDEX "payload_locked_documents_rels_agent_runs_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "agent_runs_id";

  DROP TABLE "blog_posts_ai_sources" CASCADE;
  DROP TABLE "_blog_posts_v_version_ai_sources" CASCADE;
  DROP TABLE "agent_runs" CASCADE;
  DROP TYPE "public"."enum_agent_runs_status";

  ALTER TABLE "blog_posts" DROP COLUMN "ai_generated";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_ai_generated";
  ALTER TABLE "media" DROP COLUMN "credit";
  ALTER TABLE "media" DROP COLUMN "source_url";
  ALTER TABLE "media" DROP COLUMN "license";`)
}
