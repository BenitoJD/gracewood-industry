import { renderArtForSeed } from './scene-art'

/**
 * Generates branded editorial scene art (PNG) for seeded media.
 * Kept as a thin wrapper so the seed script can call it with (label, seed, width, height):
 * the scene and palette are inferred from the seed slug (see scene-art.ts).
 */
export async function makePlaceholderPng(opts: {
  label: string
  seed: string
  width: number
  height: number
  kicker?: string
}): Promise<Buffer> {
  return renderArtForSeed({ seed: opts.seed, width: opts.width, height: opts.height })
}
