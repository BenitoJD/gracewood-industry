import type { ReactNode } from 'react'

export type FooterSocialName = 'facebook' | 'pinterest' | 'youtube' | 'linkedin' | 'instagram' | 'whatsapp'

const WHATSAPP_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.695.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z'

/**
 * D'LIFE footer social badges: 38×38 viewBox circular SVG, white glyph on the brand circle.
 * Sizes are controlled by the parent anchor (26/30/34/38px at breakpoints).
 */
export function FooterSocialIcon({ name, idPrefix = '' }: { name: FooterSocialName; idPrefix?: string }): ReactNode {
  if (name === 'facebook') {
    return (
      <svg viewBox="0 0 38 38" className="size-full" aria-hidden="true" focusable="false">
        <g transform="translate(0.452 0.063)">
          <circle cx="19" cy="19" r="19" transform="translate(-0.452 -0.063)" fill="#1976d2" />
          <path
            d="M46.4,31.448H43.745v9.722H39.724V31.448H37.812V28.031h1.912V25.82a3.77,3.77,0,0,1,4.056-4.057l2.978.012v3.316H44.6a.818.818,0,0,0-.853.931v2.011h3Z"
            transform="translate(-23.721 -13.08)"
            fill="#fff"
          />
        </g>
      </svg>
    )
  }

  if (name === 'pinterest') {
    return (
      <svg viewBox="0 0 38 38" className="size-full" aria-hidden="true" focusable="false">
        <g transform="translate(0.143 0.063)">
          <circle cx="19" cy="19" r="19" transform="translate(-0.143 -0.063)" fill="#cb2027" />
          <g transform="translate(11.804 9.313)">
            <path
              d="M37.435,38.069a5.06,5.06,0,0,1-2.493-1.187c-.488,2.558-1.083,5.01-2.848,6.291-.545-3.866.8-6.77,1.424-9.853-1.065-1.792.128-5.4,2.374-4.511,2.764,1.093-2.393,6.664,1.069,7.36,3.614.727,5.09-6.271,2.848-8.547-3.238-3.286-9.426-.075-8.665,4.63.185,1.15,1.374,1.5.475,3.086-2.073-.459-2.691-2.094-2.611-4.273A6.975,6.975,0,0,1,35.3,24.655c3.9-.437,7.567,1.433,8.073,5.1.569,4.144-1.762,8.632-5.936,8.309Z"
              transform="translate(-29 -24.593)"
              fill="#f1f2f2"
            />
          </g>
        </g>
      </svg>
    )
  }

  if (name === 'youtube') {
    return (
      <svg viewBox="0 0 38 38" className="size-full" aria-hidden="true" focusable="false">
        <g transform="translate(-0.222 0.063)">
          <circle cx="19" cy="19" r="19" transform="translate(0.222 -0.063)" fill="#ff0000" />
          <path
            d="M51.923,47.41H39.714A3.714,3.714,0,0,0,36,51.126v6.6a3.714,3.714,0,0,0,3.714,3.716H51.923a3.714,3.714,0,0,0,3.714-3.716v-6.6a3.714,3.714,0,0,0-3.714-3.716ZM43.231,57.437V51.418l5.174,3.009Z"
            transform="translate(-27.176 -35.671)"
            fill="#fff"
          />
        </g>
      </svg>
    )
  }

  if (name === 'linkedin') {
    return (
      <svg viewBox="0 0 38.021 38.02" className="size-full" aria-hidden="true" focusable="false">
        <circle cx="19.01" cy="19.01" r="19.01" fill="#007ab9" />
        <g transform="translate(9.173 8.123)">
          <path
            d="M48.264,36.386v7.837H43.72V36.911c0-1.836-.656-3.09-2.3-3.09a2.485,2.485,0,0,0-2.331,1.661,3.11,3.11,0,0,0-.15,1.107v7.633H34.393s.061-12.384,0-13.666h4.545v1.937c-.009.015-.022.03-.03.045h.03v-.045a4.512,4.512,0,0,1,4.1-2.258c2.99,0,5.231,1.953,5.231,6.15ZM29.639,23.969a2.368,2.368,0,1,0-.06,4.723h.029a2.369,2.369,0,1,0,.03-4.723Zm-2.3,20.254h4.543V30.557H27.338Z"
            transform="translate(-27.068 -23.969)"
            fill="#f1f2f2"
          />
        </g>
      </svg>
    )
  }

  if (name === 'instagram') {
    const gradientId = `${idPrefix}gw-footer-instagram-gradient`
    return (
      <svg viewBox="0 0 38 38" className="size-full" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={gradientId} x1="0.119" y1="0.881" x2="0.83" y2="0.17">
            <stop offset="0" stopColor="#fee411" />
            <stop offset="0.052" stopColor="#fedb16" />
            <stop offset="0.138" stopColor="#fec125" />
            <stop offset="0.248" stopColor="#fe983d" />
            <stop offset="0.376" stopColor="#fe5f5e" />
            <stop offset="0.5" stopColor="#fe2181" />
            <stop offset="1" stopColor="#9000dc" />
          </linearGradient>
        </defs>
        <g transform="translate(0.051 0.063)">
          <circle cx="19" cy="19" r="19" transform="translate(-0.051 -0.063)" fill={`url(#${gradientId})`} />
          <g transform="translate(8.089 8.366)">
            <path
              d="M145.456,131h-7.939a6.421,6.421,0,0,0-6.417,6.417v7.939a6.421,6.421,0,0,0,6.417,6.417h7.939a6.421,6.421,0,0,0,6.417-6.417v-7.939A6.421,6.421,0,0,0,145.456,131Zm4.1,14.364a4.11,4.11,0,0,1-4.106,4.106h-7.939a4.11,4.11,0,0,1-4.106-4.106v-7.939a4.11,4.11,0,0,1,4.106-4.106h7.939a4.11,4.11,0,0,1,4.106,4.106Z"
              transform="translate(-131.1 -131)"
              fill="#fff"
            />
            <path
              d="M197.412,192.1a5.312,5.312,0,1,0,5.312,5.312A5.321,5.321,0,0,0,197.412,192.1Zm0,8.537a3.225,3.225,0,1,1,3.225-3.225A3.228,3.228,0,0,1,197.412,200.637Z"
              transform="translate(-187.029 -187.021)"
              fill="#fff"
            />
            <circle
              cx="0.898"
              cy="0.898"
              r="0.898"
              transform="matrix(0.987, -0.16, 0.16, 0.987, 14.925, 4.033)"
              fill="#fff"
            />
          </g>
        </g>
      </svg>
    )
  }

  return (
    <svg viewBox="0 0 38 38" className="size-full" aria-hidden="true" focusable="false">
      <circle cx="19" cy="19" r="19" fill="#67d449" />
      <g transform="translate(8 8) scale(0.9167)" fill="#fff">
        <path d={WHATSAPP_PATH} />
      </g>
    </svg>
  )
}
