import { RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { contentBlockConverters } from '@/blocks/render'
import { cn } from '@/lib/format'

export function RichText({ data, className }: { data: unknown; className?: string }) {
  if (!data) return null
  return (
    <div className={cn('prose-gracewood', className)}>
      <LexicalRichText data={data as SerializedEditorState} converters={contentBlockConverters} />
    </div>
  )
}
