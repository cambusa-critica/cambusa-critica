import { useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import type { MenuDay } from '../lib/menu'
import { shoppingList } from '../lib/spesa'
import type { Group } from '../lib/types'
import { useStored } from '../lib/useStored'
import ShoppingList from './ShoppingList'

type Tab = 'menu' | 'spesa' | 'giorno'

/** Schede Menù / Spesa totale / Spesa del giorno, con la scheda scelta nell'indirizzo (?vista=…). */
export default function MenuTabs({ days, group, storageKey, dayLabel, children }: {
  days: MenuDay[]
  group: Group
  /** prefisso per salvare le spunte della spesa */
  storageKey: string
  dayLabel: (i: number) => string
  /** contenuto della scheda Menù */
  children: ReactNode
}) {
  const [params, setParams] = useSearchParams()
  const tab: Tab = (['menu', 'spesa', 'giorno'] as const).find((x) => x === params.get('vista')) ?? 'menu'
  const day = Math.min(days.length - 1, Math.max(0, (Number(params.get('giorno')) || 1) - 1))
  const go = (t: Tab, d = day) =>
    setParams(t === 'menu' ? {} : t === 'spesa' ? { vista: 'spesa' } : { vista: 'giorno', giorno: String(d + 1) },
      { replace: t === tab })

  const [checked, setChecked] = useStored<Record<string, boolean>>(
    `spunte-${storageKey}-${tab === 'giorno' ? day : 'tot'}`, {})
  const items = useMemo(
    () => (tab === 'menu' ? [] : shoppingList(days, group, tab === 'giorno' ? day : undefined)),
    [days, group, tab, day],
  )
  const people = group.male + group.female

  return (
    <>
      <div className="tabs no-print" role="tablist">
        {([['menu', 'Menù'], ['spesa', 'Spesa totale'], ['giorno', 'Spesa del giorno']] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'tab on' : 'tab'} onClick={() => go(k)}>
            {label}
          </button>
        ))}
        <button className="tab print" onClick={() => window.print()}>Stampa</button>
      </div>

      {tab === 'menu' && children}

      {tab !== 'menu' && (
        <section className="panel">
          <div className="spesa-head">
            <h2>
              {tab === 'spesa' ? `Spesa per ${days.length} giorni` : `Spesa: ${dayLabel(day)}`}
              {' '}· {people} {people === 1 ? 'persona' : 'persone'}
            </h2>
            {tab === 'giorno' && (
              <select className="no-print" value={day} onChange={(e) => go('giorno', Number(e.target.value))} aria-label="Giorno">
                {days.map((_, i) => <option key={i} value={i}>{dayLabel(i)}</option>)}
              </select>
            )}
          </div>
          {people === 0 ? <p className="muted">Indica quante persone partecipano.</p> : (
            <ShoppingList items={items} checked={checked}
              onToggle={(k) => setChecked({ ...checked, [k]: !checked[k] })} />
          )}
        </section>
      )}
    </>
  )
}
