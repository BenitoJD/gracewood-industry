'use client'

/**
 * Custom next/image loader backed by our own /img optimizer route.
 *
 * The built-in Next optimizer encodes WebP with libvips' slowest compression effort and a 7s
 * timeout; on the 1-vCPU production VPS large PNGs exceeded that timeout and fell back to serving
 * the raw 0.5-2.8 MB source files. Our route encodes with effort 1 (3-5x faster), caps widths at
 * the source size, serialises jobs so SSR stays responsive, and persists results on disk.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  return `/img?src=${encodeURIComponent(src)}&w=${width}&q=${quality ?? 75}`
}
