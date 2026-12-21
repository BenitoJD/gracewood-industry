import { randomBytes } from 'node:crypto'
import type { DraftBlock } from './types'

type LexNode = Record<string, unknown>

export type LexicalContent = {
  root: {
    type: 'root'
    format: string
    indent: number
    version: number
    direction: 'ltr'
    children: LexNode[]
  }
}

const textNode = (text: string) => ({ type: 'text', text, format: 0, version: 1, detail: 0, mode: 'normal', style: '' })

const paragraphNode = (text: string) => ({
  type: 'paragraph',
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  textFormat: 0,
  textStyle: '',
  children: [textNode(text)],
})

const headingNode = (text: string, level: 2 | 3 = 2) => ({
  type: 'heading',
  tag: `h${level}`,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children: [textNode(text)],
})

const listNode = (items: string[], style: 'bullet' | 'number') => ({
  type: 'list',
  listType: style === 'number' ? 'number' : 'bullet',
  tag: style === 'number' ? 'ol' : 'ul',
  start: 1,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children: items.map((item, index) => ({
    type: 'listitem',
    value: index + 1,
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [textNode(item)],
  })),
})

const blockNode = (fields: Record<string, unknown>, idFactory: () => string) => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: idFactory(), ...fields },
})

function defaultIdFactory(): string {
  return randomBytes(12).toString('hex')
}

/** Split a paragraph block's text on single newlines into separate paragraphs. */
function splitParagraphs(text: string): string[] {
  return text
    .split(/\n+/)
    .map((part) => part.trim())
    .filter(Boolean)
}

/**
 * Convert the agent's structured `DraftBlock[]` into Payload's Lexical JSON format,
 * including the custom blocks registered in `src/blocks/definitions.ts`.
 */
export function buildLexicalContent(
  blocks: DraftBlock[],
  inlineImage?: { mediaId: number; altText: string; caption?: string; insertAfter?: number },
  opts: { idFactory?: () => string } = {},
): LexicalContent {
  const idFactory = opts.idFactory ?? defaultIdFactory
  const children: LexNode[] = []
  const insertAfter = Math.max(0, Math.min(inlineImage?.insertAfter ?? 2, blocks.length))

  const pushInlineImage = () => {
    if (!inlineImage) return
    const fields: Record<string, unknown> = {
      blockType: 'imageWithCaption',
      image: inlineImage.mediaId,
      altText: inlineImage.altText,
    }
    if (inlineImage.caption) fields.caption = inlineImage.caption
    children.push(blockNode(fields, idFactory))
  }

  blocks.forEach((block, index) => {
    if (inlineImage && index === insertAfter) pushInlineImage()

    switch (block.type) {
      case 'paragraph': {
        for (const part of splitParagraphs(block.text)) children.push(paragraphNode(part))
        break
      }
      case 'heading': {
        children.push(headingNode(block.text, block.level === 3 ? 3 : 2))
        break
      }
      case 'list': {
        if (block.items.length) children.push(listNode(block.items, block.style === 'number' ? 'number' : 'bullet'))
        break
      }
      case 'callout': {
        const fields: Record<string, unknown> = {
          blockType: 'callout',
          tone: block.tone || 'note',
          body: block.body,
        }
        if (block.heading) fields.heading = block.heading
        children.push(blockNode(fields, idFactory))
        break
      }
      case 'keyTakeaways': {
        const fields: Record<string, unknown> = {
          blockType: 'keyTakeaways',
          heading: block.heading || 'Key takeaways',
          items: block.items.map((text) => ({ text })),
        }
        children.push(blockNode(fields, idFactory))
        break
      }
      case 'quote': {
        const fields: Record<string, unknown> = { blockType: 'quote', quote: block.quote }
        if (block.attribution) fields.attribution = block.attribution
        if (block.role) fields.role = block.role
        children.push(blockNode(fields, idFactory))
        break
      }
      case 'ctaBanner': {
        const fields: Record<string, unknown> = {
          blockType: 'ctaBanner',
          heading: block.heading,
          buttonLabel: block.buttonLabel,
          buttonHref: block.buttonHref,
        }
        if (block.body) fields.body = block.body
        children.push(blockNode(fields, idFactory))
        break
      }
    }
  })

  if (inlineImage && insertAfter >= blocks.length) pushInlineImage()

  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children,
    },
  }
}
