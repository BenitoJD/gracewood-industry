import { LocalizedLink as Link } from '@/components/i18n/LocalizedLink'
import type { ReactNode } from 'react'
import { cn } from '@/lib/format'

type LexicalNode = {
  type?: string
  tag?: string
  text?: string
  format?: number | string
  listType?: string
  url?: string
  fields?: { url?: string; newTab?: boolean; linkType?: string }
  children?: LexicalNode[]
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/
const URL_RE = /^https?:\/\/\S+$/
const PHONE_RE = /\+91[\s-]?\d{5}[\s-]?\d{5}/
const TOKEN_RE = /(\+91[\s-]?\d{5}[\s-]?\d{5}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}|https?:\/\/\S+|this website)/g

/** Copy polish for legacy seeded legal text (colon chains) without touching CMS storage. */
function polish(text: string): string {
  return text
    .replace(
      'Prices shown on this website: including package offers and the instant estimator: are indicative only',
      'Prices shown on this website (including package offers and the instant estimator) are indicative only',
    )
    .replace(
      'All content on this website: text, images, designs and layouts: belongs',
      'All content on this website (text, images, designs and layouts) belongs',
    )
}

function collectText(node: LexicalNode | undefined): string {
  if (!node) return ''
  if (typeof node.text === 'string') return node.text
  return (node.children ?? []).map((child) => collectText(child)).join('')
}

function phoneHref(display: string): string {
  const digits = display.replace(/\D/g, '')
  return display.trim().startsWith('+') ? `tel:+${digits}` : `tel:${digits}`
}

function renderToken(token: string, key: string): ReactNode {
  if (token === 'this website') {
    return (
      <Link key={key} href="/" className="whitespace-nowrap">
        this website
      </Link>
    )
  }
  if (EMAIL_RE.test(token)) {
    return (
      <a key={key} href={`mailto:${token}`} className="break-all">
        {token}
      </a>
    )
  }
  if (URL_RE.test(token)) {
    return (
      <a key={key} href={token} target="_blank" rel="noopener noreferrer" className="break-all">
        {token}
      </a>
    )
  }
  return (
    <a key={key} href={phoneHref(token)} className="whitespace-nowrap">
      {token}
    </a>
  )
}

/** Splits plain legal text into text + real mailto:/tel:/URL anchors. */
function renderLinkedText(text: string, keyPrefix: string): ReactNode[] {
  const parts = polish(text).split(TOKEN_RE)
  return parts.map((part, i) => {
    if (!part) return null
    const isToken =
      part === 'this website' || PHONE_RE.test(part) || EMAIL_RE.test(part) || URL_RE.test(part)
    return isToken ? renderToken(part, `${keyPrefix}-${i}`) : <span key={`${keyPrefix}-${i}`}>{part}</span>
  })
}

function renderChildren(children: LexicalNode[] | undefined, keyPrefix: string): ReactNode[] {
  return (children ?? []).map((child, i) => renderNode(child, `${keyPrefix}-${i}`))
}

function renderParagraph(node: LexicalNode, key: string): ReactNode {
  const raw = collectText(node)
  const phone = raw.match(PHONE_RE)

  // Privacy "Contact" block: split the phone out as D'LIFE-style standalone 24/500 tel link.
  if (phone && raw.trimStart().startsWith('Gracewood Industry,') && /phone\s*:/i.test(raw)) {
    const idx = raw.search(PHONE_RE)
    const before = raw
      .slice(0, idx)
      .replace(/[\s·|,–-]*(?:phone\s*:?\s*)?$/i, '')
      .replace(/[\s·|,–-]+$/, '')
      .trimEnd()
    return (
      <div key={key}>
        <p>{renderLinkedText(before, `${key}-contact`)}</p>
        <a className="legal-standalone inline-block" href={phoneHref(phone[0])}>
          {phone[0]}
        </a>
      </div>
    )
  }

  // Already-linked single-link paragraphs (if the CMS content is updated with Lexical links).
  const meaningful = (node.children ?? []).filter(
    (child) => !(child.type === 'text' && !(child.text ?? '').trim()),
  )
  if (meaningful.length === 1 && meaningful[0]?.type === 'link') {
    const only = meaningful[0]
    const url = only.fields?.url || only.url || '#'
    const label = collectText(only)
    return (
      <p key={key}>
        <a
          className={label === collectText(only) && /^(\+91|tel:|mailto:)/.test(label) ? 'legal-standalone' : undefined}
          href={url}
          {...(only.fields?.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {label}
        </a>
      </p>
    )
  }

  return <p key={key}>{renderChildren(node.children, key)}</p>
}

function renderNode(node: LexicalNode | undefined, key: string): ReactNode {
  if (!node) return null
  switch (node.type) {
    case 'text': {
      const format = typeof node.format === 'number' ? node.format : 0
      let content: ReactNode = renderLinkedText(node.text ?? '', key)
      if (format & 2) content = <em>{content}</em>
      if (format & 1) content = <strong>{content}</strong>
      return <span key={key}>{content}</span>
    }
    case 'linebreak':
      return <br key={key} />
    case 'link': {
      const url = node.fields?.url || node.url || '#'
      const label = collectText(node)
      const standalone = /^(\+91|tel:|mailto:)/.test(label)
      return (
        <a
          key={key}
          href={url}
          className={standalone ? 'legal-standalone' : undefined}
          {...(node.fields?.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {renderChildren(node.children, `${key}-link`)}
        </a>
      )
    }
    case 'paragraph':
      return renderParagraph(node, key)
    case 'heading': {
      const tag = node.tag === 'h3' ? 'h3' : node.tag === 'h4' ? 'h4' : 'h2'
      const Tag = tag
      return <Tag key={key}>{renderChildren(node.children, key)}</Tag>
    }
    case 'list': {
      const Tag = node.listType === 'number' ? 'ol' : 'ul'
      return <Tag key={key}>{renderChildren(node.children, key)}</Tag>
    }
    case 'listitem':
      return <li key={key}>{renderChildren(node.children, key)}</li>
    case 'root':
      return <div key={key}>{renderChildren(node.children, key)}</div>
    default:
      if (node.children?.length) return <div key={key}>{renderChildren(node.children, key)}</div>
      return null
  }
}

/**
 * Legal-page prose renderer: renders the Payload/Lexical document and linkifies plain
 * emails, phone numbers and website mentions into real anchors (mailto:/tel:/URL).
 */
export function LegalProse({ data, className }: { data: unknown; className?: string }) {
  if (!data) return null
  const root = (data as { root?: LexicalNode }).root
  const nodes = root?.children ?? []
  return (
    <div className={cn('prose-gracewood', className)}>
      {nodes.map((node, i) => renderNode(node, `legal-${i}`))}
    </div>
  )
}
