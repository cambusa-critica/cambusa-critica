import { useMemo, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import type { VegFilter } from '../lib/dieta'
import type { MenuDay } from '../lib/menu'
import { euro, shoppingList, totalCost } from '../lib/spesa'
import type { Group } from '../lib/types'
import { useStored } from '../lib/useStored'
import ShoppingList from './ShoppingList'
import ShareMenu from './ShareMenu'
import { menuText, shoppingText } from '../lib/condividi'
import { isNative } from '../lib/native'

type Tab = 'menu' | 'spesa' | 'giorno'

/** Schede Menù / Spesa totale / Spesa del giorno, con la scheda scelta nell'indirizzo (?vista=…). */
export default function MenuTabs({ title, days, group, storageKey, dayLabel, vegOk, children }: {
  /** nome del menù, per i testi da condividere */
  title: string
  days: MenuDay[]
  group: Group
  /** prefisso per salvare le spunte della spesa */
  storageKey: string
  dayLabel: (i: number) => string
  /** criterio per le alternative vegetariane, lo stesso usato per mostrarle */
  vegOk?: VegFilter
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
    () => (tab === 'menu' ? [] : shoppingList(days, group, tab === 'giorno' ? day : undefined, vegOk)),
    [days, group, tab, day, vegOk],
  )
  const people = group.male + group.female
  const [prices, setPrices] = useStored<Record<string, number>>('prezzi', {})
  const [editPrices, setEditPrices] = useStored<boolean>('modifica-prezzi', false)
  const cost = totalCost(items, prices)
  const nDays = tab === 'giorno' ? 1 : days.length

  return (
    <>
      <div className="tabs no-print" role="tablist">
        {([['menu', 'Menù'], ['spesa', 'Spesa totale'], ['giorno', 'Spesa del giorno']] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'tab on' : 'tab'} onClick={() => go(k)}>
            {label}
          </button>
        ))}
        <div className="tabs-right">
          <ShareMenu
            label={tab === 'menu' ? 'Condividi il menù' : 'Condividi la lista della spesa'}
            getText={() => tab === 'menu'
              ? menuText(`Menù: ${title}`, days, dayLabel, { vegetarians: (group.vegetariani ?? 0) > 0, vegOk })
              : shoppingText(`Spesa per ${tab === 'giorno' ? dayLabel(day) : `${title} (${days.length} giorni)`} · ${people} persone`, items, checked)} />
          {/* nella WebView di Android window.print() non fa nulla: lì si condivide */}
        {!isNative && <button className="tab print" onClick={() => window.print()}>Stampa</button>}
        </div>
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
          {people > 0 && (group.vegetariani || group.celiaci) ? (
            <p className="muted diet-note">
              {group.vegetariani ? `Comprende le porzioni vegetariane per ${group.vegetariani} ${group.vegetariani === 1 ? 'persona' : 'persone'}. ` : ''}
              {group.celiaci ? `Per ${group.celiaci} ${group.celiaci === 1 ? 'celiaco' : 'celiaci'} sono indicati i prodotti senza glutine: per loro servono anche pentole, scolapasta e utensili separati, e prodotti con la spiga barrata.` : ''}
            </p>
          ) : null}
          {people === 0 ? <p className="muted">Indica quante persone partecipano.</p> : (
            <>
              <div className="cost-head">
                <p>
                  Costo stimato: <strong>{euro(cost)}</strong>
                  {' '}· circa {euro(cost / people / nDays)} a persona al giorno
                </p>
                <button className="mini no-print" onClick={() => setEditPrices(!editPrices)}>
                  {editPrices ? 'Fine' : 'Modifica prezzi'}
                </button>
              </div>
              {editPrices && (
                <p className="muted no-print">
                  I prezzi sono stime indicative (prezzi da supermercato, fine 2026). Correggili con quelli dei tuoi fornitori: restano
                  salvati su questo dispositivo e valgono per tutti i menù.{' '}
                  {Object.keys(prices).length > 0 && (
                    <button className="link" onClick={() => setPrices({})}>Ripristina i prezzi indicativi</button>
                  )}
                </p>
              )}
              <ShoppingList items={items} checked={checked} prices={prices} editPrices={editPrices}
                onToggle={(k) => setChecked({ ...checked, [k]: !checked[k] })}
                onPrice={(name, p) => {
                  const next = { ...prices }
                  if (p === undefined) delete next[name.toLowerCase()]
                  else next[name.toLowerCase()] = p
                  setPrices(next)
                }} />
              <p className="muted small">Costo esclusi gli ingredienti "quanto basta" (sale, spezie…).</p>
            </>
          )}
        </section>
      )}
    </>
  )
}
