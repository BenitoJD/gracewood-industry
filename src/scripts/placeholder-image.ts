import sharp from 'sharp'

/**
 * Creates a temporary solid-colour PNG used only while the seed script is inserting media rows.
 * The public site's actual photography is written immediately afterwards by refresh-cnc-media.ts
 * from real Pexels / Gracewood photographs in public/cnc. No SVG or AI artwork is generated here.
 */
export async function makePlaceholderPng(opts: {
  label: string
  seed: string
  width: number
  height: number
}): Promise<Buffer> {
  return sharp({
    create: {
      width: Math.max(1, opts.width),
      height: Math.max(1, opts.height),
      channels: 3,
      background: { r: 31, g: 61, b: 48 },
    },
  })
    .png()
    .toBuffer()
}
