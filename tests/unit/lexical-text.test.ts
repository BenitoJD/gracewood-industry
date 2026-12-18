import { describe, expect, it } from 'vitest'
import { lexicalDoc } from '@/scripts/lexical'
import { estimateReadTime, lexicalToText } from '@/lib/lexical-text'

describe('lexicalToText', () => {
  it('flattens headings, paragraphs, lists and quotes into clean plain text', () => {
    const doc = lexicalDoc([
      { h: 2, text: 'Quick answer' },
      { p: 'Interiors cost ₹5.65–8 Lac for a 2BHK.' },
      { ul: ['First point', 'Second point'] },
      { ol: ['Step one', 'Step two'] },
      { quote: 'Built to last.' },
    ])
    const text = lexicalToText(doc)
    expect(text).toContain('Quick answer')
    expect(text).toContain('Interiors cost ₹5.65–8 Lac for a 2BHK.')
    expect(text).toContain('- First point\n- Second point')
    expect(text).toContain('1. Step one\n2. Step two')
    expect(text).toContain('> Built to last.')
    // never leaves triple blank lines behind
    expect(text).not.toMatch(/\n{3,}/)
  })

  it('renders links with their URL and handles empty / invalid input safely', () => {
    const doc = {
      root: {
        type: 'root',
        children: [
          {
            type: 'paragraph',
            children: [
              { type: 'text', text: 'See ' },
              { type: 'link', fields: { url: 'https://example.com/guide' }, children: [{ type: 'text', text: 'the guide' }] },
              { type: 'linebreak' },
              { type: 'text', text: 'next line' },
            ],
          },
        ],
      },
    }
    const text = lexicalToText(doc)
    expect(text).toContain('the guide (https://example.com/guide)')
    expect(text).toContain('\nnext line')
    expect(lexicalToText(null)).toBe('')
    expect(lexicalToText({})).toBe('')
  })
})

describe('estimateReadTime', () => {
  it('returns at least one minute and scales with word count', () => {
    expect(estimateReadTime('')).toBe(1)
    expect(estimateReadTime(Array.from({ length: 400 }, () => 'word').join(' '))).toBe(2)
    expect(estimateReadTime(Array.from({ length: 1000 }, () => 'word').join(' '))).toBe(5)
  })
})
