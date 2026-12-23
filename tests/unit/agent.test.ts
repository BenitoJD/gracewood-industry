// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildLexicalContent } from '@/agent/lexical'
import { createLlmFromEnv, AgentConfigError } from '@/agent/llm'
import { createImageService, createLibraryImageService } from '@/agent/images'
import { createResearchService, htmlToText, isSafeHttpUrl, parseRssItems } from '@/agent/research'
import {
  countWordsInBlocks,
  parseGeneratedArticle,
  parseJsonObject,
  parseTopicPlan,
  slugifyTitle,
} from '@/agent/schema'
import {
  dueSlotsForCatchUpInTimeZone,
  formatLocalDate,
  latestDueSlotInTimeZone,
  startOfDayInTimeZone,
  startOfSlotInTimeZone,
} from '@/agent/time'
import type { DraftBlock } from '@/agent/types'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('agent time helpers', () => {
  it('computes local day start in Asia/Kolkata (UTC+5:30)', () => {
    const start = startOfDayInTimeZone(new Date('2026-12-20T10:00:00.000Z'), 'Asia/Kolkata')
    expect(start.toISOString()).toBe('2026-12-19T18:30:00.000Z')
    expect(formatLocalDate(new Date('2026-12-20T10:00:00.000Z'), 'Asia/Kolkata')).toBe('2026-12-20')
    // 18:45 UTC on the 19th is already 00:15 on the 20th in IST
    expect(formatLocalDate(new Date('2026-12-19T18:45:00.000Z'), 'Asia/Kolkata')).toBe('2026-12-20')
  })

  it('resolves the latest due 06:00/18:00 IST slot and keeps delayed explicit slots on their occurrence', () => {
    // 09:40 IST on Dec 23 → today's morning slot is due.
    const morning = latestDueSlotInTimeZone(new Date('2026-12-23T04:10:00.000Z'), 'Asia/Kolkata')
    expect(morning).toMatchObject({
      slot: 'morning',
      date: '2026-12-23',
      key: '2026-12-23:morning',
    })
    expect(morning.dueAt.toISOString()).toBe('2026-12-23T00:30:00.000Z')
    expect(morning.since.toISOString()).toBe('2026-12-22T18:30:00.000Z')

    // 18:00 IST on Dec 23 → evening slot flips as soon as it is due.
    const evening = latestDueSlotInTimeZone(new Date('2026-12-23T12:30:00.000Z'), 'Asia/Kolkata')
    expect(evening).toMatchObject({
      slot: 'evening',
      date: '2026-12-23',
      key: '2026-12-23:evening',
    })
    expect(evening.dueAt.toISOString()).toBe('2026-12-23T12:30:00.000Z')
    expect(evening.since.toISOString()).toBe('2026-12-23T06:30:00.000Z')

    // 02:00 IST on Dec 23 → yesterday's evening slot is still the latest due one.
    const acrossMidnight = latestDueSlotInTimeZone(
      new Date('2026-12-22T20:30:00.000Z'),
      'Asia/Kolkata',
    )
    expect(acrossMidnight).toMatchObject({
      slot: 'evening',
      date: '2026-12-22',
      key: '2026-12-22:evening',
    })
    expect(acrossMidnight.since.toISOString()).toBe('2026-12-22T06:30:00.000Z')

    // A morning run delayed until 12:27 IST still belongs to today's morning occurrence.
    const delayedMorning = startOfSlotInTimeZone(
      new Date('2026-12-23T06:57:00.000Z'),
      'Asia/Kolkata',
      'morning',
    )
    expect(delayedMorning).toMatchObject({ slot: 'morning', key: '2026-12-23:morning' })
    expect(delayedMorning.since.toISOString()).toBe('2026-12-22T18:30:00.000Z')

    // An evening run delayed past midnight resolves to yesterday's evening occurrence.
    const delayedEvening = startOfSlotInTimeZone(
      new Date('2026-12-22T20:30:00.000Z'),
      'Asia/Kolkata',
      'evening',
    )
    expect(delayedEvening).toMatchObject({ slot: 'evening', key: '2026-12-22:evening' })
    expect(delayedEvening.since.toISOString()).toBe('2026-12-22T06:30:00.000Z')

    // Default (no explicit slot) aligns with the scheduler's latest due occurrence.
    const defaultMidAfternoon = startOfSlotInTimeZone(
      new Date('2026-12-23T09:30:00.000Z'), // 15:00 IST
      'Asia/Kolkata',
    )
    expect(defaultMidAfternoon).toMatchObject({ slot: 'morning', key: '2026-12-23:morning' })

    // At 19:30 IST both of today's due slots are catch-up candidates, oldest first.
    const afterEvening = dueSlotsForCatchUpInTimeZone(
      new Date('2026-12-23T14:00:00.000Z'),
      'Asia/Kolkata',
    )
    expect(afterEvening.map((slot) => slot.key)).toEqual([
      '2026-12-23:morning',
      '2026-12-23:evening',
    ])
    // Before 06:00 IST only yesterday's evening slot is due.
    const beforeDawn = dueSlotsForCatchUpInTimeZone(
      new Date('2026-12-22T20:30:00.000Z'),
      'Asia/Kolkata',
    )
    expect(beforeDawn.map((slot) => slot.key)).toEqual(['2026-12-22:evening'])
  })
})

describe('agent URL safety & HTML/RSS parsing', () => {
  it('allows public http(s) URLs and blocks localhost / private / non-http URLs', () => {
    expect(isSafeHttpUrl('https://example.com/article')).toBe(true)
    expect(isSafeHttpUrl('http://news.google.com/rss/articles/abc')).toBe(true)
    for (const bad of [
      'javascript:alert(1)',
      'file:///etc/passwd',
      'ftp://example.com/file',
      'http://localhost:3000/admin',
      'http://127.0.0.1/',
      'http://10.0.0.5/',
      'http://192.168.1.1/',
      'http://169.254.169.254/latest/meta-data',
      'http://172.16.0.1/',
      'http://[::1]/',
      'http://service.internal/',
      'not a url',
    ]) {
      expect(isSafeHttpUrl(bad), bad).toBe(false)
    }
  })

  it('converts HTML pages to clean text (drops scripts/nav, decodes entities)', () => {
    const html = `<!doctype html><html><head><title>Ignored</title><script>alert("x")</script><style>.a{}</style></head>
      <body><nav>Home Menu</nav><article><h1>Kitchen&nbsp;Trends</h1><p>Wardrobes &amp; storage &lt;3</p>
      <ul><li>One</li><li>Two</li></ul></article><footer>Footer</footer></body></html>`
    const text = htmlToText(html)
    expect(text).toContain('Kitchen Trends')
    expect(text).toContain('Wardrobes & storage <3')
    expect(text).toContain('One\nTwo')
    expect(text).not.toContain('alert')
    expect(text).not.toContain('Home Menu')
    expect(text).not.toContain('Footer')
  })

  it('parses RSS items including CDATA, entities and Google Trends ht fallback links', () => {
    const xml = `<rss><channel>
      <item><title><![CDATA[Warm Modular Kitchens &amp; More]]></title>
        <link>https://example.com/a</link>
        <source url="https://example.com">Example News</source>
        <pubDate>Sun, 20 Dec 2026 05:00:00 GMT</pubDate>
        <description><![CDATA[<p>A <b>bold</b> trend.</p>]]></description></item>
      <item><title>Trend with nested link</title><ht:news_item_url>https://example.com/trend</ht:news_item_url>
        <ht:news_item_source>Trends IN</ht:news_item_source></item>
      <item><title>Missing link</title></item>
    </channel></rss>`
    const items = parseRssItems(xml, 'news')
    expect(items).toHaveLength(2)
    expect(items[0]).toMatchObject({
      title: 'Warm Modular Kitchens & More',
      url: 'https://example.com/a',
      source: 'Example News',
      snippet: 'A bold trend.',
      kind: 'news',
    })
    expect(items[1]).toMatchObject({ url: 'https://example.com/trend', source: 'Trends IN' })
  })

  it('collects signals + fetches readable article text with the free RSS research service', async () => {
    const newsRss = `<rss><channel><item><title>Modular kitchen trends for Indian homes</title><link>https://example.com/article</link><source>Example News</source><description>Warm woods are in.</description></item></channel></rss>`
    const trendsRss = `<rss><channel><item><title>Kitchen storage ideas</title><link>https://example.com/trends</link></item></channel></rss>`
    const articleHtml = `<html><body><article><h1>Modular kitchen trends</h1><p>${'Designers are choosing warm wood tones. '.repeat(20)}</p></article></body></html>`
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('news.google.com/rss/search')) {
        return new Response(newsRss, { headers: { 'content-type': 'application/rss+xml' } })
      }
      if (url.includes('trends.google.com/trending/rss')) {
        return new Response(trendsRss, { headers: { 'content-type': 'application/rss+xml' } })
      }
      if (url === 'https://example.com/article') {
        return new Response(articleHtml, { headers: { 'content-type': 'text/html' } })
      }
      return new Response('not found', { status: 404 })
    })
    const service = createResearchService(
      { AGENT_RESEARCH_QUERIES: 'modular kitchen trends' },
      { fetch: fetchMock as unknown as typeof fetch },
    )
    const result = await service.collect({ existingTitles: [] })
    const urls = result.signals.map((signal) => signal.url)
    expect(urls).toContain('https://example.com/article')
    expect(urls).toContain('https://example.com/trends')
    expect(new Set(urls).size).toBe(urls.length)
    expect(result.articles).toHaveLength(1)
    expect(result.articles[0]).toMatchObject({
      url: 'https://example.com/article',
      source: 'Example News',
    })
    expect(result.articles[0].text).toContain('Modular kitchen trends')
    expect(result.articles[0].text).toContain('warm wood tones')
  })
})

describe('agent schema & validation', () => {
  it('extracts JSON from fenced or prose-wrapped replies', () => {
    expect(parseJsonObject('```json\n{"topic":"Kitchen trends"}\n```')).toEqual({
      topic: 'Kitchen trends',
    })
    expect(parseJsonObject('Here you go: {"a":1} thanks')).toEqual({ a: 1 })
    expect(() => parseJsonObject('not json')).toThrow(/not valid JSON/)
  })

  it('validates topic plans and generated articles, rejecting malformed blocks', () => {
    const plan = parseTopicPlan(
      JSON.stringify({
        topic: 'Warm minimalism in modular kitchens',
        angle: 'Why warm woods beat all-white kitchens',
        keywords: ['warm kitchen'],
        imageQueries: ['warm wood kitchen'],
        sourceUrls: ['https://example.com/a'],
      }),
    )
    expect(plan.whyNow).toBe('')
    expect(plan.sourceUrls).toEqual(['https://example.com/a'])

    // Google News redirect URLs regularly exceed 600 characters; they must still validate.
    const longUrl = `https://news.google.com/rss/articles/${'A'.repeat(900)}?oc=5`
    const longPlan = parseTopicPlan(
      JSON.stringify({
        topic: 'Nagercoil CNC job work planning',
        angle: 'How Nagercoil studios plan cut lists '.repeat(20),
        keywords: ['CNC job work Nagercoil'],
        sourceUrls: [longUrl],
      }),
    )
    expect(longPlan.sourceUrls).toEqual([longUrl])

    const article = parseGeneratedArticle(
      JSON.stringify({
        title: 'A Practical Kitchen Guide',
        excerpt: 'A short summary that is long enough for search cards.',
        quickAnswer: 'A direct answer that is also long enough to pass validation.',
        keyTakeaways: ['One', 'Two', 'Three'],
        blocks: [
          { type: 'paragraph', text: 'Intro paragraph.' },
          { type: 'heading', level: 2, text: 'Section' },
          { type: 'callout', body: 'Tip body.' },
          {
            type: 'ctaBanner',
            heading: 'Talk to us',
            buttonLabel: 'Contact',
            buttonHref: '/contact',
          },
        ],
      }),
    )
    expect(article.blocks[1]).toMatchObject({ type: 'heading', level: 2 })
    expect(article.sourceUrls).toEqual([])

    expect(() =>
      parseGeneratedArticle(
        JSON.stringify({
          title: 'Too Short Blocks',
          excerpt: 'Long enough summary text for the test here.',
          quickAnswer: 'Long enough answer text for the validation test.',
          keyTakeaways: ['One', 'Two', 'Three'],
          blocks: [{ type: 'unknownBlock', text: 'nope' }],
        }),
      ),
    ).toThrow()

    expect(() =>
      parseGeneratedArticle(
        JSON.stringify({
          title: 'Bad CTA Link',
          excerpt: 'Long enough summary text for the test here.',
          quickAnswer: 'Long enough answer text for the validation test.',
          keyTakeaways: ['One', 'Two', 'Three'],
          blocks: [
            { type: 'paragraph', text: 'Intro paragraph.' },
            { type: 'heading', text: 'Section' },
            { type: 'paragraph', text: 'More copy.' },
            {
              type: 'ctaBanner',
              heading: 'Talk',
              buttonLabel: 'Contact',
              buttonHref: 'javascript:alert(1)',
            },
          ],
        }),
      ),
    ).toThrow()
  })

  it('slugifies titles and counts words across every block type', () => {
    expect(slugifyTitle('Warm Minimalism: Kitchens & More (2026)!')).toBe(
      'warm-minimalism-kitchens-more-2026',
    )
    expect(slugifyTitle('!!!')).toBe('post')
    const blocks: DraftBlock[] = [
      { type: 'paragraph', text: 'one two three' },
      { type: 'heading', text: 'four five' },
      { type: 'list', style: 'bullet', items: ['six seven', 'eight'] },
      { type: 'callout', tone: 'tip', body: 'nine ten eleven' },
      { type: 'quote', quote: 'twelve thirteen', attribution: 'Gracewood Design Team' },
      { type: 'ctaBanner', heading: 'fourteen', buttonLabel: 'fifteen', buttonHref: '/contact' },
    ]
    // 15 words of content + 3-word quote attribution
    expect(countWordsInBlocks(blocks)).toBe(18)
  })
})

describe('lexical content builder', () => {
  it('converts agent blocks into Payload Lexical nodes including custom blocks and inline image', () => {
    const blocks: DraftBlock[] = [
      { type: 'paragraph', text: 'Intro paragraph.' },
      { type: 'heading', text: 'A section', level: 2 },
      { type: 'list', style: 'number', items: ['First', 'Second'] },
      { type: 'callout', tone: 'warning', heading: 'Careful', body: 'Check the measurements.' },
      { type: 'keyTakeaways', items: ['Keep drawers deep', 'Avoid glossy white'] },
      {
        type: 'quote',
        quote: 'Built to last.',
        attribution: 'Gracewood Design Team',
        role: 'Designers',
      },
      {
        type: 'ctaBanner',
        heading: 'Planning a kitchen?',
        body: 'Talk to our team.',
        buttonLabel: 'Contact us',
        buttonHref: '/contact',
      },
    ]
    let counter = 0
    const doc = buildLexicalContent(
      blocks,
      { mediaId: 12, altText: 'Warm kitchen', caption: 'A calm kitchen.', insertAfter: 2 },
      { idFactory: () => `id-${++counter}` },
    )
    const children = doc.root.children as Record<string, unknown>[]
    expect(doc.root.type).toBe('root')
    expect(children[0]).toMatchObject({
      type: 'paragraph',
      children: [{ type: 'text', text: 'Intro paragraph.' }],
    })
    expect(children[1]).toMatchObject({ type: 'heading', tag: 'h2' })
    // Image inserted after the first two blocks (paragraph + heading)
    expect(children[2]).toMatchObject({
      type: 'block',
      version: 2,
      fields: {
        id: 'id-1',
        blockType: 'imageWithCaption',
        image: 12,
        altText: 'Warm kitchen',
        caption: 'A calm kitchen.',
      },
    })
    expect(children[3]).toMatchObject({ type: 'list', listType: 'number', tag: 'ol' })
    const callout = children[4] as { type: string; fields: Record<string, unknown> }
    expect(callout.type).toBe('block')
    expect(callout.fields).toMatchObject({
      blockType: 'callout',
      tone: 'warning',
      heading: 'Careful',
      body: 'Check the measurements.',
    })
    const takeaways = children[5] as { fields: Record<string, unknown> }
    expect(takeaways.fields).toMatchObject({
      blockType: 'keyTakeaways',
      heading: 'Key takeaways',
      items: [{ text: 'Keep drawers deep' }, { text: 'Avoid glossy white' }],
    })
    const quote = children[6] as { fields: Record<string, unknown> }
    expect(quote.fields).toMatchObject({
      blockType: 'quote',
      quote: 'Built to last.',
      attribution: 'Gracewood Design Team',
      role: 'Designers',
    })
    const cta = children[7] as { fields: Record<string, unknown> }
    expect(cta.fields).toMatchObject({
      blockType: 'ctaBanner',
      heading: 'Planning a kitchen?',
      body: 'Talk to our team.',
      buttonLabel: 'Contact us',
      buttonHref: '/contact',
    })
    // All block ids generated uniquely and no unknown node types
    const blockIds = children
      .filter((n) => n.type === 'block')
      .map((n) => (n.fields as { id: string }).id)
    expect(new Set(blockIds).size).toBe(5)
  })

  it('handles missing inline image and splits multi-line paragraphs', () => {
    const doc = buildLexicalContent([{ type: 'paragraph', text: 'Line one.\nLine two.' }])
    expect(doc.root.children).toHaveLength(2)
    expect(doc.root.children.every((node) => node.type === 'paragraph')).toBe(true)
  })
})

describe('OpenAI-compatible LLM client', () => {
  it('requires an API key for every endpoint, including local endpoints', () => {
    expect(() => createLlmFromEnv({})).toThrow(AgentConfigError)
    expect(() => createLlmFromEnv({ AGENT_LLM_BASE_URL: 'http://localhost:11434/v1' })).toThrow(
      AgentConfigError,
    )
  })

  it('calls chat completions, parses content and retries once when response_format is unsupported', async () => {
    const calls: Record<string, unknown>[] = []
    const fetchMock = vi.fn(async (_url: RequestInfo | URL, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>
      calls.push(body)
      if (calls.length === 1) {
        return new Response(JSON.stringify({ error: 'response_format is not supported' }), {
          status: 400,
        })
      }
      return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok":true}' } }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const client = createLlmFromEnv({
      AGENT_LLM_API_KEY: 'test-key',
      AGENT_LLM_BASE_URL: 'https://llm.example.com/v1',
      AGENT_LLM_MODEL: 'test-model',
    })
    const raw = await client.generate({ step: 'plan', system: 'system', user: 'user' })
    expect(raw).toBe('{"ok":true}')
    expect(calls).toHaveLength(2)
    expect(calls[0]).toMatchObject({
      model: 'test-model',
      response_format: { type: 'json_object' },
    })
    expect(calls[0]).not.toHaveProperty('max_tokens')
    expect(calls[0]).not.toHaveProperty('max_completion_tokens')
    expect(calls[1]).not.toHaveProperty('response_format')
    const headers = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1]
      .headers as Record<string, string>
    expect(headers.authorization).toBe('Bearer test-key')
  })
})

describe('Openverse image sourcing', () => {
  it('downloads a relevant image with the default commercial-use licenses and stores metadata', async () => {
    const imageBytes = Buffer.alloc(1500, 7)
    const downloaded: string[] = []
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        const params = new URL(url).searchParams
        expect(params.get('license')).toBe('cc0,pdm')
        expect(params.get('page_size')).toBe('20')
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'Mountain hiking trail',
                description: 'Person walking on a rocky hill',
                tags: [{ name: 'outdoors' }],
                url: 'https://images.example.com/mountain.jpg',
                foreign_landing_url: 'https://example.com/photos/mountain',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1800,
                height: 1200,
              },
              {
                title: 'Kitchen photo',
                url: 'https://images.example.com/kitchen.jpg',
                foreign_landing_url: 'https://example.com/photos/kitchen',
                creator: 'Jane Doe',
                provider: 'rawpixel',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1600,
                height: 1000,
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (
        url === 'https://images.example.com/kitchen.jpg' ||
        url === 'https://images.example.com/mountain.jpg'
      ) {
        downloaded.push(url)
        return new Response(imageBytes, {
          headers: { 'content-type': 'image/jpeg', 'content-length': String(imageBytes.length) },
        })
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    const service = createImageService(
      { AGENT_IMAGE_PROVIDER: 'openverse' },
      { fetch: fetchMock as unknown as typeof fetch },
    )
    const image = await service.findImage({
      query: 'warm wood kitchen',
      alt: 'Warm kitchen',
      caption: 'Kitchen',
    })
    expect(image).not.toBeNull()
    expect(image?.mimeType).toBe('image/jpeg')
    expect(image?.buffer.length).toBe(1500)
    expect(image?.filename).toMatch(/^agent-warm-wood-kitchen-[a-f0-9]+\.jpg$/)
    expect(image).toMatchObject({
      alt: 'Warm kitchen',
      caption: 'Kitchen',
      credit: 'Jane Doe / rawpixel',
      sourceUrl: 'https://example.com/photos/kitchen',
      license: 'CC0 1.0',
    })
    expect(downloaded).toEqual(['https://images.example.com/kitchen.jpg'])
  })

  it('cleans localised queries, ranks relevant landscape candidates and accepts attribution-free licenses', async () => {
    const imageBytes = Buffer.alloc(1500, 8)
    const downloaded: string[] = []
    const queries: string[] = []
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        queries.push(new URL(url).searchParams.get('q') || '')
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'Portrait of a chef in a sunny garden',
                description: 'Smiling woman outdoors',
                tags: [{ name: 'people' }],
                category: 'people',
                url: 'https://images.example.com/chef.jpg',
                foreign_landing_url: 'https://example.com/photos/chef',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1800,
                height: 1200,
              },
              {
                title: 'CNC nesting machine portal',
                url: 'https://images.example.com/cnc-small.jpg',
                foreign_landing_url: 'https://example.com/photos/cnc-small',
                creator: 'Small Photo',
                provider: 'flickr',
                license: 'pdm',
                filetype: 'jpg',
                width: 500,
                height: 800,
              },
              {
                title: 'CNC nesting machine in workshop',
                description: 'CNC router nesting plywood sheets',
                tags: [{ name: 'cnc' }, { name: 'machine' }],
                url: 'https://images.example.com/cnc-wide.jpg',
                foreign_landing_url: 'https://example.com/photos/cnc-wide',
                creator: 'Wide Maker',
                provider: 'flickr',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1800,
                height: 1200,
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url.startsWith('https://images.example.com/')) {
        downloaded.push(url)
        return new Response(imageBytes, { headers: { 'content-type': 'image/jpeg' } })
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    const service = createImageService(
      { AGENT_IMAGE_PROVIDER: 'openverse' },
      { fetch: fetchMock as unknown as typeof fetch },
    )
    const image = await service.findImage({
      query: 'CNC nesting machine in Nagercoil, Kerala realistic photo closeup',
      alt: 'CNC nesting',
      caption: 'Workshop',
    })
    expect(image).not.toBeNull()
    expect(queries[0]).toBe('cnc nesting machine')
    expect(downloaded).toEqual(['https://images.example.com/cnc-wide.jpg'])
    expect(image).toMatchObject({
      credit: 'Wide Maker / flickr',
      sourceUrl: 'https://example.com/photos/cnc-wide',
      license: 'CC0 1.0',
    })
  })

  it('honours exclusions for both image and landing URLs', async () => {
    const imageBytes = Buffer.alloc(1500, 6)
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'Wood workshop bench',
                url: 'https://images.example.com/bench-1.jpg',
                foreign_landing_url: 'https://example.com/photos/bench-1',
                creator: 'First',
                provider: 'flickr',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1200,
                height: 800,
              },
              {
                title: 'Wood workshop bench two',
                url: 'https://images.example.com/bench-2.jpg',
                foreign_landing_url: 'https://example.com/photos/bench-2',
                creator: 'Second',
                provider: 'flickr',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1200,
                height: 800,
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url.startsWith('https://images.example.com/')) {
        return new Response(imageBytes, { headers: { 'content-type': 'image/jpeg' } })
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    const service = createImageService(
      { AGENT_IMAGE_PROVIDER: 'openverse' },
      { fetch: fetchMock as unknown as typeof fetch },
    )
    const image = await service.findImage({
      query: 'wood workshop',
      alt: 'Wood workshop',
      caption: 'Bench',
      excludeUrls: ['https://example.com/photos/bench-1'],
    })
    expect(image?.sourceUrl).toBe('https://example.com/photos/bench-2')
    expect(image?.license).toBe('CC0 1.0')

    const none = await service.findImage({
      query: 'wood workshop',
      alt: 'Wood workshop',
      caption: 'Bench',
      excludeUrls: ['https://example.com/photos/bench-1', 'https://images.example.com/bench-2.jpg'],
    })
    expect(none).toBeNull()
  })

  it('returns null when disabled or when the image response is not an accepted image', async () => {
    const disabled = createImageService({ AGENT_IMAGE_PROVIDER: 'none' })
    expect(await disabled.findImage({ query: 'x', alt: 'x', caption: 'x' })).toBeNull()

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                url: 'https://images.example.com/fake.jpg',
                license: 'pdm',
                filetype: 'jpg',
                width: 1200,
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      return new Response('<html>not an image</html>', { headers: { 'content-type': 'text/html' } })
    })
    const service = createImageService(
      { AGENT_IMAGE_PROVIDER: 'openverse' },
      { fetch: fetchMock as unknown as typeof fetch },
    )
    expect(await service.findImage({ query: 'x', alt: 'x', caption: 'x' })).toBeNull()
  })
})

describe('Gracewood photo library image sourcing', () => {
  it('serves relevant real Gracewood library photos with credit, license and source metadata', async () => {
    const service = createImageService({ AGENT_IMAGE_PROVIDER: 'gracewood' })
    const image = await service.findImage({
      query: 'CNC nesting machine cutting plywood panels',
      alt: 'CNC nesting at Gracewood',
      caption: 'Panel batch',
    })
    expect(image).not.toBeNull()
    expect(image?.filename).toMatch(/^agent-gracewood-[a-z0-9-]+-[a-f0-9]{8}\.jpg$/)
    expect(image?.mimeType).toBe('image/jpeg')
    expect(image?.buffer.length).toBeGreaterThan(1000)
    expect(image?.credit).toContain('/ Pexels')
    expect(image?.license).toBe('Pexels Free License')
    expect(image?.sourceUrl).toContain('pexels.com/photo/')
    expect(image?.alt).toBe('CNC nesting at Gracewood')
    expect(image?.caption).toBe('Panel batch')
  })

  it('matches specific process queries to the right local photo and honours exclusions', async () => {
    const service = createImageService({ AGENT_IMAGE_PROVIDER: 'gracewood' })
    const cutList = await service.findImage({
      query: 'carpenter reviewing a cut list and drawings',
      alt: 'a',
      caption: 'c',
    })
    expect(cutList?.filename).toContain('blog-cut-list')

    const edges = await service.findImage({
      query: 'moisture resistant plywood sheet edges',
      alt: 'a',
      caption: 'c',
    })
    expect(edges?.filename).toContain('bwp-moisture-resistant-shutter-2')

    const boring = await service.findImage({
      query: 'CNC boring machine drilling hinge holes in a panel',
      alt: 'a',
      caption: 'c',
    })
    expect(boring?.filename).toContain('hinge-bored-wardrobe-side-1')

    const excluded = await service.findImage({
      query: 'carpenter reviewing a cut list and drawings',
      alt: 'a',
      caption: 'c',
      excludeUrls: [cutList!.sourceUrl],
    })
    expect(excluded?.sourceUrl ?? null).not.toBe(cutList!.sourceUrl)
  })

  it('falls back to Openverse when no local photo matches and skips images when disabled or library-only finds nothing', async () => {
    const imageBytes = Buffer.alloc(1500, 5)
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'Local match workshop',
                url: 'https://images.example.com/fallback.jpg',
                foreign_landing_url: 'https://example.com/photos/fallback',
                creator: 'Fallback Photographer',
                provider: 'openverse',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1600,
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url === 'https://images.example.com/fallback.jpg') {
        return new Response(imageBytes, { headers: { 'content-type': 'image/jpeg' } })
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    const service = createImageService(
      {
        AGENT_IMAGE_PROVIDER: 'gracewood',
        AGENT_PHOTO_LIBRARY_DIR: '/tmp/gracewood-missing-photo-library',
      },
      { fetch: fetchMock as unknown as typeof fetch },
    )
    const image = await service.findImage({ query: 'no local match here', alt: 'a', caption: 'c' })
    expect(image?.credit).toContain('Fallback Photographer')
    expect(image?.sourceUrl).toBe('https://example.com/photos/fallback')

    const libraryOnly = createImageService({ AGENT_IMAGE_PROVIDER: 'library' })
    expect(
      await libraryOnly.findImage({ query: 'zzzzzz unknown', alt: 'x', caption: 'x' }),
    ).toBeNull()
    const disabled = createImageService({ AGENT_IMAGE_PROVIDER: 'none' })
    expect(await disabled.findImage({ query: 'x', alt: 'x', caption: 'x' })).toBeNull()
  })
})

describe('Internet-first image sourcing', () => {
  it('can fall back to a curated workshop photo for unmatched queries and excludes the hero image', async () => {
    const fallback = createLibraryImageService({}, { genericFallback: true })
    const first = await fallback.findImage({
      query: 'zzzzzz unknown topic',
      alt: 'a',
      caption: 'c',
    })
    expect(first).not.toBeNull()
    expect(first?.filename).toMatch(/^agent-gracewood-/)
    expect(first?.license).toBe('Pexels Free License')
    const second = await fallback.findImage({
      query: 'zzzzzz unknown topic',
      alt: 'a',
      caption: 'c',
      excludeUrls: [first!.sourceUrl],
    })
    expect(second).not.toBeNull()
    expect(second?.sourceUrl).not.toBe(first?.sourceUrl)
  })

  it('uses internet image search by default before the local Gracewood library', async () => {
    const imageBytes = Buffer.alloc(1500, 4)
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'CNC nesting machine cutting plywood panels',
                url: 'https://images.example.com/internet-cnc.jpg',
                foreign_landing_url: 'https://example.com/photos/internet-cnc',
                creator: 'Web Maker',
                provider: 'flickr',
                license: 'cc0',
                license_version: '1.0',
                filetype: 'jpg',
                width: 1600,
                height: 1000,
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url === 'https://images.example.com/internet-cnc.jpg') {
        return new Response(imageBytes, { headers: { 'content-type': 'image/jpeg' } })
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    const service = createImageService({}, { fetch: fetchMock as unknown as typeof fetch })
    const image = await service.findImage({
      query: 'CNC nesting machine cutting plywood panels',
      alt: 'CNC nesting',
      caption: 'Workshop',
    })
    expect(image).not.toBeNull()
    expect(image?.credit).toBe('Web Maker / flickr')
    expect(image?.sourceUrl).toBe('https://example.com/photos/internet-cnc')
    expect(image?.license).toBe('CC0 1.0')
    expect(image?.filename).toMatch(/^agent-cnc-nesting-machine-[a-z0-9-]+-[a-f0-9]+\.jpg$/)
  })

  it('falls back to the Gracewood library when no relevant internet image is found', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        return new Response(JSON.stringify({ results: [] }), {
          headers: { 'content-type': 'application/json' },
        })
      }
      if (url.includes('commons.wikimedia.org')) {
        return new Response(JSON.stringify({ query: { pages: {} } }), {
          headers: { 'content-type': 'application/json' },
        })
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    const service = createImageService({}, { fetch: fetchMock as unknown as typeof fetch })
    const image = await service.findImage({
      query: 'CNC nesting machine cutting plywood panels',
      alt: 'CNC nesting',
      caption: 'Workshop',
    })
    expect(fetchMock).toHaveBeenCalled()
    expect(image).not.toBeNull()
    expect(image?.filename).toMatch(/^agent-gracewood-[a-z0-9-]+-[a-f0-9]{8}\.jpg$/)
    expect(image?.license).toBe('Pexels Free License')
    expect(image?.sourceUrl).toContain('pexels.com/photo/')
  })

  it('uses free Wikimedia Commons when Openverse is unavailable and stores credit/license/source', async () => {
    const imageBytes = Buffer.alloc(1500, 3)
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.openverse.org')) {
        return new Response('throttled', { status: 429 })
      }
      if (url.includes('commons.wikimedia.org')) {
        const params = new URL(url).searchParams
        expect(params.get('gsrsearch')).toContain('woodworking workshop')
        return new Response(
          JSON.stringify({
            query: {
              pages: {
                1: {
                  title: 'File:Woodworking workshop benches.jpg',
                  imageinfo: [
                    {
                      url: 'https://upload.wikimedia.org/original.jpg',
                      thumburl: 'https://upload.wikimedia.org/thumb.jpg',
                      descriptionurl:
                        'https://commons.wikimedia.org/wiki/File:Woodworking_workshop_benches.jpg',
                      mime: 'image/jpeg',
                      width: 1600,
                      height: 1000,
                      extmetadata: {
                        LicenseShortName: { value: 'CC0' },
                        Artist: { value: '<a href="#">Wikimedia Maker</a>' },
                        ImageDescription: { value: 'Woodworking workshop bench with tools' },
                      },
                    },
                  ],
                },
              },
            },
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url === 'https://upload.wikimedia.org/thumb.jpg') {
        return new Response(imageBytes, { headers: { 'content-type': 'image/jpeg' } })
      }
      throw new Error(`Unexpected fetch: ${url}`)
    })
    const service = createImageService({}, { fetch: fetchMock as unknown as typeof fetch })
    const image = await service.findImage({
      query: 'woodworking workshop benches',
      alt: 'Wood workshop',
      caption: 'Bench',
    })
    expect(image).not.toBeNull()
    expect(image?.buffer.length).toBe(1500)
    expect(image).toMatchObject({
      credit: 'Wikimedia Maker / Wikimedia Commons',
      license: 'CC0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Woodworking_workshop_benches.jpg',
    })
  })
})
