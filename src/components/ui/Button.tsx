import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/format'

export type ButtonVariant = 'primary' | 'brass' | 'outline' | 'ghost' | 'light' | 'whatsapp' | 'dark'
export type ButtonSize = 'sm' | 'md' | 'lg'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-evergreen text-canvas hover:bg-evergreen-soft shadow-soft',
  brass: 'bg-brass text-evergreen-deep hover:bg-brass-light font-semibold',
  outline: 'border border-evergreen/25 text-evergreen hover:bg-evergreen hover:text-canvas',
  ghost: 'text-evergreen hover:bg-sand',
  light: 'bg-canvas text-evergreen hover:bg-white',
  whatsapp: 'bg-whatsapp text-white hover:brightness-95',
  dark: 'bg-evergreen-deep text-canvas hover:bg-evergreen',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm gap-1.5',
  md: 'h-11 px-5 text-[0.9375rem] gap-2',
  lg: 'h-12 px-6 text-base gap-2',
}

export function buttonClasses(opts?: { variant?: ButtonVariant; size?: ButtonSize; className?: string }) {
  return cn(
    'inline-flex items-center justify-center rounded-control font-medium tracking-[-0.005em] transition-all duration-200 ease-out select-none whitespace-nowrap disabled:opacity-50 disabled:pointer-events-none active:translate-y-px',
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
