import { Clock, Palette, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { StyleQuiz } from '@/components/quiz/StyleQuiz'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container, Section } from '@/components/ui/Section'
import { getLeadSettings, getProjects, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema } from '@/lib/seo'
import { buildLocalizedMetadata } from '@/i18n/server'


export async function generateMetadata(): Promise<Metadata> {
  const projects = await getProjects()
  return buildLocalizedMetadata({
    title: 'Panel Finish & Material Finder for CNC Job Work',
    description:
      'Answer six quick questions and find your panel finish and material profile: matte laminate, veneer, carved features, moisture-resistant boards, exposed ply or high-gloss acrylic. See matching job-work examples and send your cut list for a quote.',
    path: '/style-quiz',
    image: projects[0]?.heroImage,
  })
}

export default async function StyleQuizPage() {
  const [projects, site, leadSettings] = await Promise.all([getProjects(), getSiteSettings(), getLeadSettings()])
  const quizProjects = projects.map((p) => ({ title: p.title, slug: p.slug, style: p.style, city: p.city, bhk: p.bhk }))

  return (
    <>
      <JsonLd
        id="quiz-schema"
        data={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Panel finish finder', path: '/style-quiz' }])]}
      />
      <PageHero
        title={
          <>
            <span className="border-b-2 border-white">Find your panel finish</span>{' '}
            <em>in under a minute.</em>
          </>
        }
      />

      <Section tone="canvas" className="py-10 md:py-16">
        <Container>
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <p className="text-[15px] leading-[24px] text-body min-[576px]:text-[16px] min-[576px]:leading-[26px]">
              Six quick questions. No sign-up. Get your panel finish and material profile, matching job-work examples and
              machining notes, then send the result to us on WhatsApp or ask for a cut-list quote.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-body">
              <span className="inline-flex items-center gap-1.5"><Clock className="size-4 text-evergreen" aria-hidden="true" /> Takes under a minute</span>
              <span className="inline-flex items-center gap-1.5"><Palette className="size-4 text-evergreen" aria-hidden="true" /> 6 profiles, 6 questions</span>
              <span className="inline-flex items-center gap-1.5"><Sparkles className="size-4 text-evergreen" aria-hidden="true" /> No login needed</span>
            </div>
          </div>
          <StyleQuiz
            projects={quizProjects}
            whatsappNumber={site.whatsappNumber}
            phone={site.phone}
            phoneE164={site.phoneE164}
            slaMinutes={leadSettings.responseSlaMinutes || 5}
            turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          />
        </Container>
      </Section>

      <CtaBand
        eyebrow="Found your finish profile?"
        title="Send your cut list and we’ll match panels and machining to it."
        points={['Cut-list review with every quote', 'Written quote with clear inclusions and exclusions', 'Bring your own boards or ask us to quote material']}
      />
    </>
  )
}

export const dynamic = 'force-dynamic'
