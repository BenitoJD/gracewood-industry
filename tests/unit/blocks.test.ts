import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { RichText } from '@/components/seo/RichText'

vi.mock('next/link', async () => {
  const React = await import('react')
  return {
    default: ({ href, children, ...rest }: { href: string; children?: ReactNode } & Record<string, unknown>) =>
      React.createElement('a', { href, ...rest }, children),
  }
})

const textNode = (text: string) => ({ type: 'text', text, format: 0, version: 1, detail: 0, mode: 'normal', style: '' })

const paragraph = (value: string) => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  textStyle: '',
  children: [textNode(value)],
})

/** Mirrors the node shape Payload's Lexical BlocksFeature serializes into `content`. */
const block = (blockType: string, fields: Record<string, unknown> = {}) => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: `${blockType}-1`, blockType, ...fields },
})

const doc = (...children: unknown[]) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children,
  },
})

function renderRich(data: unknown) {
  const root = document.createElement('div')
  root.innerHTML = renderToStaticMarkup(createElement(RichText, { data }))
  return { container: root }
}

function renderNull() {
  const html = renderToStaticMarkup(createElement(RichText, { data: null }))
  return { container: { innerHTML: html } }
}

describe('content blocks: callout', () => {
  it('renders tone, optional heading and paragraphs split on blank lines', () => {
    const { container } = renderRich(
      doc(block('callout', { tone: 'warning', heading: 'Check your measurements', body: 'First paragraph.\n\nSecond paragraph.' })),
    )
    const callout = container.querySelector('.gw-block.gw-callout.gw-callout-warning')
    expect(callout).toBeTruthy()
    expect(callout?.querySelector('.gw-callout-label')?.textContent).toBe('Important')
    expect(callout?.querySelector('.gw-callout-heading')?.textContent).toBe('Check your measurements')
    const paras = Array.from(container.querySelectorAll('.gw-callout-text')).map((el) => el.textContent)
    expect(paras).toEqual(['First paragraph.', 'Second paragraph.'])
  })

  it('falls back to the note style for unknown tones and renders nothing when empty', () => {
    const { container: note } = renderRich(doc(block('callout', { tone: 'mystery', body: 'Hello.' })))
    expect(note.querySelector('.gw-callout-note')).toBeTruthy()
    expect(note.querySelector('.gw-callout-label')?.textContent).toBe('Note')

    const { container: empty } = renderRich(doc(block('callout', { body: '   ' })))
    expect(empty.querySelector('.gw-callout')).toBeNull()
  })
})

describe('content blocks: key takeaways', () => {
  it('renders the heading and every takeaway item with a check icon', () => {
    const { container } = renderRich(
      doc(
        block('keyTakeaways', {
          heading: 'What matters',
          items: [{ text: 'Measure twice' }, { text: 'Cut once' }, { text: '   ' }],
        }),
      ),
    )
    const section = container.querySelector('.gw-block.gw-takeaways')
    expect(section?.getAttribute('aria-label')).toBe('What matters')
    expect(section?.querySelector('.gw-takeaways-heading')?.textContent).toBe('What matters')
    const items = Array.from(container.querySelectorAll('.gw-takeaways-item')).map((el) => el.textContent?.trim())
    expect(items).toEqual(['Measure twice', 'Cut once'])
    expect(container.querySelectorAll('.gw-takeaways-check')).toHaveLength(2)
  })

  it('defaults the heading and renders nothing when there are no items', () => {
    const { container: defaultHeading } = renderRich(doc(block('keyTakeaways', { items: [{ text: 'One point' }] })))
    expect(defaultHeading.querySelector('.gw-takeaways-heading')?.textContent).toBe('Key takeaways')

    const { container: empty } = renderRich(doc(block('keyTakeaways', { heading: 'Empty', items: [] })))
    expect(empty.querySelector('.gw-takeaways')).toBeNull()
  })
})

describe('content blocks: image with caption', () => {
  const media = {
    id: 9,
    alt: 'Media library alt',
    url: 'https://cdn.example.com/photos/kitchen.jpg',
    width: 1200,
    height: 800,
  }

  it('renders the photo with alt override and caption', () => {
    const { container } = renderRich(
      doc(block('imageWithCaption', { image: media, altText: 'Custom alt', caption: 'Finished kitchen' })),
    )
    const img = container.querySelector('figure.gw-figure img.gw-figure-image')
    expect(img?.getAttribute('src')).toBe('https://cdn.example.com/photos/kitchen.jpg')
    expect(img?.getAttribute('alt')).toBe('Custom alt')
    expect(img?.getAttribute('width')).toBe('1200')
    expect(img?.getAttribute('height')).toBe('800')
    expect(container.querySelector('figcaption')?.textContent).toBe('Finished kitchen')
  })

  it('falls back to the media alt text and skips missing/unpopulated uploads', () => {
    const { container: fallback } = renderRich(doc(block('imageWithCaption', { image: media, caption: 'Caption' })))
    expect(fallback.querySelector('img')?.getAttribute('alt')).toBe('Media library alt')

    // depth 0 relationship: just a numeric ID → nothing to render instead of a broken image
    const { container: numeric } = renderRich(doc(block('imageWithCaption', { image: 9 })))
    expect(numeric.querySelector('figure')).toBeNull()
  })
})

describe('content blocks: pull quote', () => {
  it('renders the quote and combined attribution', () => {
    const { container } = renderRich(
      doc(block('quote', { quote: 'Built to last.', attribution: 'Meera', role: 'Head of Design' })),
    )
    expect(container.querySelector('.gw-quote blockquote p')?.textContent).toBe('Built to last.')
    expect(container.querySelector('.gw-quote-cite')?.textContent).toBe('By Meera, Head of Design')
  })

  it('renders nothing for an empty quote and omits the byline when no attribution exists', () => {
    const { container: onlyQuote } = renderRich(doc(block('quote', { quote: 'Just a quote.' })))
    expect(onlyQuote.querySelector('.gw-quote-cite')).toBeNull()

    const { container: empty } = renderRich(doc(block('quote', { quote: '  ' })))
    expect(empty.querySelector('.gw-quote')).toBeNull()
  })
})

describe('content blocks: CTA banner', () => {
  it('renders heading, paragraphs and an internal button link', () => {
    const { container } = renderRich(
      doc(
        block('ctaBanner', {
          heading: 'Planning a renovation?',
          body: 'Talk to our team.\n\nFree consultation.',
          buttonLabel: 'Book a consultation',
          buttonHref: '/contact',
        }),
      ),
    )
    expect(container.querySelector('.gw-cta-heading')?.textContent).toBe('Planning a renovation?')
    expect(Array.from(container.querySelectorAll('.gw-cta-text')).map((el) => el.textContent)).toEqual([
      'Talk to our team.',
      'Free consultation.',
    ])
    const link = container.querySelector('a.gw-cta-button')
    expect(link?.getAttribute('href')).toBe('/contact')
    expect(link?.textContent).toBe('Book a consultation')
  })

  it('renders external links safely and hides missing buttons', () => {
    const { container } = renderRich(
      doc(
        block('ctaBanner', {
          heading: 'Chat on WhatsApp',
          buttonLabel: 'WhatsApp us',
          buttonHref: 'https://wa.me/916374043346',
        }),
      ),
    )
    const link = container.querySelector('a.gw-cta-button')
    expect(link?.getAttribute('href')).toBe('https://wa.me/916374043346')
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer')

    const { container: noButton } = renderRich(doc(block('ctaBanner', { heading: 'Only heading' })))
    expect(noButton.querySelector('a.gw-cta-button')).toBeNull()

    const { container: empty } = renderRich(doc(block('ctaBanner', {})))
    expect(empty.querySelector('.gw-cta')).toBeNull()
  })
})

describe('content blocks: resilience & mixed content', () => {
  it('renders normal rich text alongside blocks and skips unknown block types', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    const { container } = renderRich(
      doc(
        paragraph('Intro paragraph.'),
        block('callout', { body: 'Remember this.' }),
        paragraph('Closing paragraph.'),
        block('legacyPromoBlock', { title: 'Removed block' }),
      ),
    )
    expect(container.textContent).toContain('Intro paragraph.')
    expect(container.textContent).toContain('Remember this.')
    expect(container.textContent).toContain('Closing paragraph.')
    expect(container.textContent).not.toContain('Removed block')
    expect(container.querySelector('[data-unknown-node]')).toBeNull()
    expect(consoleError).not.toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it('returns null for empty data instead of throwing', () => {
    const { container } = renderNull()
    expect(container.innerHTML).toBe('')
  })
})
