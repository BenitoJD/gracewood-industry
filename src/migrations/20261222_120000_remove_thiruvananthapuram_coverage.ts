import { MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Gracewood does not operate in Thiruvananthapuram or the rest of Kerala.
 * Remove the retired service area from live CMS content: coverage locality records,
 * estimator city option, service-area copy, the three seeded testimonials from there,
 * the PVC/Plywood guide mentions and the unused media alt description.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Coverage localities no longer served
  await db.execute(sql`
    DELETE FROM "locations_texts"
     WHERE "path" = 'areasServed'
       AND "text" IN ('Thiruvananthapuram city', 'Neyyattinkara', 'Parassala', 'Kazhakkoottam')
  `)
  await db.execute(sql`
    UPDATE "locations"
       SET "description" = REPLACE(
             "description",
             ', Tirunelveli and Thiruvananthapuram (Kerala)',
             ' and Tirunelveli'
           )
     WHERE "description" LIKE '%Thiruvananthapuram%'
  `)
  await db.execute(sql`
    UPDATE "faqs"
       SET "answer" = REPLACE(
             "answer",
             ', Tirunelveli and Thiruvananthapuram (Kerala)',
             ' and Tirunelveli'
           )
     WHERE "answer" LIKE '%Thiruvananthapuram%'
  `)
  await db.execute(sql`
    DELETE FROM "estimator_settings_city_options"
     WHERE "name" = 'Thiruvananthapuram'
  `)

  // CMS pages (About, Trade Partner Programme) - live rows and saved versions
  const pageReplacements: [string, string][] = [
    [
      'across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram.',
      'across Nagercoil, Kanyakumari district and Tirunelveli.',
    ],
    [
      'Trade partners across Nagercoil, Kanyakumari district, Tirunelveli and Thiruvananthapuram send work',
      'Trade partners across Nagercoil, Kanyakumari district and Tirunelveli send work',
    ],
    [
      'across Kanyakumari, Tirunelveli and Thiruvananthapuram.',
      'across Kanyakumari district and Tirunelveli.',
    ],
  ]
  for (const [from, to] of pageReplacements) {
    await db.execute(sql`
      UPDATE "pages"
         SET "content" = REPLACE("content"::text, ${from}, ${to})::jsonb
       WHERE "content"::text LIKE ${'%' + from + '%'}
    `)
    await db.execute(sql`
      UPDATE "_pages_v"
         SET "version_content" = REPLACE("version_content"::text, ${from}, ${to})::jsonb
       WHERE "version_content"::text LIKE ${'%' + from + '%'}
    `)
  }

  // Blog guide mentions (live row and saved versions)
  const blogReplacements: [string, string][] = [
    ['Nagercoil, Tirunelveli and Thiruvananthapuram', 'Nagercoil and Tirunelveli'],
    ['Thiruvananthapuram monsoon', 'coastal monsoon'],
    ['across Tamil Nadu and Kerala', 'across Kanyakumari district and Tirunelveli'],
  ]
  for (const [from, to] of blogReplacements) {
    await db.execute(sql`
      UPDATE "blog_posts"
         SET "content" = REPLACE("content"::text, ${from}, ${to})::jsonb
       WHERE "content"::text LIKE ${'%' + from + '%'}
    `)
    await db.execute(sql`
      UPDATE "_blog_posts_v"
         SET "version_content" = REPLACE("version_content"::text, ${from}, ${to})::jsonb
       WHERE "version_content"::text LIKE ${'%' + from + '%'}
    `)
  }

  // Testimonials from Thiruvananthapuram (none are linked to a project)
  await db.execute(sql`
    DELETE FROM "testimonials"
     WHERE "slug" IN (
       'sathish-furniture-thiruvananthapuram',
       'rajkumar-fitout-thiruvananthapuram',
       'priyadharshini-wardrobe-thiruvananthapuram'
     )
  `)
  await db.execute(sql`
    UPDATE "media"
       SET "alt" = 'Smiling woman in a light jacket and smartwatch, hand on chin, outdoors, Nagercoil, Tamil Nadu'
     WHERE "alt" LIKE '%Thiruvananthapuram%'
  `)
}

export async function down(): Promise<void> {}
