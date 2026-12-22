// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { createTinyFishImageService } from '@/agent/tinyfish-images'
import { tinyfishSearch } from '@/agent/tinyfish'
import { createResearchService } from '@/agent/research'
import { createImageService } from '@/agent/images'

describe('TinyFish search integration', () => {
  it('searches with the X-API-Key header and parses ranked results', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      expect(url).toContain('api.search.tinyfish.ai')
      expect(new URL(url).searchParams.get('query')).toBe('CNC panel cutting Nagercoil')
      expect(new URL(url).searchParams.get('location')).toBe('IN')
      expect((init?.headers as Record<string, string>)['X-API-Key']).toBe('tf-test-key')
      return new Response(
        JSON.stringify({
          results: [
            {
              title: 'CNC panel cutting guide',
              url: 'https://example.com/cnc-guide',
              snippet: 'How panel cutting works',
              site_name: 'example.com',
            },
          ],
        }),
        { headers: { 'content-type': 'application/json' } },
      )
    })
    const signals = await tinyfishSearch('CNC panel cutting Nagercoil', { TINYFISH_API_KEY: 'tf-test-key' }, { fetch: fetchMock as unknown as typeof fetch })
    expect(signals).toHaveLength(1)
    expect(signals[0]).toMatchObject({
      title: 'CNC panel cutting guide',
      url: 'https://example.com/cnc-guide',
      source: 'example.com',
      snippet: 'How panel cutting works',
      kind: 'search',
    })
  })

  it('returns no results without an API key', async () => {
    const fetchMock = vi.fn(async () => new Response('unexpected'))
    expect(await tinyfishSearch('CNC', {}, { fetch: fetchMock as unknown as typeof fetch })).toEqual([])
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('uses TinyFish TinySearch as a free research provider when configured', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.search.tinyfish.ai')) {
        return new Response(
          JSON.stringify({
            results: [
              {
                title: 'CNC panel cutting rates in India',
                url: 'https://example.com/cnc-rates',
                snippet: 'CNC panel cutting and edge banding market notes',
                site_name: 'example.com',
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url.startsWith('https://example.com/cnc-rates')) {
        return new Response(`<html><body><p>${'CNC panel cutting and edge banding details. '.repeat(20)}</p></body></html>`, {
          headers: { 'content-type': 'text/html' },
        })
      }
      return new Response('<rss></rss>', { headers: { 'content-type': 'application/xml' } })
    })
    const research = createResearchService(
      { TINYFISH_API_KEY: 'tf-test-key', AGENT_RESEARCH_QUERIES: 'CNC panel cutting' },
      { fetch: fetchMock as unknown as typeof fetch },
    )
    const result = await research.collect({ existingTitles: [] })
    expect(result.signals.some((signal) => signal.kind === 'search' && signal.url === 'https://example.com/cnc-rates')).toBe(true)
  })
})

describe('TinyFish image search', () => {
  it('lets the pipeline try TinyFish before the Gracewood library when skipLibraryFallback is enabled', async () => {
    const fetchMock = vi.fn(async () => new Response('unavailable', { status: 503 }))
    const service = createImageService(
      { AGENT_IMAGE_PROVIDER: 'internet' },
      { fetch: fetchMock as unknown as typeof fetch, skipLibraryFallback: true },
    )
    const image = await service.findImage({
      query: 'CNC nesting machine cutting plywood panels',
      alt: 'a',
      caption: 'c',
    })
    expect(image).toBeNull()
  })

  it('finds a free stock photo page, extracts image links and downloads the photo', async () => {
    const photoBytes = Buffer.alloc(12000, 7)
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.search.tinyfish.ai')) {
        expect(new URL(url).searchParams.get('include_domains')).toBe('pexels.com,pixabay.com,unsplash.com,stocksnap.io,burst.shopify.com')
        return new Response(
          JSON.stringify({
            results: [
              { title: 'CNC machine workshop photo', url: 'https://www.pexels.com/photo/cnc-machine-123/', snippet: 'CNC machine' },
              { title: 'Random site', url: 'https://example.com/not-allowed', snippet: 'x' },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url === 'https://api.fetch.tinyfish.ai') {
        expect(init?.method).toBe('POST')
        const body = JSON.parse(String(init?.body)) as { urls: string[]; image_links: boolean }
        expect(body.urls).toEqual(['https://www.pexels.com/photo/cnc-machine-123/'])
        expect(body.image_links).toBe(true)
        return new Response(
          JSON.stringify({
            results: [
              {
                url: 'https://www.pexels.com/photo/cnc-machine-123/',
                image_links: [
                  'https://www.pexels.com/static/logo.svg',
                  'https://images.pexels.com/photos/123/pexels-photo-123.jpeg?auto=compress&w=640',
                ],
              },
            ],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      if (url.includes('images.pexels.com/photos/123/')) {
        expect(url).toContain('w=1600')
        return new Response(photoBytes, { headers: { 'content-type': 'image/jpeg' } })
      }
      return new Response('not found', { status: 404 })
    })
    const service = createTinyFishImageService({ TINYFISH_API_KEY: 'tf-test-key' }, { fetch: fetchMock as unknown as typeof fetch })
    const image = await service.findImage({
      query: 'CNC nesting machine cutting plywood panels',
      alt: 'CNC machine cutting panels',
      caption: 'Panel cutting',
    })
    expect(image).not.toBeNull()
    expect(image?.mimeType).toBe('image/jpeg')
    expect(image?.buffer.length).toBe(12000)
    expect(image?.license).toBe('Pexels Free License')
    expect(image?.credit).toBe('Pexels')
    expect(image?.sourceUrl).toBe('https://www.pexels.com/photo/cnc-machine-123/')
    expect(image?.alt).toBe('CNC machine cutting panels')
    expect(image?.filename).toMatch(/^agent-[a-z0-9-]+\.jpg$/)
  })

  it('returns null without a key or when pages are excluded', async () => {
    const noKey = createTinyFishImageService({})
    expect(await noKey.findImage({ query: 'CNC', alt: 'a', caption: 'c' })).toBeNull()

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
      if (url.includes('api.search.tinyfish.ai')) {
        return new Response(
          JSON.stringify({
            results: [{ title: 'CNC photo', url: 'https://www.pexels.com/photo/cnc-123/' }],
          }),
          { headers: { 'content-type': 'application/json' } },
        )
      }
      return new Response('{}', { headers: { 'content-type': 'application/json' } })
    })
    const service = createTinyFishImageService({ TINYFISH_API_KEY: 'tf-test-key' }, { fetch: fetchMock as unknown as typeof fetch })
    const excluded = await service.findImage({
      query: 'CNC',
      alt: 'a',
      caption: 'c',
      excludeUrls: ['https://www.pexels.com/photo/cnc-123/'],
    })
    expect(excluded).toBeNull()
  })
})
