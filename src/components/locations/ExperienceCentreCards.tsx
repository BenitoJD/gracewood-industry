import { MapPin, Phone } from 'lucide-react'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import type { ReactNode } from 'react'
import { DlHeading } from '@/components/locations/typography'
import type { Location, Showroom } from '@/lib/types'

function embedUrl() {
  return 'https://www.openstreetmap.org/export/embed.html?bbox=77.4235%2C8.1684%2C77.4375%2C8.1791&layer=mapnik&marker=8.173793%2C77.4304802'
}

/**
 * Factory and pickup point cards (white 431x524 card, shadow, map iframe 220px)
 * with a 3-col coverage / address / map row when the city is a service area.
 */
export function ExperienceCentreCards({
  city,
  location,
  showrooms,
  nearestShowroom,
  sitePhone,
  siteMapsUrl,
  visitHref = '#city-enquiry',
  after,
}: {
  city: string
  location: Location
  showrooms: Showroom[]
  nearestShowroom?: Showroom | null
  sitePhone: string
  siteMapsUrl?: string
  visitHref?: string
  after?: ReactNode
}) {
  const single = showrooms.length === 1
  const hasShowrooms = showrooms.length > 0
  const fallbackShowroom = nearestShowroom || null

  return (
    <section className="bg-white pb-[55px] pt-[42px] min-[992px]:pb-[98px] min-[992px]:pt-[72px]">
      <div className="container-page">
        <DlHeading className="mb-[24px] min-[992px]:mb-[42px]">
          {hasShowrooms
            ? `Visit Our Factory & Pickup Point in ${city}`
            : `We Serve Trade Partners in ${city}`}
        </DlHeading>

        {hasShowrooms ? (
          <>
            <div
              className={
                single
                  ? 'mx-auto w-full max-w-[431px]'
                  : 'grid gap-[22px] min-[768px]:grid-cols-2 min-[992px]:grid-cols-3 min-[992px]:justify-items-center'
              }
            >
              {showrooms.map((s) => {
                const phone = s.phones?.[0] || sitePhone
                const phoneE164 = phone.replace(/[^\d+]/g, '')
                const mapUrl = s.mapsUrl || siteMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`
                return (
                  <article
                    key={s.id}
                    className="flex w-full min-w-0 flex-col bg-white px-[24px] pb-[26px] pt-[28px] shadow-[0_2px_6px_0_rgba(0,0,0,0.16)] min-[992px]:max-w-[431px] min-[992px]:px-[36px] min-[992px]:pb-[34px] min-[992px]:pt-[34px]"
                  >
                    <h3 className="mb-[18px] text-center text-[18px] font-medium uppercase leading-[24px] text-[#5a3522]">
                      {s.name}
                    </h3>
                    <div className="mb-[22px] min-[992px]:mb-[28px]">
                      <p className="mb-[14px] text-center text-[16px] leading-[24px] text-[#4a4038] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                        {s.address}
                      </p>
                      <p className="text-center text-[16px] leading-[24px] text-[#4a4038] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                        Call:{' '}
                        <a href={`tel:${phoneE164}`} className="transition-colors hover:text-[#5a3522]">
                          {phone}
                        </a>
                      </p>
                    </div>
                    <div className="mt-auto h-[180px] w-full overflow-hidden bg-[#f3ede3] min-[992px]:h-[220px]">
                      <iframe
                        title={`Map to ${s.name}`}
                        src={embedUrl()}
                        loading="eager"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-full w-full border-0"
                      />
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="mt-[26px] flex flex-col items-center gap-3 text-center min-[992px]:mt-[34px]">
              <Link href={visitHref} className="dl-btn-main btn-sweep">
                Send Your Cut List
              </Link>
              {single ? (
                <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[14px] text-[#4a4038] min-[992px]:text-[15px]">
                  <Link href={`/showrooms/${showrooms[0].slug}`} className="font-medium text-[#5a3522] hover:underline">
                    Factory photos, timings &amp; directions →
                  </Link>
                  <Link href={`/locations/${location.slug}`} className="font-medium text-[#5a3522] hover:underline">
                    Job work in {location.city} →
                  </Link>
                </p>
              ) : null}
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto grid max-w-[1320px] gap-[24px] min-[992px]:grid-cols-3 min-[992px]:gap-[16px]">
              <div>
                <p className="text-justify text-[15px] leading-[26px] text-[#4a4038] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                  {[location.intro, location.description].map((s) => (s || '').trim()).filter(Boolean).join(' ')}
                </p>
                <p className="mt-3 text-[15px] leading-[24px] text-[#4a4038]/85 min-[992px]:text-[16px]">
                  {city} is a service area: send your cut list or DXF and we confirm nesting and a written quote before
                  machining. Pickup is at our Nagercoil unit, or we arrange delivery or Porter at actuals. We do not
                  design or finish interiors; factory assembling and on-site installation are available at listed rates.
                </p>
                <Link href={visitHref} className="dl-btn-main btn-sweep mx-0 mt-[22px]">
                  Send Your Cut List
                </Link>
              </div>

              <div>
                <h3 className="mb-[10px] text-[14px] font-medium uppercase leading-[18px] tracking-[0.02em] text-[#5a3522] min-[992px]:mb-[15px] min-[992px]:text-[20px] min-[992px]:leading-[24px]">
                  Factory &amp; Pickup Address:
                </h3>
                {fallbackShowroom ? (
                  <>
                    <p className="mb-[16px] text-justify text-[15px] leading-[26px] text-[#4a4038] min-[992px]:mb-[22px] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                      {fallbackShowroom.address}
                    </p>
                    <p className="text-[15px] leading-[26px] text-[#4a4038] min-[992px]:text-[17px] min-[992px]:leading-[26px]">
                      Call:{' '}
                      <a
                        href={`tel:${(fallbackShowroom.phones?.[0] || sitePhone).replace(/[^\d+]/g, '')}`}
                        className="transition-colors hover:text-[#5a3522]"
                      >
                        {fallbackShowroom.phones?.[0] || sitePhone}
                      </a>
                    </p>
                    {fallbackShowroom.hours ? (
                      <p className="mt-3 whitespace-pre-line text-[14px] leading-[24px] text-[#4a4038]/80 min-[992px]:text-[15px]">
                        {fallbackShowroom.hours}
                      </p>
                    ) : null}
                    <Link
                      href={`/showrooms/${fallbackShowroom.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#5a3522] hover:underline"
                    >
                      <MapPin className="size-[18px]" strokeWidth={1.7} aria-hidden="true" /> Visit our Nagercoil factory &amp; pickup point →
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="text-[15px] leading-[26px] text-[#4a4038]">
                      Gracewood factory &amp; pickup point, Chettikulam, Nagercoil, Tamil Nadu.
                    </p>
                    <p className="mt-4 flex items-center gap-2 text-[15px] leading-[26px] text-[#4a4038]">
                      <Phone className="size-4 text-[#5a3522]" aria-hidden="true" /> {sitePhone}
                    </p>
                  </>
                )}
              </div>

              <div>
                {fallbackShowroom ? (
                  <>
                    <div className="h-[200px] w-full overflow-hidden bg-[#f3ede3] min-[992px]:h-[270px]">
                      <iframe
                        title={`Map to ${fallbackShowroom.name}`}
                        src={embedUrl()}
                        loading="eager"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="h-full w-full border-0"
                      />
                    </div>
                    <a
                      href={
                        fallbackShowroom.mapsUrl ||
                        siteMapsUrl ||
                        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fallbackShowroom.address)}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-medium text-[#5a3522] hover:underline"
                    >
                      <MapPin className="size-[18px]" strokeWidth={1.7} aria-hidden="true" /> Open in Google Maps
                    </a>
                  </>
                ) : (
                  <div className="grid h-[200px] place-items-center border border-[#e4d9cb] bg-[#f7f2e9] text-center text-[15px] text-[#4a4038] min-[992px]:h-[270px]">
                    <span>
                      Pickup at Nagercoil
                      <br />
                      Delivery or Porter at actuals
                    </span>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {after ? <div className="mt-[30px] min-[992px]:mt-[44px]">{after}</div> : null}
      </div>
    </section>
  )
}
