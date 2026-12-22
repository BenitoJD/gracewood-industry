'use client'

import { ChevronDown } from 'lucide-react'
import Image from 'next/image'
import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/format'

export type ShowcaseProject = {
  id: number
  slug: string
  title: string
  city: string
  images: { src: string; alt: string }[]
}

const SPLIT_MQ = '(min-width: 769px)'
const INITIAL_DESKTOP = 4
const INITIAL_MOBILE = 3
const STEP_DESKTOP = 2
const STEP_MOBILE = 1

/**
 * Job-work case study rows: alternating #f7f2e9 rows from 992px,
 * left portrait label card + right auto-playing 2-up carousel with a dark right rail.
 * The desktop split starts at 769px; below that only the mobile main slide + 5-up
 * synced thumbnail strip render on white rows with a 32px gap.
 */
export function ProjectShowcase({ projects }: { projects: ShowcaseProject[] }) {
  // Deterministic SSR limits for both breakpoints; extra rows stay in the DOM with
  // CSS visibility so mobile does not collapse after hydration.
  const [limits, setLimits] = useState({ desktop: INITIAL_DESKTOP, mobile: INITIAL_MOBILE })

  const needsDesktop = limits.desktop < projects.length
  const needsMobile = limits.mobile < projects.length
  const shown = projects.slice(0, Math.max(limits.desktop, limits.mobile))

  const loadMore = () => {
    const desktop = window.matchMedia(SPLIT_MQ).matches
    setLimits((prev) =>
      desktop
        ? { ...prev, desktop: Math.min(projects.length, prev.desktop + STEP_DESKTOP) }
        : { ...prev, mobile: Math.min(projects.length, prev.mobile + STEP_MOBILE) },
    )
  }

  return (
    <div>
      {shown.map((project, index) => {
        const showDesktop = index < limits.desktop
        const showMobile = index < limits.mobile
        return (
          <div
            key={project.id}
            className={cn(
              'mb-8 last:mb-0 min-[992px]:mb-0',
              showDesktop && showMobile
                ? ''
                : showDesktop
                  ? 'hidden min-[769px]:block'
                  : showMobile
                    ? 'min-[769px]:hidden'
                    : 'hidden',
            )}
          >
            <ProjectRow project={project} index={index} />
          </div>
        )
      })}

      {needsDesktop || needsMobile ? (
        <div
          className={cn(
            'container-page relative z-10 mt-[-22px] justify-end min-[992px]:-mt-[35px]',
            needsDesktop && needsMobile
              ? 'flex'
              : needsDesktop
                ? 'hidden min-[769px]:flex'
                : 'flex min-[769px]:hidden',
          )}
        >
          <button
            type="button"
            onClick={loadMore}
            className="dl-load-btn btn-sweep relative z-10 [--sweep-color:#7a5235] hover:text-white max-[768px]:h-8 max-[768px]:min-w-[117px] max-[768px]:rounded-[3px] max-[768px]:px-0 max-[768px]:text-[15px]"
          >
            <span>Load More</span>
            <ChevronDown className="size-[13px] shrink-0 min-[1200px]:size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </div>
  )
}

function ProjectRow({ project, index }: { project: ShowcaseProject; index: number }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useRef(false)
  const count = project.images.length

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])

  useEffect(() => {
    if (paused || count <= 1) return
    const id = window.setInterval(() => {
      if (reduced.current) return
      setActive((a) => (a + 1) % count)
    }, 2000)
    return () => window.clearInterval(id)
  }, [paused, count])

  if (!count) return null

  // Desktop carousel: two slides visible at a time, sliding one step per tick.
  const desktopIndex = active % count
  const desktopSlides = [...project.images, ...project.images.slice(0, 2)]
  const href = `/projects/${project.slug}`
  const thumbPage = count > 5 ? Math.floor(active / 5) : 0

  return (
    <section
      className={cn(
        'w-full bg-white min-[992px]:py-[46px] min-[992px]:pb-[50px]',
        index % 2 === 0 ? 'min-[992px]:bg-[#f7f2e9]' : 'min-[992px]:bg-white',
      )}
      aria-label={project.title}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <div className="container-page flex flex-col min-[769px]:flex-row min-[769px]:items-stretch min-[769px]:gap-0">
        {/* Left label card - desktop split only (hidden on mobile) */}
        <Link
          href={href}
          className="group relative hidden h-[255px] w-full shrink-0 overflow-hidden bg-[#2a1e16] min-[769px]:block min-[769px]:h-[305px] min-[769px]:w-[250px] min-[992px]:w-[290px] min-[1200px]:h-[330px] min-[1200px]:w-[320px] min-[1441px]:h-[360px] min-[1441px]:w-[350px] min-[1551px]:h-[390px] min-[1551px]:w-[390px]"
        >
          <Image
            src={project.images[0].src}
            alt={project.images[0].alt || project.title}
            fill
            sizes="(min-width: 1551px) 390px, (min-width: 1441px) 350px, (min-width: 1200px) 320px, (min-width: 992px) 290px, 250px"
            className="object-cover transition-transform duration-[600ms] group-hover:scale-[1.08]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" aria-hidden="true" />
          <span className="absolute inset-x-3 bottom-[15px] flex flex-col items-center text-center">
            <span className="mb-[6px] text-[22px] font-medium leading-tight text-[#e8c892] min-[1441px]:text-[24px]">
              {project.title}
            </span>
            <span className="text-[16px] font-light leading-tight text-white min-[1441px]:text-[18px]">
              {project.city}
            </span>
          </span>
        </Link>

        {/* Desktop split: 2-up auto carousel with dark right rail */}
        <div className="hidden min-w-0 flex-1 pl-[18px] min-[769px]:block min-[1441px]:pl-[22px]">
          <div className="relative h-[305px] overflow-hidden min-[1200px]:h-[330px] min-[1441px]:h-[360px] min-[1551px]:h-[390px]">
            <div className="h-full overflow-hidden pr-[126px] min-[1200px]:pr-[170px] min-[1441px]:pr-[210px]">
              <div
                className="flex h-full transition-transform duration-[600ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]"
                style={{ transform: `translate3d(-${desktopIndex * 50}%, 0, 0)` }}
              >
                {desktopSlides.map((img, i) => (
                  <Link
                    key={`${img.src}-${i}`}
                    href={href}
                    aria-label={`View ${project.title}: photo ${(i % count) + 1}`}
                    className="group relative block h-full w-1/2 shrink-0 px-1"
                    aria-hidden={i >= count ? true : undefined}
                    tabIndex={i >= count ? -1 : undefined}
                  >
                    <span className="relative block h-full w-full overflow-hidden bg-sand">
                      <Image
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="(min-width: 1551px) 25vw, (min-width: 1200px) 30vw, 40vw"
                        className="object-cover transition-transform duration-[600ms] group-hover:scale-[1.08]"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            {/* Dark right rail + thin next arrow */}
            <div className="absolute inset-y-0 right-0 w-[126px] bg-black/70 min-[1200px]:w-[166px] min-[1441px]:w-[210px]">
              <button
                type="button"
                onClick={() => setActive((a) => (a + 1) % count)}
                aria-label={`Next photo of ${project.title}`}
                className="absolute right-[45px] top-1/2 grid h-[78px] w-[25px] -translate-y-1/2 place-items-center text-white transition-opacity hover:opacity-80"
              >
                <svg
                  width="25"
                  height="78"
                  viewBox="0 0 25.034 77.719"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-[78px] w-[25px]"
                  aria-hidden="true"
                >
                  <path d="M0.861 0.508l23.007 39.041-23.007 37.648" stroke="#fff" strokeWidth="2" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile: main slide + synced 5-up thumbnail strip */}
        <div className="min-[769px]:hidden">
          <Link href={href} className="relative block h-[395px] w-full overflow-hidden bg-sand min-[576px]:h-[490px]">
            <Image
              key={project.images[active].src}
              src={project.images[active].src}
              alt={project.images[active].alt || project.title}
              fill
              sizes="(max-width: 768px) 100vw, 1px"
              className="object-cover"
            />
            <span className="absolute inset-x-0 bottom-0 h-[115px] bg-gradient-to-t from-black via-black/60 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-3 bottom-[15px] flex flex-col items-center text-center">
              <span className="mb-[5px] text-[20px] font-medium leading-tight text-[#e8c892]">{project.title}</span>
              <span className="text-[14px] font-light leading-tight text-white">{project.city}</span>
            </span>
          </Link>
          <div className="mt-[3px] overflow-hidden">
            <div
              className="flex h-[70px] w-full transition-transform duration-[500ms] ease-out min-[576px]:h-[120px]"
              style={{ transform: `translate3d(-${thumbPage * 100}%, 0, 0)` }}
            >
              {project.images.map((img, i) => (
                <button
                  key={`${img.src}-${i}`}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show photo ${i + 1} of ${project.title}`}
                  aria-current={i === active ? 'true' : undefined}
                  className="relative h-full w-1/5 min-w-0 flex-none p-[1.5px]"
                >
                  <span className="relative block h-full w-full overflow-hidden">
                    <Image src={img.src} alt="" fill sizes="20vw" className="object-cover" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
