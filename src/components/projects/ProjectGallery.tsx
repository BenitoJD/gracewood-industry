'use client'

import { ZoomIn } from 'lucide-react'
import Image from 'next/image'
import { useState } from 'react'
import { Lightbox } from '@/components/gallery/Lightbox'

export type ProjectGalleryItem = {
  src: string
  alt: string
  caption?: string | null
  room?: string | null
}

export function ProjectGallery({ items }: { items: ProjectGalleryItem[] }) {
  const [index, setIndex] = useState<number | null>(null)
  if (!items.length) return null

  const lightboxItems = items.map((item) => ({
    src: item.src,
    alt: item.alt,
    caption: item.caption || item.room || item.alt,
    meta: [item.room, item.caption && item.room ? item.caption : null].filter(Boolean).join(' · ') || null,
  }))

  return (
    <>
      <ul className="-mx-2 flex flex-wrap">
        {items.map((item, i) => (
          <li key={`${item.src}-${i}`} className="w-full p-2 min-[576px]:w-1/2">
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block aspect-[4/3] w-full overflow-hidden bg-sand text-left"
              aria-label={`Open photo${item.room ? `: ${item.room}` : ''}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(min-width: 576px) 50vw, 100vw"
                className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.06]"
              />
              <span
                className="absolute inset-0 bg-black/50 opacity-0 transition-opacity duration-[600ms] group-hover:opacity-100"
                aria-hidden="true"
              />
              <ZoomIn
                className="absolute left-1/2 top-1/2 size-[45px] -translate-x-1/2 -translate-y-1/2 stroke-[1.25] text-white opacity-0 transition-opacity duration-[600ms] group-hover:opacity-100"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        items={lightboxItems}
        index={index}
        onClose={() => setIndex(null)}
        onIndexChange={setIndex}
        label="Job-work gallery"
      />
    </>
  )
}
