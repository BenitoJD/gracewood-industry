import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Gracewood operates one physical branch: the factory & pickup point in Chettikulam,
 * Nagercoil. Remove retired service-area "location" records and refresh the global
 * top-bar copy to single-branch highlights. Service-area coverage lives in the page
 * content / delivery zones, not as branch records.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DELETE FROM "locations_rels"
    WHERE "locations_id" IN (SELECT "id" FROM "locations" WHERE "slug" <> 'nagercoil');
   DELETE FROM "locations_rels"
    WHERE "parent_id" IN (SELECT "id" FROM "locations" WHERE "slug" <> 'nagercoil');
   DELETE FROM "locations_texts"
    WHERE "parent_id" IN (SELECT "id" FROM "locations" WHERE "slug" <> 'nagercoil');
   DELETE FROM "locations" WHERE "slug" <> 'nagercoil';
   UPDATE "locations" SET "is_service_area" = false WHERE "slug" = 'nagercoil';

   UPDATE "site_settings_header_ticker_cities"
      SET "city" = CASE "_order"
        WHEN 1 THEN 'Chettikulam, Nagercoil'
        WHEN 2 THEN 'Factory & Pickup Point'
        WHEN 3 THEN 'Mon–Sat · 9:00 AM – 7:00 PM'
        WHEN 4 THEN 'Pickup or delivery at actuals'
        ELSE "city"
      END
    WHERE "_order" IN (1, 2, 3, 4);
   DELETE FROM "site_settings_header_ticker_cities" WHERE "_order" > 4;

   UPDATE "site_settings"
      SET "contact_hours" = 'Mon–Sat: 9:00 AM – 7:00 PM · Sunday: By appointment'
    WHERE "contact_hours" IS NULL OR "contact_hours" NOT LIKE '%Sunday%';
   UPDATE "site_settings_trust_stats"
      SET "note" = 'Based at our Chettikulam, Nagercoil factory'
    WHERE "note" = 'Serving trade partners across Kanyakumari';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "site_settings_header_ticker_cities"
      SET "city" = CASE "_order"
        WHEN 1 THEN 'Nagercoil'
        WHEN 2 THEN 'Kanyakumari'
        WHEN 3 THEN 'Tirunelveli'
        WHEN 4 THEN 'Pickup or delivery at actuals'
        ELSE "city"
      END
    WHERE "_order" IN (1, 2, 3, 4);`)
}
