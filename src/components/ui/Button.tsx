import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/format'

export type ButtonVariant = 'primary' | 'brass' | 'outline' | 'ghost' | 'light' | 'whatsapp' | 'dark'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'btn-sweep bg-evergreen text-white shadow-[0_2px_10px_rgba(129,72,130,0.25)] [--sweep-color:#996c9a]',
  brass: 'btn-sweep bg-brass text-[#211321] font-medium [--sweep-color:#ffd449]',
  outline: 'border border-evergreen text-evergreen hover:bg-evergreen hover:text-white',
  ghost: 'text-evergreen hover:bg-[#f7eff7]',
  light: 'bg-white text-evergreen hover:bg-[#f7eff7]',
  whatsapp: 'bg-whatsapp text-white hover:brightness-95',
  dark: 'btn-sweep bg-[#2b172c] text-white [--sweep-color:#814882]',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'min-h-9 px-4 py-1.5 text-[13px] gap-1.5',
  md: 'min-h-11 px-5 py-2 text-[14px] gap-2',
  lg: 'min-h-[50px] px-6 py-2.5 text-[15px] gap-2',
}

export function buttonClasses(opts?: { variant?: ButtonVariant; size?: ButtonSize; className?: string }) {
  return cn(
    'inline-flex max-w-full items-center justify-center rounded-control text-center font-medium leading-[1.2] tracking-[0.005em] transition-all duration-200 ease-out select-none disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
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
