import React from 'react'

/**
 * Gracewood admin brand lockup shown on the Payload login screen.
 * Styled by src/app/(payload)/custom.scss under .gw-admin-logo.
 */
export function BrandLogo() {
  return (
    <div className="gw-admin-logo" aria-label="Gracewood Industry">
      <span className="gw-admin-logo__mark">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/gracewood-logo.png?v=2" alt="Gracewood Industry logo" width={58} height={58} className="gw-admin-logo__img" />
      </span>
      <span className="gw-admin-logo__type">
        <span className="gw-admin-logo__name">
          Grace<span>wood</span>
        </span>
        <span className="gw-admin-logo__sub">Industry · Admin desk</span>
      </span>
    </div>
  )
}

/**
 * Compact mark used in the Payload navigation header, using the actual Gracewood logo image.
 */
export function BrandIcon() {
  return (
    <span className="gw-admin-icon" aria-label="Gracewood Industry">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo/gracewood-logo.png?v=2" alt="Gracewood Industry logo" width={30} height={30} />
    </span>
  )
}

/**
 * Short intro rendered between the brand lockup and the login form.
 */
export function LoginIntro() {
  return (
    <div className="gw-admin-login-intro">
      <p className="gw-admin-login-intro__eyebrow">Operations desk</p>
      <p className="gw-admin-login-intro__copy">
        Manage trade enquiries, machined components, catalog packages, trade guides and SEO readiness from one place.
      </p>
      <ul className="gw-admin-login-intro__chips" aria-label="Admin areas">
        <li>Leads &amp; follow-ups</li>
        <li>Catalog &amp; content</li>
        <li>SEO &amp; GEO checks</li>
      </ul>
    </div>
  )
}
