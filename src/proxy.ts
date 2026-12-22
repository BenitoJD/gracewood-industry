import { NextResponse, type NextRequest } from 'next/server'
import { isLocale, stripLocalePrefix, type Locale } from '@/i18n/config'

/** 301 redirects for legacy Firebase-era URLs (grace-wood-industry-d2899.web.app). */
const LEGACY: Record<string, string> = {
  '/cnc_cutting.html': '/services/cnc-cutting',
  '/panel_processing.html': '/services/panel-processing',
  '/furniture_manufacturing.html': '/products',
  '/assembly.html': '/products',
  '/quality_control.html': '/services/quality-control',
  '/service-detail.html': '/services',
  '/index.html': '/',
}

/** First-party anonymous visitor ID cookie (HttpOnly, 1 year). Read by `/api/track` and `/api/leads`. */
const VISITOR_COOKIE = 'gw_vid'
const VISITOR_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** Request header consumed by the root layout to set <html lang>, fonts and LocaleProvider. */
const LOCALE_HEADER = 'x-gw-locale'

function isValidVisitorId(value: string | undefined): value is string {
  return Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))
}

/**
 * Continue (or internally rewrite) the request while:
 *  - exposing the active locale on the internal request as `x-gw-locale`
 *  - minting/persisting the anonymous visitor cookie on the response as before
 */
function continueWithLocale(request: NextRequest, locale: Locale, rewriteUrl?: URL) {
  const existing = request.cookies.get(VISITOR_COOKIE)?.value
  let visitorId: string | null = null
  if (!isValidVisitorId(existing)) {
    visitorId = crypto.randomUUID()
    // Mutating request.cookies updates request.headers Cookie before the Headers copy below.
    request.cookies.set(VISITOR_COOKIE, visitorId)
  }

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(LOCALE_HEADER, locale)

  const response = rewriteUrl
    ? NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } })

  if (visitorId) {
    response.cookies.set({
      name: VISITOR_COOKIE,
      value: visitorId,
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: VISITOR_COOKIE_MAX_AGE,
    })
  }
  return response
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const target = LEGACY[pathname]
  if (target) {
    return NextResponse.redirect(new URL(target, request.url), 301)
  }

  const firstSegment = pathname.split('/')[1] || ''

  // Canonical English URLs are unprefixed: /en and /en/* permanently redirect to the bare path.
  if (firstSegment === 'en') {
    const url = request.nextUrl.clone()
    url.pathname = stripLocalePrefix(pathname)
    return NextResponse.redirect(url, 301)
  }

  // Localized pages (/ta, /hi) are rewritten internally to the English route while keeping the
  // browser URL prefixed; the locale travels to the layout via the x-gw-locale request header.
  if (firstSegment && isLocale(firstSegment) && firstSegment !== 'en') {
    const rewriteUrl = request.nextUrl.clone()
    rewriteUrl.pathname = stripLocalePrefix(pathname)
    return continueWithLocale(request, firstSegment, rewriteUrl)
  }

  return continueWithLocale(request, 'en')
}

export const config = {
  // Public pages only (skip API, admin, Next internals, media/img and static files),
  // plus the legacy .html URLs so their 301 redirects are handled before Next routing.
  matcher: [
    '/((?!api|admin|_next|media|img|.*\\..*).*)',
    '/cnc_cutting.html',
    '/panel_processing.html',
    '/furniture_manufacturing.html',
    '/assembly.html',
    '/quality_control.html',
    '/service-detail.html',
    '/index.html',
  ],
}
