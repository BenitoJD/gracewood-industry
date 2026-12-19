import type { Job } from '@/lib/types'

type JobExtra = Job & { qualification?: string | null; specialization?: string | null }

const EDUCATION_RE =
  /(diploma|degree|graduat|\biti\b|b\.?\s?tech|b\.?\s?e\b|b\.?\s?sc|b\.?\s?ca|b\.?\s?com|mba|12th|10th|sslc|hsc|plus two)/i
const SPECIALIZATION_RE = /speciali[sz](?:ation|ed)\s*(?:in|:|-)?\s*(.+)/i

/**
 * Prefer explicit `qualification` / `specialization` values when the Jobs schema provides them;
 * otherwise derive them from the requirements text. The fallback stays generic instead of
 * inventing a specific credential (e.g. claiming an ITI/Diploma for an operator role that
 * only asks for hands-on experience).
 */
export function jobQualification(job: Job): string {
  const extra = job as JobExtra
  if (extra.qualification?.trim()) return extra.qualification.trim()
  const fromRequirements = job.requirements?.find((r) => EDUCATION_RE.test(r))
  if (fromRequirements) return fromRequirements
  const haystack = `${job.department || ''} ${job.title || ''}`.toLowerCase()
  if (/production|factory|cnc|manufactur|machine/.test(haystack)) {
    return 'Relevant technical qualification or equivalent hands-on factory experience'
  }
  return 'Relevant qualification or equivalent experience'
}

export function jobSpecialization(job: Job): string | null {
  const extra = job as JobExtra
  if (extra.specialization?.trim()) return extra.specialization.trim()
  for (const requirement of job.requirements ?? []) {
    const match = requirement.match(SPECIALIZATION_RE)
    if (match?.[1]?.trim()) return match[1].trim()
  }
  return null
}
