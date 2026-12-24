import type { Metadata, Viewport } from 'next'
import { headers } from 'next/headers'
import { Fraunces, Noto_Sans_Devanagari, Noto_Sans_Tamil, Plus_Jakarta_Sans } from 'next/font/google'
import React from 'react'
import { VisitorTracker } from '@/components/analytics/VisitorTracker'
import { AutoTranslate } from '@/components/i18n/AutoTranslate'
import { FixedRail } from '@/components/layout/FixedRail'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'
import { JsonLd } from '@/components/seo/JsonLd'
import { isLocale, LOCALE_META, localizePath, type Locale } from '@/i18n/config'
import { LocaleProvider } from '@/i18n/LocaleProvider'
import { getSiteSettings } from '@/lib/data'
import { waLink } from '@/lib/format'
import { mediaAlt, mediaOgUrl } from '@/lib/relations'
import { absoluteUrl, alternateTypes, DEFAULT_OG_IMAGE, organizationSchema, SITE_URL, websiteSchema } from '@/lib/seo'
import './globals.css'

const OG_LOCALE: Record<Locale, string> = {
  en: 'en_IN',
  ta: 'ta_IN',
  hi: 'hi_IN',
}

async function getRequestLocale(): Promise<Locale> {
  const requestHeaders = await headers()
  const value = requestHeaders.get('x-gw-locale')
  return value && isLocale(value) ? value : 'en'
}

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  display: 'swap',
  variable: '--font-fraunces',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-jakarta',
})

// Loaded for /ta and /hi only through CSS (preload: false avoids downloading them on English pages).
const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-noto-tamil',
  preload: false,
})

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-noto-devanagari',
  preload: false,
})

export async function generateMetadata(): Promise<Metadata> {
  const [site, locale] = await Promise.all([getSiteSettings(), getRequestLocale()])
  const defaultOg = mediaOgUrl(site.seo.defaultOgImage) || DEFAULT_OG_IMAGE
  const defaultOgAlt = mediaAlt(site.seo.defaultOgImage) || site.siteName
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: site.seo.defaultTitle || site.siteName,
      template: site.seo.titleTemplate || `%s | ${site.siteName}`,
    },
    description: site.seo.defaultDescription || site.description,
    applicationName: site.siteName,
    authors: [{ name: site.siteName, url: SITE_URL }],
    alternates: {
      types: alternateTypes(),
      languages: {
        'en-IN': absoluteUrl(localizePath('/', 'en')),
        'ta-IN': absoluteUrl(localizePath('/', 'ta')),
        'hi-IN': absoluteUrl(localizePath('/', 'hi')),
        'x-default': absoluteUrl(localizePath('/', 'en')),
      },
    },
    openGraph: {
      type: 'website',
      locale: OG_LOCALE[locale],
      siteName: site.siteName,
      url: SITE_URL,
      title: site.seo.defaultTitle || site.siteName,
      description: site.seo.defaultDescription || site.description,
      images: [{ url: absoluteUrl(defaultOg), width: 1200, height: 630, alt: defaultOgAlt }],
    },
    twitter: { card: 'summary_large_image', images: [absoluteUrl(defaultOg)] },
  }
}

export const viewport: Viewport = {
  themeColor: '#5a3522',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [site, locale] = await Promise.all([getSiteSettings(), getRequestLocale()])
  const graph = [organizationSchema(site), websiteSchema(site, locale)]

  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      data-gw-meta-localized={locale}
      className={`${fraunces.variable} ${jakarta.variable} ${notoTamil.variable} ${notoDevanagari.variable}`}
    >
      <body className="bg-canvas text-body antialiased">
        <LocaleProvider locale={locale}>
          <JsonLd id="site-schema" data={graph} />
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[90] focus:rounded-control focus:bg-evergreen focus:px-4 focus:py-2 focus:text-white"
          >
            Skip to content
          </a>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MobileBottomNav />
          <FixedRail
            whatsappHref={waLink(site.whatsappNumber, site.whatsappMessage)}
            email={site.email}
            phone={site.phone}
            phoneE164={site.phoneE164}
          />
          <Analytics site={site} />
          <VisitorTracker />
          {locale !== 'en' ? <AutoTranslate /> : null}
        </LocaleProvider>
      </body>
    </html>
  )
}

function Analytics({ site }: { site: Awaited<ReturnType<typeof getSiteSettings>> }) {
  const { ga4Id, gtmId, metaPixelId } = site.analytics
  if (!ga4Id && !gtmId && !metaPixelId) return null
  return (
    <>
      {ga4Id ? (
        <>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${ga4Id}`} />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga4Id}');`,
            }}
          />
        </>
      ) : null}
      {gtmId ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`,
          }}
        />
      ) : null}
      {metaPixelId ? (
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`,
          }}
        />
      ) : null}
    </>
  )
}

export const dynamic = 'force-dynamic'
