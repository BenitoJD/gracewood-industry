import { Clock, Palette, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/PageHero'
import { StyleQuiz } from '@/components/quiz/StyleQuiz'
import { CtaBand } from '@/components/sections/CtaBand'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container, Section } from '@/components/ui/Section'
import { getLeadSettings, getProjects, getSiteSettings } from '@/lib/data'
import { breadcrumbSchema, buildMetadata } from '@/lib/seo'


export async function generateMetadata(): Promise<Metadata> {
  const projects = await getProjects()
  return buildMetadata({
    title: 'Style Quiz: Find Your Interior Style in 60 Seconds',
    description:
      'Answer six quick questions and discover your interior style: Contemporary, Warm Minimal, Classic Indian, Coastal, Industrial or Luxe: with matching project ideas and a free estimate.',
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
        data={[breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Style quiz', path: '/style-quiz' }])]}
      />
      <PageHero
        title={
          <>
            <span className="border-b-2 border-white">What’s your interior style?</span>{' '}
            <em>Find out in 60 seconds.</em>
          </>
        }
      />

      <Section tone="canvas" className="py-10 md:py-16">
        <Container>
          <div className="mx-auto mb-10 max-w-3xl text-center">
            <p className="text-[15px] leading-[24px] text-body min-[576px]:text-[16px] min-[576px]:leading-[26px]">
              Six quick questions. No sign-up. Get your style mix, matching home tours and finish ideas, then send the
              result to us on WhatsApp or get a free estimate for your home.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-body">
              <span className="inline-flex items-center gap-1.5"><Clock className="size-4 text-evergreen" aria-hidden="true" /> Takes under a minute</span>
              <span className="inline-flex items-center gap-1.5"><Palette className="size-4 text-evergreen" aria-hidden="true" /> 6 styles, 6 questions</span>
              <span className="inline-flex items-center gap-1.5"><Sparkles className="size-4 text-evergreen" aria-hidden="true" /> Free, no login</span>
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

      <CtaBand eyebrow="Found your style?" title="Let’s turn it into a home you’ll love walking into." />
    </>
  )
}

export const dynamic = 'force-dynamic'
