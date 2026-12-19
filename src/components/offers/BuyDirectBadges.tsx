import { Reveal } from '@/components/ui/Reveal'
import { cn } from '@/lib/format'

const BADGES = [
  { title: '100%', sub: 'CUSTOMIZED', active: true },
  { title: 'FACTORY', sub: 'DIRECT PRICING', active: false },
  { title: 'ON-TIME', sub: 'DELIVERY', active: false },
  { title: 'LIFETIME', sub: 'SERVICE', active: false },
]

/**
 * D'LIFE "Buy Direct" trust block: sentence-case heading pair (desktop/mobile variants),
 * justified paragraph and four circular badges (first solid purple, hover fills purple).
 */
export function BuyDirectBadges({ maxSaving = 31 }: { maxSaving?: number }) {
  return (
    <div className="mt-[60px] min-[576px]:mt-[72px] min-[992px]:mt-[88px] min-[1441px]:mt-[108px]">
      <div className="mb-10 px-0 text-center md:mb-[50px] min-[992px]:px-5 min-[1441px]:mb-[60px] min-[1441px]:px-10">
        <h2 className="mb-5 hidden text-center text-[34px] font-normal leading-[38px] text-[#4c4c4c] md:block min-[992px]:mb-[30px] min-[1441px]:text-[40px] min-[1441px]:leading-[45px]">
          Buy Direct from Our Factory &amp; <span className="font-medium">Save up to {maxSaving}%</span>
        </h2>
        <h2 className="mb-5 text-center text-[22px] font-normal leading-[28px] text-black min-[576px]:mb-[25px] md:hidden">
          Buy Direct – Save up to {maxSaving}%
          <br />
          <span className="font-medium">On Offer Packages</span>
        </h2>
        <p className="text-justify text-[15px] leading-[22px] text-[#4c4c4c] min-[576px]:text-[16px] min-[576px]:leading-[26px]">
          Gracewood packages bring factory-direct pricing to your home. Everything is manufactured in our own Nagercoil factory and installed by our own team, so there are no dealer margins or franchise markups. Every package is fully customisable: remove an item you don’t need for a credit, or add and upgrade products after a free site measurement. Your final price is confirmed in an itemised written quote, and any additions outside the package are priced transparently after measurement.
        </p>
      </div>

      <div className="mx-auto flex max-w-[300px] flex-wrap justify-center min-[468px]:max-w-[330px] min-[576px]:max-w-none">
        {BADGES.map((b, i) => (
          <Reveal
            key={b.title}
            as="div"
            delay={i * 0.08}
            className="w-1/2 p-[9px_15px] min-[576px]:p-[14px_20px] min-[769px]:w-1/3 min-[992px]:w-auto min-[992px]:p-[0_20px] min-[1441px]:p-[0_24px]"
          >
            <div
              className={cn(
                'group mx-auto flex aspect-square w-[125px] items-center justify-center rounded-full border border-[#e2e2e2] p-2 text-center transition-colors duration-300 min-[468px]:w-[140px] min-[576px]:w-[155px] min-[1441px]:w-[200px]',
                b.active
                  ? 'bg-[#814882] hover:bg-[#814882]'
                  : 'bg-[rgba(129,72,130,0.2)] hover:bg-[#814882] min-[769px]:bg-white min-[769px]:hover:bg-[#814882]',
              )}
            >
              <div>
                <div
                  className={cn(
                    'mb-[3px] text-[17px] font-bold leading-tight min-[576px]:text-[20px] min-[1441px]:text-[26px]',
                    b.active ? 'text-white' : 'text-[#814882] group-hover:text-white',
                  )}
                >
                  {b.title}
                </div>
                <div
                  className={cn(
                    'text-[13px] leading-tight min-[992px]:text-[16px] min-[1441px]:text-[20px]',
                    b.active ? 'text-white' : 'text-[#4c4c4c] group-hover:text-white',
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
