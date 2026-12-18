// @vitest-environment node
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { PALETTE_KEYS, artFor, renderArtForSeed, renderScenePng, type SceneName } from '@/scripts/scene-art'

const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47])

describe('artFor (scene + palette inference)', () => {
  it('is deterministic', () => {
    expect(artFor('room-kitchen')).toEqual(artFor('room-kitchen'))
    expect(artFor('gallery-interiors-recent-work-3')).toEqual(artFor('gallery-interiors-recent-work-3'))
  })

  it('maps key seeds to the intended scenes', () => {
    expect(artFor('hero-home')).toEqual({ scene: 'kitchen', palette: 'terra' })
    expect(artFor('room-kitchen')).toEqual({ scene: 'kitchen', palette: 'terra' })
    expect(artFor('room-bedroom')).toEqual({ scene: 'wardrobe', palette: 'clay' })
    expect(artFor('room-living')).toEqual({ scene: 'living', palette: 'sage' })
    expect(artFor('room-dining')).toEqual({ scene: 'dining', palette: 'terra' })
    expect(artFor('room-kids')).toEqual({ scene: 'study', palette: 'sage' })
    expect(artFor('room-decorative')).toEqual({ scene: 'vanity', palette: 'clay' })
    expect(artFor('service-cnc-cutting')).toEqual({ scene: 'factory', palette: 'dusk' })
    expect(artFor('service-kitchen-wardrobes')).toEqual({ scene: 'kitchen', palette: 'terra' })
    expect(artFor('location-nagercoil').scene).toBe('exterior')
    expect(artFor('page-about')).toEqual({ scene: 'abstract', palette: 'terra' })
  })

  it('uses the sketch palette for before images', () => {
    expect(artFor('project-chettikulam-courtyard-home-before')).toEqual({ scene: 'living', palette: 'before' })
    expect(artFor('project-kanyakumari-coastal-retreat-before')).toEqual({ scene: 'exterior', palette: 'before' })
  })

  it('only ever returns known scene names and palette keys', () => {
    const seeds = ['package-craft', 'package-signature-luxe-detail', 'product-aranya-storage-bed', 'product-fluted-vanity', 'gallery-inside-the-factory-2', 'blog-inside-gracewood-cnc-factory', 'showroom-nagercoil', 'anything-random']
    const scenes: SceneName[] = ['kitchen', 'wardrobe', 'bedroom', 'living', 'dining', 'vanity', 'study', 'factory', 'exterior', 'abstract']
    for (const seed of seeds) {
      const art = artFor(seed)
      expect(scenes).toContain(art.scene)
      expect(PALETTE_KEYS).toContain(art.palette)
    }
  })
})

describe('scene rendering', () => {
  it('renders valid PNGs at the requested dimensions', async () => {
    const buf = await renderScenePng({ scene: 'kitchen', palette: 'terra', width: 320, height: 200 })
    expect(buf.subarray(0, 4).equals(PNG_MAGIC)).toBe(true)
    const meta = await sharp(buf).metadata()
    expect(meta.format).toBe('png')
    expect(meta.width).toBe(320)
    expect(meta.height).toBe(200)
    expect(buf.length).toBeGreaterThan(2000)
  })

  it('renders every scene without throwing', async () => {
    const scenes: SceneName[] = ['kitchen', 'wardrobe', 'bedroom', 'living', 'dining', 'vanity', 'study', 'factory', 'exterior', 'abstract']
    const sizes = await Promise.all(
      scenes.map(async (scene) => {
        const buf = await renderScenePng({ scene, palette: 'sage', width: 160, height: 120 })
        return buf.length
      }),
    )
    for (const size of sizes) expect(size).toBeGreaterThan(1000)
  })

  it('is deterministic for the same seed and size', async () => {
    const a = await renderArtForSeed({ seed: 'package-signature', width: 200, height: 130 })
    const b = await renderArtForSeed({ seed: 'package-signature', width: 200, height: 130 })
    expect(a.equals(b)).toBe(true)
  })
})
