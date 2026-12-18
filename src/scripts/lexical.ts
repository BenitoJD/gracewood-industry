/** Tiny helper to build Payload Lexical rich-text documents for seeded pages. */
type Block =
  | { h: 2 | 3 | 4; text: string }
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { quote: string }

function textNode(text: string, format = 0) {
  return { type: 'text', text, format, version: 1, detail: 0, mode: 'normal', style: '' }
}

export function lexicalDoc(blocks: Block[]) {
  const children = blocks.map((b) => {
    if ('h' in b) {
      return {
        type: 'heading',
        tag: `h${b.h}`,
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [textNode(b.text)],
      }
    }
    if ('p' in b) {
      return {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        textFormat: 0,
        textStyle: '',
        direction: 'ltr',
        children: [textNode(b.p)],
      }
    }
    if ('quote' in b) {
      return {
        type: 'quote',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [textNode(b.quote)],
      }
    }
    const list = 'ul' in b ? b.ul : b.ol
    return {
      type: 'list',
      listType: 'ul' in b ? 'bullet' : 'number',
      tag: 'ul' in b ? 'ul' : 'ol',
      start: 1,
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: list.map((item, i) => ({
        type: 'listitem',
        value: i + 1,
        checked: undefined,
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [textNode(item)],
      })),
    }
  })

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
