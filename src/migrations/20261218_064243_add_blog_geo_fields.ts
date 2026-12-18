import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "blog_posts_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "_blog_posts_v_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "blog_posts" ADD COLUMN "quick_answer" varchar;
  ALTER TABLE "blog_posts_rels" ADD COLUMN "faqs_id" integer;
  ALTER TABLE "_blog_posts_v" ADD COLUMN "version_quick_answer" varchar;
  ALTER TABLE "_blog_posts_v_rels" ADD COLUMN "faqs_id" integer;
  ALTER TABLE "blog_posts_texts" ADD CONSTRAINT "blog_posts_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."blog_posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_texts" ADD CONSTRAINT "_blog_posts_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_blog_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "blog_posts_texts_order_parent" ON "blog_posts_texts" USING btree ("order","parent_id");
  CREATE INDEX "_blog_posts_v_texts_order_parent" ON "_blog_posts_v_texts" USING btree ("order","parent_id");
  ALTER TABLE "blog_posts_rels" ADD CONSTRAINT "blog_posts_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_blog_posts_v_rels" ADD CONSTRAINT "_blog_posts_v_rels_faqs_fk" FOREIGN KEY ("faqs_id") REFERENCES "public"."faqs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "blog_posts_rels_faqs_id_idx" ON "blog_posts_rels" USING btree ("faqs_id");
  CREATE INDEX "_blog_posts_v_rels_faqs_id_idx" ON "_blog_posts_v_rels" USING btree ("faqs_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "blog_posts_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_blog_posts_v_texts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "blog_posts_texts" CASCADE;
  DROP TABLE "_blog_posts_v_texts" CASCADE;
  ALTER TABLE "blog_posts_rels" DROP CONSTRAINT "blog_posts_rels_faqs_fk";
  
  ALTER TABLE "_blog_posts_v_rels" DROP CONSTRAINT "_blog_posts_v_rels_faqs_fk";
  
  DROP INDEX "blog_posts_rels_faqs_id_idx";
  DROP INDEX "_blog_posts_v_rels_faqs_id_idx";
  ALTER TABLE "blog_posts" DROP COLUMN "quick_answer";
  ALTER TABLE "blog_posts_rels" DROP COLUMN "faqs_id";
  ALTER TABLE "_blog_posts_v" DROP COLUMN "version_quick_answer";
  ALTER TABLE "_blog_posts_v_rels" DROP COLUMN "faqs_id";`)
}
