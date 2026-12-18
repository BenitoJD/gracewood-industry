/** Convert Payload Lexical rich-text JSON into clean plain text (for llms-full.txt, feeds, snippets). */
type LexNode = {
  type?: string
  text?: string
  listType?: string
  tag?: string
  children?: LexNode[]
  fields?: { url?: string }
}

export function lexicalToText(data: unknown): string {
  const root = (data as { root?: LexNode } | null)?.root
  if (!root) return ''
  const out: string[] = []

  const walk = (node: LexNode) => {
    if (!node) return
    if (node.type === 'text') {
      if (node.text) out.push(node.text)
      return
    }
    if (node.type === 'linebreak') {
      out.push('\n')
      return
    }
    const children = node.children || []
    switch (node.type) {
      case 'root':
        children.forEach(walk)
        break
      case 'heading':
        children.forEach(walk)
        out.push('\n\n')
        break
      case 'paragraph':
        children.forEach(walk)
        out.push('\n\n')
        break
      case 'quote':
        out.push('> ')
        children.forEach(walk)
        out.push('\n\n')
        break
      case 'list': {
        let n = 1
        children.forEach((item) => {
          out.push(node.listType === 'number' ? `${n++}. ` : '- ')
          ;(item.children || []).forEach(walk)
          out.push('\n')
        })
        out.push('\n')
        break
      }
      case 'listitem':
        children.forEach(walk)
        break
      case 'link':
      case 'autolink': {
        children.forEach(walk)
        const url = node.fields?.url
        if (url && !url.startsWith('#')) out.push(` (${url})`)
        break
      }
      default:
        children.forEach(walk)
    }
  }

  walk(root)
  return out
    .join('')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export function estimateReadTime(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
