import { describe, expect, it } from 'vitest'
import { isLocale, localizePath, splitLocalePath, stripLocalePrefix } from '@/i18n/config'

describe('i18n config', () => {
  it('recognises supported locales only', () => {
    expect(isLocale('en')).toBe(true)
    expect(isLocale('ta')).toBe(true)
    expect(isLocale('hi')).toBe(true)
    expect(isLocale('ml')).toBe(false)
    expect(isLocale(undefined)).toBe(false)
  })

  it('strips locale prefixes and leaves canonical paths untouched', () => {
    expect(stripLocalePrefix('/ta')).toBe('/')
    expect(stripLocalePrefix('/ta/')).toBe('/')
    expect(stripLocalePrefix('/ta/products/cnc')).toBe('/products/cnc')
    expect(stripLocalePrefix('/hi?q=kitchen')).toBe('/?q=kitchen')
    expect(stripLocalePrefix('/ta#estimate')).toBe('/#estimate')
    expect(stripLocalePrefix('/products/cnc')).toBe('/products/cnc')
    expect(stripLocalePrefix('/tata')).toBe('/tata')
  })

  it('localizes paths without double-prefixing and preserves query/hash', () => {
    expect(localizePath('/', 'en')).toBe('/')
    expect(localizePath('/products/cnc', 'en')).toBe('/products/cnc')
    expect(localizePath('/', 'ta')).toBe('/ta')
    expect(localizePath('/products/cnc?ref=home#top', 'ta')).toBe('/ta/products/cnc?ref=home#top')
    expect(localizePath('/ta/products/cnc', 'hi')).toBe('/hi/products/cnc')
    expect(localizePath('/hi/about', 'en')).toBe('/about')
    expect(localizePath('https://example.com/about', 'ta')).toBe('https://example.com/about')
    expect(localizePath('#estimate', 'ta')).toBe('#estimate')
  })

  it('splits locale and canonical pathname', () => {
    expect(splitLocalePath('/ta/blog/post')).toEqual({ locale: 'ta', pathname: '/blog/post' })
    expect(splitLocalePath('/hi')).toEqual({ locale: 'hi', pathname: '/' })
    expect(splitLocalePath('/blog/post')).toEqual({ locale: 'en', pathname: '/blog/post' })
  })
})
