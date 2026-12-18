import { NextResponse, type NextRequest } from 'next/server'

/** 301 redirects for legacy Firebase-era URLs (grace-wood-industry-d2899.web.app). */
const LEGACY: Record<string, string> = {
  '/cnc_cutting.html': '/services/cnc-cutting',
  '/panel_processing.html': '/services/panel-processing',
  '/furniture_manufacturing.html': '/services/furniture-manufacturing',
  '/assembly.html': '/services/assembly',
  '/quality_control.html': '/services/quality-control',
  '/service-detail.html': '/services',
  '/index.html': '/',
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const target = LEGACY[pathname]
  if (target) {
    return NextResponse.redirect(new URL(target, request.url), 301)
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/cnc_cutting.html', '/panel_processing.html', '/furniture_manufacturing.html', '/assembly.html', '/quality_control.html', '/service-detail.html', '/index.html'],
}
