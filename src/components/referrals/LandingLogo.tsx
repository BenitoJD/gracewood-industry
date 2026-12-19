import Image from 'next/image'

/** White Gracewood wordmark used inside the standalone referral landing shell. */
export function LandingLogo({
  className,
  priority = false,
}: {
  className?: string
  priority?: boolean
}) {
  return (
    <Image
      src="/logo/gracewood-wordmark-white.svg"
      alt="Gracewood Industry"
      width={156}
      height={51}
      priority={priority}
      unoptimized
      className={className ? `w-auto object-contain ${className}` : 'w-auto object-contain'}
    />
  )
}
