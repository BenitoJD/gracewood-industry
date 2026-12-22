import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_visitor_sessions_engagement" AS ENUM('cold', 'warm', 'hot', 'lead');
   CREATE TYPE "public"."enum_visitor_sessions_device" AS ENUM('desktop', 'mobile', 'tablet', 'other');
   CREATE TYPE "public"."enum_tracking_events_type" AS ENUM('page_view', 'scroll_depth', 'page_leave', 'whatsapp_click', 'call_click', 'email_click', 'cta_click', 'estimate_progress', 'quiz_progress', 'other');

   CREATE TABLE "visitor_sessions" (
    "id" serial PRIMARY KEY NOT NULL,
    "visitor_id" varchar NOT NULL,
    "engagement" "enum_visitor_sessions_engagement" DEFAULT 'cold',
    "lead_id" integer,
    "first_seen_at" timestamp(3) with time zone NOT NULL,
    "last_seen_at" timestamp(3) with time zone NOT NULL,
    "page_view_count" numeric DEFAULT 0,
    "event_count" numeric DEFAULT 0,
    "landing_page" varchar,
    "last_page" varchar,
    "referrer" varchar,
    "city" varchar,
    "region" varchar,
    "country" varchar,
    "device" "enum_visitor_sessions_device",
    "browser" varchar,
    "os" varchar,
    "language" varchar,
    "timezone" varchar,
    "screen" varchar,
    "ip_hash" varchar,
    "user_agent" varchar,
    "utm_source" varchar,
    "utm_medium" varchar,
    "utm_campaign" varchar,
    "utm_term" varchar,
    "utm_content" varchar,
    "gclid" varchar,
    "fbclid" varchar,
    "estimate_summary" varchar,
    "estimate_draft" jsonb,
    "estimate_updated_at" timestamp(3) with time zone,
    "quiz_summary" varchar,
    "quiz_draft" jsonb,
    "quiz_updated_at" timestamp(3) with time zone,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );

   CREATE TABLE "tracking_events" (
    "id" serial PRIMARY KEY NOT NULL,
    "visitor_id" varchar NOT NULL,
    "type" "enum_tracking_events_type" NOT NULL,
    "path" varchar,
    "title" varchar,
    "meta" jsonb,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
   );

   ALTER TABLE "leads" ADD COLUMN "attribution_landing_page" varchar;
   ALTER TABLE "leads" ADD COLUMN "attribution_visitor_id" varchar;
   ALTER TABLE "leads" ADD COLUMN "attribution_utm_term" varchar;
   ALTER TABLE "leads" ADD COLUMN "attribution_utm_content" varchar;

   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "visitor_sessions_id" integer;
   ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "tracking_events_id" integer;

   ALTER TABLE "visitor_sessions" ADD CONSTRAINT "visitor_sessions_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_visitor_sessions_fk" FOREIGN KEY ("visitor_sessions_id") REFERENCES "public"."visitor_sessions"("id") ON DELETE cascade ON UPDATE no action;
   ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tracking_events_fk" FOREIGN KEY ("tracking_events_id") REFERENCES "public"."tracking_events"("id") ON DELETE cascade ON UPDATE no action;

   CREATE UNIQUE INDEX "visitor_sessions_visitor_id_idx" ON "visitor_sessions" USING btree ("visitor_id");
   CREATE INDEX "visitor_sessions_engagement_idx" ON "visitor_sessions" USING btree ("engagement");
   CREATE INDEX "visitor_sessions_lead_idx" ON "visitor_sessions" USING btree ("lead_id");
   CREATE INDEX "visitor_sessions_first_seen_at_idx" ON "visitor_sessions" USING btree ("first_seen_at");
   CREATE INDEX "visitor_sessions_last_seen_at_idx" ON "visitor_sessions" USING btree ("last_seen_at");
   CREATE INDEX "visitor_sessions_updated_at_idx" ON "visitor_sessions" USING btree ("updated_at");
   CREATE INDEX "visitor_sessions_created_at_idx" ON "visitor_sessions" USING btree ("created_at");
   CREATE INDEX "tracking_events_visitor_id_idx" ON "tracking_events" USING btree ("visitor_id");
   CREATE INDEX "tracking_events_type_idx" ON "tracking_events" USING btree ("type");
   CREATE INDEX "tracking_events_path_idx" ON "tracking_events" USING btree ("path");
   CREATE INDEX "tracking_events_updated_at_idx" ON "tracking_events" USING btree ("updated_at");
   CREATE INDEX "tracking_events_created_at_idx" ON "tracking_events" USING btree ("created_at");
   CREATE INDEX "payload_locked_documents_rels_visitor_sessions_id_idx" ON "payload_locked_documents_rels" USING btree ("visitor_sessions_id");
   CREATE INDEX "payload_locked_documents_rels_tracking_events_id_idx" ON "payload_locked_documents_rels" USING btree ("tracking_events_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_visitor_sessions_fk";
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_tracking_events_fk";
   DROP INDEX "payload_locked_documents_rels_visitor_sessions_id_idx";
   DROP INDEX "payload_locked_documents_rels_tracking_events_id_idx";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "visitor_sessions_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "tracking_events_id";

   ALTER TABLE "visitor_sessions" DROP CONSTRAINT "visitor_sessions_lead_id_leads_id_fk";
   DROP TABLE "tracking_events" CASCADE;
   DROP TABLE "visitor_sessions" CASCADE;
   DROP TYPE "public"."enum_tracking_events_type";
   DROP TYPE "public"."enum_visitor_sessions_device";
   DROP TYPE "public"."enum_visitor_sessions_engagement";

   ALTER TABLE "leads" DROP COLUMN "attribution_landing_page";
   ALTER TABLE "leads" DROP COLUMN "attribution_visitor_id";
   ALTER TABLE "leads" DROP COLUMN "attribution_utm_term";
   ALTER TABLE "leads" DROP COLUMN "attribution_utm_content";`)
}
