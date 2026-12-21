import Image from 'next/image'

/** White Gracewood logo used inside the standalone referral landing shell. */
export function LandingLogo({
  className,
  priority = false,
}: {
  className?: string
  priority?: boolean
}) {
  return (
    <Image
      src="/logo/gracewood-logo-white.png"
      alt="Gracewood Industry"
      width={512}
      height={512}
      priority={priority}
      unoptimized
      className={className ? `w-auto object-contain ${className}` : 'h-12 w-auto object-contain'}
    />
  )
}
