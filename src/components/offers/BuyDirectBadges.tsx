import { Reveal } from '@/components/ui/Reveal'
import { cn } from '@/lib/format'

const BADGES = [
  { title: 'TRADE ONLY', sub: 'We don’t take your client', active: true },
  { title: 'GST INVOICE', sub: 'On every job', active: false },
  { title: 'FIRST-PIECE', sub: 'CHECK', active: false },
  { title: 'ON-TIME', sub: 'DISPATCH', active: false },
]

/**
 * Trade-partner trust block: sentence-case heading pair (desktop/mobile variants),
 * justified paragraph and four circular badges (first solid purple, hover fills purple).
 */
export function BuyDirectBadges({ maxSaving }: { maxSaving?: number }) {
  // Kept for call-site compatibility; packages no longer carry a discount saving.
  void maxSaving

  return (
    <div className="mt-[60px] min-[576px]:mt-[72px] min-[992px]:mt-[88px] min-[1441px]:mt-[108px]">
      <div className="mb-10 px-0 text-center md:mb-[50px] min-[992px]:px-5 min-[1441px]:mb-[60px] min-[1441px]:px-10">
        <h2 className="mb-5 hidden text-center text-[34px] font-normal leading-[38px] text-[#4a4038] md:block min-[992px]:mb-[30px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
          Why trade partners send us their <span className="font-medium">cut lists</span>
        </h2>
        <h2 className="mb-5 text-center text-[22px] font-normal leading-[28px] text-black min-[576px]:mb-[25px] md:hidden">
          Trade rates, straight from our shop floor
          <br />
          <span className="font-medium">For trade partners only</span>
        </h2>
        <p className="text-justify text-[15px] leading-[22px] text-[#4a4038] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
          Gracewood is a trade-only CNC job-work partner in Chettikulam, Nagercoil. Rates are transparent per 8×4 sheet, running metre or panel: indicative, GST extra, and confirmed after cut-list review. Bring your own boards, laminate and edge tape, or ask us to quote material separately. You design it, we machine it, and you keep the client. We do not take on design, assembly, finishing or installation.
        </p>
      </div>

      <div className="mx-auto flex max-w-[300px] flex-wrap justify-center min-[468px]:max-w-[330px] min-[576px]:max-w-none">
        {BADGES.map((b, i) => (
          <Reveal
            key={b.title}
            as="div"
            delay={i * 0.08}
            className="w-1/2 p-[9px_15px] min-[576px]:p-[14px_20px] min-[992px]:w-auto min-[992px]:p-[0_20px] min-[1441px]:p-[0_24px]"
          >
            <div
              className={cn(
                'group mx-auto flex aspect-square w-[125px] items-center justify-center rounded-full border border-[#e4d9cb] p-2 text-center transition-colors duration-300 min-[468px]:w-[140px] min-[576px]:w-[155px] min-[1441px]:w-[200px]',
                b.active
                  ? 'bg-[#1f3d30] hover:bg-[#1f3d30]'
                  : 'bg-[rgba(31, 61, 48,0.2)] hover:bg-[#1f3d30] min-[992px]:bg-white min-[992px]:hover:bg-[#1f3d30]',
              )}
            >
              <div>
                <div
                  className={cn(
                    'mb-[3px] text-[17px] font-bold leading-tight min-[576px]:text-[20px] min-[1441px]:text-[26px]',
                    b.active ? 'text-white' : 'text-[#1f3d30] group-hover:text-white',
                  )}
                >
                  {b.title}
                </div>
                <div
                  className={cn(
                    'text-[13px] leading-tight min-[992px]:text-[16px] min-[1441px]:text-[20px]',
                    b.active ? 'text-white' : 'text-[#4a4038] group-hover:text-white',
                  )}
                >
                  {b.sub}
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
