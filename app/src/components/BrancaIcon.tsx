import type { Branca } from '../lib/types'
import { BRANCA_LABEL } from '../lib/menu'

/** Disegno della branca (dall'app originale); nessuno per la Co.Ca. */
export default function BrancaIcon({ branca, size = 48 }: { branca: Branca; size?: number }) {
  if (branca === 'coca') return null
  return <img src={`./branche/${branca}.png`} alt={BRANCA_LABEL[branca]} title={BRANCA_LABEL[branca]}
    width={size} height={size} className="branca-icon" />
}
