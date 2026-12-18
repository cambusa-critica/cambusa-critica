import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { highlighted } from '../components/Evidenzia'
import { markedDays, type MenuDay } from './menu'
import { useStored } from './useStored'

/**
 * «Mostra nel menù» dalla valutazione: ricorda quale gruppo alimentare evidenziare (anche tornando da una
 * ricetta), apre la scheda Menù e porta al primo giorno interessato.
 */
export function useEvidenzia(storageId: string, days: MenuDay[]) {
  const [flag, setFlag] = useStored<string | null>(`evidenzia-${storageId}`, null)
  const [jump, setJump] = useState<{ day: number; key: number }>()
  const [, setParams] = useSearchParams()
  const c = highlighted(days, flag)
  const show = (f: string) => {
    setFlag(f)
    setParams({}, { replace: true })
    // la valutazione in consultazione è in un riquadro apribile: si chiude per vedere il menù
    document.querySelectorAll<HTMLDetailsElement>('details.dettagli[open]').forEach((d) => (d.open = false))
    const first = markedDays(days, f)[0]
    const c2 = highlighted(days, f)
    if (c2?.problem === 'troppo' && first !== undefined) setJump({ day: first, key: Date.now() })
    else requestAnimationFrame(() => document.getElementById('evidenzia')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
  return {
    c,
    show,
    close: () => setFlag(null),
    jump,
    // si evidenziano i piatti solo quando ce ne sono troppi
    highlight: c?.problem === 'troppo' ? { flag: c.flag, label: c.label } : undefined,
  }
}
