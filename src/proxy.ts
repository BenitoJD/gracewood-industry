import { NextResponse, type NextRequest } from 'next/server'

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

function isValidVisitorId(value: string | undefined): value is string {
  return Boolean(value && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const target = LEGACY[pathname]
  if (target) {
    return NextResponse.redirect(new URL(target, request.url), 301)
  }

  const existing = request.cookies.get(VISITOR_COOKIE)?.value
  if (isValidVisitorId(existing)) {
    return NextResponse.next()
  }

  // New (or invalid) visitor: mint a random ID, expose it on the request for this render,
  // and persist it on the response so client-side beacons and later visits share the session.
  const visitorId = crypto.randomUUID()
  request.cookies.set(VISITOR_COOKIE, visitorId)
  const response = NextResponse.next({ request })
  response.cookies.set({
    name: VISITOR_COOKIE,
    value: visitorId,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: VISITOR_COOKIE_MAX_AGE,
  })
  return response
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
