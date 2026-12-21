import Link from 'next/link'
import type { ReactNode } from 'react'
import type { JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { Media } from '@/payload-types'
import { cn, normalizeMediaUrl } from '@/lib/format'
import { one } from '@/lib/relations'

type BlockFields = Record<string, unknown>

const CALLOUT_TONES: Record<string, { className: string; label: string }> = {
  note: { className: 'gw-callout-note', label: 'Note' },
  tip: { className: 'gw-callout-tip', label: 'Tip' },
  warning: { className: 'gw-callout-warning', label: 'Important' },
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

/** Split a textarea into paragraphs on blank lines. */
function paragraphs(value: unknown): string[] {
  return text(value)
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
}

function fieldsOf(node: unknown): BlockFields {
  const fields = (node as { fields?: unknown })?.fields
  return fields && typeof fields === 'object' ? (fields as BlockFields) : {}
}

function CheckIcon() {
  return (
    <svg className="gw-takeaways-check" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Callout({ fields }: { fields: BlockFields }) {
  const tone = CALLOUT_TONES[text(fields.tone)] ?? CALLOUT_TONES.note
  const heading = text(fields.heading)
  const parts = paragraphs(fields.body)
  if (!parts.length && !heading) return null

  return (
    <aside className={cn('gw-block gw-callout', tone.className)}>
      <p className="gw-callout-label">{tone.label}</p>
      {heading ? <p className="gw-callout-heading">{heading}</p> : null}
      {parts.map((part, index) => (
        <p key={index} className="gw-callout-text">
          {part}
        </p>
      ))}
    </aside>
  )
}

export function KeyTakeaways({ fields }: { fields: BlockFields }) {
  const heading = text(fields.heading) || 'Key takeaways'
  const items = Array.isArray(fields.items) ? fields.items : []
  const takeaways = items
    .map((item) => (item && typeof item === 'object' ? text((item as BlockFields).text) : ''))
    .filter(Boolean)
  if (!takeaways.length) return null

  return (
    <section className="gw-block gw-takeaways" aria-label={heading}>
      <p className="gw-takeaways-heading">{heading}</p>
      <ul className="gw-takeaways-list">
        {takeaways.map((takeaway, index) => (
          <li key={index} className="gw-takeaways-item">
            <CheckIcon />
            <span>{takeaway}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ImageWithCaption({ fields }: { fields: BlockFields }) {
  const media = one<Media>(fields.image as Media | number | null | undefined)
  const url = normalizeMediaUrl(media?.url)
  if (!media || !url) return null

  const caption = text(fields.caption)
  const alt = text(fields.altText) || media.alt || caption

  return (
    <figure className="gw-block gw-figure">
      {/* Fixed-size CMS photos keep native aspect ratio; the default Lexical upload converter also emits plain img tags. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="gw-figure-image"
        src={url}
        alt={alt}
        width={media.width ?? undefined}
        height={media.height ?? undefined}
        loading="lazy"
      />
      {caption ? <figcaption className="gw-figure-caption">{caption}</figcaption> : null}
    </figure>
  )
}

export function PullQuote({ fields }: { fields: BlockFields }) {
  const quote = text(fields.quote)
  if (!quote) return null
  const attribution = text(fields.attribution)
  const role = text(fields.role)
  const byline = [attribution, role].filter(Boolean).join(', ')

  return (
    <figure className="gw-block gw-quote">
      <blockquote className="gw-quote-body">
        <p>{quote}</p>
      </blockquote>
      {byline ? <figcaption className="gw-quote-cite">By {byline}</figcaption> : null}
    </figure>
  )
}

export function CtaBanner({ fields }: { fields: BlockFields }) {
  const heading = text(fields.heading)
  const bodyParts = paragraphs(fields.body)
  const buttonLabel = text(fields.buttonLabel)
  const buttonHref = text(fields.buttonHref)
  if (!heading && !bodyParts.length && !(buttonLabel && buttonHref)) return null

  const isInternal = buttonHref.startsWith('/') || buttonHref.startsWith('#')

  return (
    <aside className="gw-block gw-cta">
      <div className="gw-cta-copy">
        {heading ? <p className="gw-cta-heading">{heading}</p> : null}
        {bodyParts.map((part, index) => (
          <p key={index} className="gw-cta-text">
            {part}
          </p>
        ))}
      </div>
      {buttonLabel && buttonHref ? (
        isInternal ? (
          <Link className="gw-cta-button" href={buttonHref}>
            {buttonLabel}
          </Link>
        ) : (
          <a className="gw-cta-button" href={buttonHref} rel="noopener noreferrer">
            {buttonLabel}
          </a>
        )
      ) : null}
    </aside>
  )
}

/**
 * JSX converters for the Lexical blocks registered in `src/blocks/definitions.ts`.
 * Passed to Payload's <RichText> component via `src/components/seo/RichText.tsx`.
 */
export const contentBlockConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  blocks: {
    callout: blockConverter(Callout),
    keyTakeaways: blockConverter(KeyTakeaways),
    imageWithCaption: blockConverter(ImageWithCaption),
    quote: blockConverter(PullQuote),
    ctaBanner: blockConverter(CtaBanner),
  },
  // Unknown block types from future/removed blocks are skipped instead of crashing the article.
  unknown: ({ node }) =>
    node.type === 'block' || node.type === 'inlineBlock' ? null : <span data-unknown-node={node.type} />,
})

function blockConverter(Component: (props: { fields: BlockFields }) => ReactNode) {
  return function BlockConverter({ node }: { node: unknown }) {
    return <Component fields={fieldsOf(node)} />
  }
}
