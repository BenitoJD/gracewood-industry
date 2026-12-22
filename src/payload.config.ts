import { postgresAdapter } from '@payloadcms/db-postgres'
import { BlocksFeature, defaultEditorFeatures, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import path from 'path'
import type { Plugin } from 'payload'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { AgentRuns } from './collections/AgentRuns'
import { Applications } from './collections/Applications'
import { Authors } from './collections/Authors'
import { BlogCategories } from './collections/BlogCategories'
import { BlogPosts } from './collections/BlogPosts'
import { FAQs } from './collections/FAQs'
import { GalleryAlbums } from './collections/GalleryAlbums'
import { Jobs } from './collections/Jobs'
import { LeadActivities } from './collections/LeadActivities'
import { Leads } from './collections/Leads'
import { Locations } from './collections/Locations'
import { Media } from './collections/Media'
import { Packages } from './collections/Packages'
import { Pages } from './collections/Pages'
import { PrivateFiles } from './collections/PrivateFiles'
import { ProductCategories } from './collections/ProductCategories'
import { Products } from './collections/Products'
import { Projects } from './collections/Projects'
import { Redirects } from './collections/Redirects'
import { Services } from './collections/Services'
import { Showrooms } from './collections/Showrooms'
import { Testimonials } from './collections/Testimonials'
import { TrackingEvents } from './collections/TrackingEvents'
import { Translations } from './collections/Translations'
import { Users } from './collections/Users'
import { VisitorSessions } from './collections/VisitorSessions'
import { Videos } from './collections/Videos'
import { EstimatorSettings } from './globals/EstimatorSettings'
import { LeadSettings } from './globals/LeadSettings'
import { SiteSettings } from './globals/SiteSettings'
import { HomePage } from './globals/HomePage'
import { AgentSettings } from './globals/AgentSettings'
import { contentBlocks } from './blocks/definitions'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'

const plugins: Plugin[] = []

// S3-compatible object storage (MinIO on the VPS, Cloudflare R2 in the cloud).
// Enabled only when credentials are provided; local development falls back to /media on disk.
// Public URLs are generated as `/media/<key>` and served by the Next.js route `src/app/media/[...path]`.
if (
  process.env.S3_BUCKET &&
  process.env.S3_ENDPOINT &&
  process.env.S3_ACCESS_KEY_ID &&
  process.env.S3_SECRET_ACCESS_KEY
) {
  const publicBase = (process.env.S3_PUBLIC_URL || '/media').replace(/\/$/, '')
  plugins.push(
    s3Storage({
      collections: {
        media: {
          // Files are public website media; they are streamed through /media/<key> → MinIO, not via Payload's access layer.
          disablePayloadAccessControl: true,
          generateFileURL: ({ filename, prefix }) => `${publicBase}${prefix ? `/${prefix}` : ''}/${filename}`,
        },
      },
      bucket: process.env.S3_BUCKET,
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'us-east-1',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
        },
      },
    }),
  )
}

export default buildConfig({
  admin: {
    user: Users.slug,
    theme: 'light',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Gracewood Industry',
    },
    components: {
      graphics: {
        Logo: '@/components/admin/Brand#BrandLogo',
        Icon: '@/components/admin/Brand#BrandIcon',
      },
      beforeLogin: ['@/components/admin/Brand#LoginIntro'],
      providers: ['@/components/admin/AdminNavDefault#AdminNavDefault'],
      views: {
        dashboard: {
          Component: {
            path: '@/components/admin/Dashboard',
            exportName: 'AdminDashboard',
          },
        },
      },
    },
  },
  collections: [
    // Content
    Pages,
    BlogPosts,
    BlogCategories,
    Authors,
    AgentRuns,
    Projects,
    GalleryAlbums,
    Testimonials,
    Videos,
    FAQs,
    Media,
    // Catalog
    Packages,
    ProductCategories,
    Products,
    Services,
    // Locations
    Locations,
    Showrooms,
    // CRM
    Leads,
    LeadActivities,
    // Analytics (admin-only, first-party, anonymous)
    VisitorSessions,
    TrackingEvents,
    // HR
    Jobs,
    Applications,
    PrivateFiles,
    // Settings
    Translations,
    Redirects,
    Users,
  ],
  globals: [HomePage, SiteSettings, LeadSettings, EstimatorSettings, AgentSettings],
  // Shared content blocks (Callout, Key takeaways, Image with caption, Pull quote, CTA banner)
  // available from the fixed toolbar or by typing `/` in any rich-text field (blog posts, pages).
  editor: lexicalEditor({
    features: [
      ...defaultEditorFeatures,
      FixedToolbarFeature(),
      BlocksFeature({ blocks: contentBlocks }),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET || '',
  serverURL,
  cors: [serverURL],
  csrf: [serverURL],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Dev: schema auto-push. Production: run committed migrations at boot (idempotent).
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  sharp,
  plugins,
})
