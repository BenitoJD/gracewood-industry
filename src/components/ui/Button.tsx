import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/format'

export type ButtonVariant = 'primary' | 'brass' | 'outline' | 'ghost' | 'light' | 'whatsapp' | 'dark'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'btn-sweep border border-evergreen bg-evergreen text-white [--sweep-color:#7a5235]',
  // Legacy alias: yellow brass fills are no longer used as primary actions on D'LIFE-parity pages.
  brass: 'btn-sweep border border-evergreen bg-evergreen text-white [--sweep-color:#7a5235]',
  outline: 'border border-evergreen bg-white text-evergreen hover:bg-evergreen hover:text-white',
  ghost: 'text-evergreen hover:bg-[#efe6d8]',
  light: 'bg-white text-evergreen hover:bg-[#efe6d8]',
  whatsapp: 'bg-whatsapp text-white hover:brightness-95',
  dark: 'btn-sweep bg-[#2a1e16] text-white [--sweep-color:#5a3522]',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] rounded-[5px] px-[15px] py-[9px] text-[12px] gap-1.5 min-[468px]:min-h-[45px] min-[468px]:rounded-[8px] min-[468px]:px-[10px] min-[468px]:text-[13px] min-[992px]:px-5 min-[1681px]:min-h-[50px] min-[1681px]:px-5 min-[1681px]:text-[18px]',
  md: 'min-h-[44px] rounded-[5px] px-[15px] py-[9px] text-[12px] gap-2 min-[468px]:min-h-[45px] min-[468px]:rounded-[8px] min-[468px]:px-[10px] min-[468px]:text-[13px] min-[992px]:px-5 min-[1681px]:min-h-[50px] min-[1681px]:px-5 min-[1681px]:text-[18px]',
  lg: 'min-h-[44px] rounded-[5px] px-[15px] py-[9px] text-[12px] gap-2 min-[468px]:min-h-[45px] min-[468px]:rounded-[8px] min-[468px]:px-[10px] min-[468px]:text-[13px] min-[992px]:px-5 min-[1681px]:min-h-[50px] min-[1681px]:px-5 min-[1681px]:text-[18px]',
}

export function buttonClasses(opts?: { variant?: ButtonVariant; size?: ButtonSize; className?: string }) {
  return cn(
    'inline-flex max-w-full items-center justify-center rounded-control text-center font-medium leading-[1.2] transition-colors duration-300 ease-out select-none disabled:pointer-events-none disabled:opacity-50',
    VARIANTS[opts?.variant ?? 'primary'],
    SIZES[opts?.size ?? 'md'],
    opts?.className,
  )
}

type LinkButtonProps = {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  external?: boolean
} & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className' | 'children'>

export function ButtonLink({ href, children, variant, size, className, external, ...rest }: LinkButtonProps) {
  const classes = buttonClasses({ variant, size, className })
  const isExternal = external ?? /^(https?:|tel:|mailto:)/.test(href)
  if (isExternal) {
    return (
      <a href={href} className={classes} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
        {children}
      </a>
    )
  }
  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  )
}

type ButtonProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  className?: string
  children: ReactNode
} & ComponentPropsWithoutRef<'button'>

export function Button({ variant, size, className, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </button>
  )
}
