import { describe, expect, it } from 'vitest'
import { youtubeEmbed, youtubeId, youtubeThumb } from '@/lib/video'

describe('youtubeId', () => {
  it('extracts IDs from all common YouTube URL formats', () => {
    expect(youtubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://youtu.be/dQw4w9WgXcQ?t=42')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://www.youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://www.youtube.com/live/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('https://www.youtube.com/watch?feature=share&v=dQw4w9WgXcQ&list=PL123')).toBe('dQw4w9WgXcQ')
    expect(youtubeId('http://m.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ')
  })

  it('returns null for invalid, empty or non-YouTube URLs', () => {
    expect(youtubeId('')).toBeNull()
    expect(youtubeId(null)).toBeNull()
    expect(youtubeId(undefined)).toBeNull()
    expect(youtubeId('https://vimeo.com/123456')).toBeNull()
    expect(youtubeId('https://www.youtube.com/watch?v=tooshort')).toBeNull()
    expect(youtubeId('just some text')).toBeNull()
  })
})

describe('youtube helpers', () => {
  it('builds privacy-friendly embed URLs and thumbnail URLs', () => {
    expect(youtubeEmbed('abc123XYZ_-')).toBe('https://www.youtube-nocookie.com/embed/abc123XYZ_-?autoplay=1&rel=0&modestbranding=1')
    expect(youtubeThumb('abc123XYZ_-')).toBe('https://i.ytimg.com/vi/abc123XYZ_-/hqdefault.jpg')
  })
})
