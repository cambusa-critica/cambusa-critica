import type { Branca } from '../lib/types'
import { BRANCA_LABEL } from '../lib/menu'

/**
 * Disegni a tratto delle branche (48×48), nello stile di Icon.tsx: lupetto e coccinella, tenda, forcola e sentiero
 * (gli stessi soggetti dell'app originale); per la Co.Ca. i tizzoni.
 */
const PATHS: Record<Exclude<Branca, 'lc'>, string> = {
  eg: 'M18 12 8.5 35h19ZM18 12h15.5L41 33.5 27.5 35M18 12l-1.2-3M18 12l1.2-3M18 21l-4.2 14M18 21l4.2 14M8.5 35 5 37.5M41 33.5l2.5 2.5M33.5 12l1-2.5',
  rs: 'M14.3 42.5V29.5L6.5 17.3l3.5-2.2L17 26l7-10.9 3.5 2.2-7.8 12.2v13ZM14.3 34h5.4M14.3 37h5.4M30.5 18.5 34.5 11.5l3 4 2-2.5 4 6.5M25.5 42c.8-6 7.5-6.5 7.3-11.5-.1-3-2.3-4-1.3-7.5M36.5 42c.5-4.5 4.3-6.5 4-11.5-.3-3.5-4.5-4-4.5-7.5',
  coca: 'M24 5.5c-1 6-5.5 9.5-6.7 15.5M24 5.5c1 6 5.5 9.5 6.7 15.5M9.3 17.3l13.3 7a2 2 0 0 1 .8 2.7l-2.5 4.8a2 2 0 0 1-2.7.8l-13.3-7a2 2 0 0 1-.8-2.7l2.5-4.8a2 2 0 0 1 2.7-.8ZM38.7 17.3l-13.3 7a2 2 0 0 0-.8 2.7l2.5 4.8a2 2 0 0 0 2.7.8l13.3-7a2 2 0 0 0 .8-2.7l-2.5-4.8a2 2 0 0 0-2.7-.8ZM11 18.2c.8 3-.8 6.5-3.9 8.3M37 18.2c-.8 3 .8 6.5 3.9 8.3M12 29.7l-1 2.3M36 29.7l1 2.3M10.4 32a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM37.6 32a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM10 36l-1.8 5M38 36l1.8 5',
}

/** Lupetto (testa e dettagli, più sottili) e coccinella: servono tratti e inclinazioni diverse. */
const LUPO = 'M10.5 14.5 9.8 4.5c3.2 1.3 5.4 3.3 6.8 6 1.7-.5 3.7-.5 5.4 0 1.4-2.7 3.6-4.7 6.8-6l-.7 10c1.5 1.7 2.6 3.5 3.2 5.5l-2.9-.2 1 3.6-3.2-.7.2 3-3.3-1.1c-.8 3.2-1.9 5.9-3.8 5.9s-3-2.7-3.8-5.9l-3.3 1.1.2-3-3.2.7 1-3.6-2.9.2c.6-2 1.7-3.8 3.2-5.5Z'
const LUPO_DETTAGLI = 'M12.3 8.3l.8 4.2M26.3 8.3l-.8 4.2M13.6 15.3c.8-.6 1.7-.7 2.6-.2M25 15.3c-.8-.6-1.7-.7-2.6-.2M15.5 17.9h.01M23.1 17.9h.01M17.3 19.5l-.6 4M21.3 19.5l.6 4M17.9 25c.6-.5 2.2-.5 2.8 0l-1.4 1.5ZM19.3 26.5v1.3'
const COCCINELLA = 'M33.5 28a7.3 7.3 0 1 0 0 14.6 7.3 7.3 0 0 0 0-14.6ZM33.5 28v14.6M29.2 29.3a4.5 4.5 0 0 1 8.6 0M31 25.7l-1.7-1.9M36 25.7l1.7-1.9'
const COCCINELLA_PUNTI = 'M30 33.5h.01M37 33.5h.01M30.5 38h.01M36.5 38h.01'

function LupettoCoccinella() {
  return (
    <>
      <g transform="translate(-0.6 1.8) rotate(-12 19.3 17) translate(19.3 17) scale(.92) translate(-19.3 -17)">
        <path d={LUPO} />
        <path d={LUPO_DETTAGLI} strokeWidth="1.5" />
      </g>
      <g transform="translate(.8 .7) rotate(18 33.5 35)">
        <path d={COCCINELLA} />
        <path d={COCCINELLA_PUNTI} strokeWidth="2.4" />
      </g>
    </>
  )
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
      {branca === 'lc' ? <LupettoCoccinella /> : <path d={PATHS[branca]} />}
    </svg>
  )
}
