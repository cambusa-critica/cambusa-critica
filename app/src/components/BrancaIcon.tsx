import type { Branca } from '../lib/types'
import { BRANCA_LABEL } from '../lib/menu'

/**
 * Disegni a tratto delle branche (48×48), nello stile di Icon.tsx: lupetto e coccinella, tenda, forcola e sentiero
 * (gli stessi soggetti dell'app originale); per la Co.Ca. i tizzoni.
 */
const PATHS: Record<Branca, string> = {
  lc: 'M7.5 8.5l6 4.3a14 14 0 0 1 7 0l6-4.3 1 10.5c0 3-2 5-4.5 7L17 31l-6-5c-2.5-2-4.5-4-4.5-7ZM6.8 19.5l5.7 2.5M27.2 19.5 21.5 22M13 17.8h.01M21 17.8h.01M15.3 26.2h3.4L17 28ZM33.5 27a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM33.5 27v15M29.3 28.2a4.3 4.3 0 0 1 8.4 0M31 24.3l-1.6-2M36 24.3l1.6-2M30 33h.01M37 33h.01M30.5 37.5h.01M36.5 37.5h.01',
  eg: 'M18 12 8.5 35h19ZM18 12h15.5L41 33.5 27.5 35M18 12l-1.2-3M18 12l1.2-3M18 21l-4.2 14M18 21l4.2 14M8.5 35 5 37.5M41 33.5l2.5 2.5M33.5 12l1-2.5',
  rs: 'M14.3 42.5V29.5L6.5 17.3l3.5-2.2L17 26l7-10.9 3.5 2.2-7.8 12.2v13ZM14.3 34h5.4M14.3 37h5.4M30.5 18.5 34.5 11.5l3 4 2-2.5 4 6.5M25.5 42c.8-6 7.5-6.5 7.3-11.5-.1-3-2.3-4-1.3-7.5M36.5 42c.5-4.5 4.3-6.5 4-11.5-.3-3.5-4.5-4-4.5-7.5',
  coca: 'M24 5.5c-1 6-5.5 9.5-6.7 15.5M24 5.5c1 6 5.5 9.5 6.7 15.5M9.3 17.3l13.3 7a2 2 0 0 1 .8 2.7l-2.5 4.8a2 2 0 0 1-2.7.8l-13.3-7a2 2 0 0 1-.8-2.7l2.5-4.8a2 2 0 0 1 2.7-.8ZM38.7 17.3l-13.3 7a2 2 0 0 0-.8 2.7l2.5 4.8a2 2 0 0 0 2.7.8l13.3-7a2 2 0 0 0 .8-2.7l-2.5-4.8a2 2 0 0 0-2.7-.8ZM11 18.2c.8 3-.8 6.5-3.9 8.3M37 18.2c-.8 3 .8 6.5 3.9 8.3M12 29.7l-1 2.3M36 29.7l1 2.3M10.4 32a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM37.6 32a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM10 36l-1.8 5M38 36l1.8 5',
}

export default function BrancaIcon({ branca, size = 48, decorative }: {
  branca: Branca; size?: number
  /** il nome della branca è già scritto accanto */
  decorative?: boolean
}) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className="branca-icon" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': BRANCA_LABEL[branca] })}>
      {!decorative && <title>{BRANCA_LABEL[branca]}</title>}
      <path d={PATHS[branca]} />
    </svg>
  )
}
