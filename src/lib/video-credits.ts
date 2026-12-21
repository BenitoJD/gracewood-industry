/**
 * Provenance and license notes for licensed stock / studio footage used in the
 * video gallery. Kept in code so the Videos collection stays limited to its
 * original editorial fields.
 */
export type VideoCredit = {
  credit: string
  sourceUrl: string
}

const LICENSED_STUDIO: VideoCredit = {
  credit: 'Licensed studio film: Pexels (Free License). Sound: Mixkit Free Music and SFX.',
  sourceUrl: 'https://www.pexels.com/video/precision-cnc-machine-cutting-wood-panel-41120459/',
}

export const VIDEO_CREDITS: Record<string, VideoCredit> = {
  'cnc-precision-routing': LICENSED_STUDIO,
  'cnc-router-sheet-setup': {
    credit: 'Licensed studio film: Pexels (Free License). Sound: Mixkit Free Music and SFX.',
    sourceUrl: 'https://www.pexels.com/video/person-checking-a-cnc-machine-7480064/',
  },
  'cnc-control-desk-setup': {
    credit: 'Licensed studio film: Pexels (Free License). Sound: Mixkit Free Music and SFX.',
    sourceUrl: 'https://www.pexels.com/video/man-using-computer-7479047/',
  },
  'woodworking-factory-floor': {
    credit: 'Licensed stock film: Pexels (Free License). Sound: Mixkit Free Music and SFX.',
    sourceUrl: 'https://www.pexels.com/video/industrial-woodworking-factory-interior-overview-35881634/',
  },
  'cnc-spindle-macro-reel': {
    credit: 'Licensed studio film: Pexels (Free License). Sound: Mixkit Free Music and SFX.',
    sourceUrl: 'https://www.pexels.com/video/a-machine-carving-on-wood-7480061/',
  },
  'cnc-operator-reel': {
    credit: 'Licensed studio film: Pexels (Free License). Sound: Mixkit Free Music and SFX.',
    sourceUrl: 'https://www.pexels.com/video/man-operating-cnc-machine-7480065/',
  },
}

export function videoCreditFor(slug?: string | null): VideoCredit | undefined {
  if (!slug) return undefined
  return VIDEO_CREDITS[slug]
}
