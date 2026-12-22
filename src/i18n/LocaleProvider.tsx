'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Locale } from './config'

export type LocaleContextValue = {
  locale: Locale
}

const DEFAULT_VALUE: LocaleContextValue = { locale: 'en' }

const LocaleContext = createContext<LocaleContextValue>(DEFAULT_VALUE)

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo(() => ({ locale }), [locale])
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}

export function useLocale(): LocaleContextValue {
  return useContext(LocaleContext)
}

export default LocaleProvider
