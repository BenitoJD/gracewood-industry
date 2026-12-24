'use client'

import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import { useState } from 'react'
import { JobApplyModal, type JobOption } from '@/components/forms/JobApplyModal'
import type { Job } from '@/lib/types'
import { jobQualification, jobSpecialization } from './jobDisplay'

/** D'LIFE `.jobListing` - 2-column shadow card grid with an Apply Now modal. */
export function CareersList({
  jobs,
  contact,
}: {
  jobs: Job[]
  contact: { email: string; phone: string; phoneE164: string }
}) {
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null)
  const jobOptions: JobOption[] = jobs.map((j) => ({ id: j.id, title: j.title }))

  return (
    <>
      <div className="-m-2 flex flex-wrap">
        {jobs.map((job) => {
          const qualification = jobQualification(job)
          const specialization = jobSpecialization(job)
          return (
            <div key={job.id} className="flex w-full p-2 md:w-1/2">
              <article className="flex h-full w-full flex-wrap rounded-[5px] bg-white px-[30px] pb-[38px] pt-[30px] shadow-[0_2px_6px_rgba(0,0,0,0.16)] min-[576px]:px-[33px] min-[576px]:pb-[42px] min-[576px]:pl-9 min-[576px]:pt-[35px] min-[992px]:px-9 min-[992px]:pb-[46px] min-[992px]:pl-[42px] min-[992px]:pt-10 min-[1441px]:px-[38px] min-[1441px]:pb-[50px] min-[1441px]:pl-[50px] min-[1441px]:pt-[45px]">
                <div className="gw-job-copy w-full pb-[22px] min-[1200px]:w-[calc(100%-130px)] min-[1200px]:pb-0 min-[1200px]:pr-5">
                  <h2 className="mb-[15px] text-[18px] font-medium leading-[20.5px] text-black min-[468px]:leading-[24px] min-[576px]:mb-[22px] min-[576px]:text-[19px] min-[1200px]:leading-[28.8px] min-[1441px]:mb-[30px] min-[1441px]:text-[20px]">
                    <Link href={`/careers/${job.slug}`} className="transition-colors hover:text-[#5a3522]">
                      {job.title}
                    </Link>
                  </h2>
                  <ul className="space-y-[14px] text-[15px] leading-[22px] text-[#4a4038] min-[576px]:text-[16px] min-[576px]:leading-[26px] min-[768px]:space-y-4 min-[992px]:space-y-[19px] min-[1441px]:space-y-[22px]">
                    <li>Qualification: {qualification}</li>
                    <li>Experience: {job.experience || 'Fresher'}</li>
                    {specialization ? <li>Specialization: {specialization}</li> : null}
                  </ul>
                </div>
                <div className="gw-job-action flex w-full items-end justify-center min-[1200px]:w-[130px]">
                  <button
                    type="button"
                    onClick={() => setSelectedJobId(job.id)}
                    aria-haspopup="dialog"
                    className="btn-sweep mx-auto flex min-h-[44px] items-center justify-center rounded-[5px] border border-[#5a3522] bg-[#5a3522] px-4 py-2 text-center text-[15px] font-normal text-white min-[576px]:rounded-lg min-[576px]:text-[16px] min-[1200px]:text-[17px]"
                  >
                    Apply Now
                  </button>
                </div>
              </article>
            </div>
          )
        })}
      </div>

      <JobApplyModal
        open={selectedJobId !== null}
        initialJobId={selectedJobId ?? undefined}
        jobs={jobOptions}
        contact={contact}
        onClose={() => setSelectedJobId(null)}
      />
    </>
  )
}
