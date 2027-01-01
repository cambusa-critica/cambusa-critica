import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { needsLabel, type VegFilter } from '../lib/dieta'
import { BRANCA_LABEL, type MenuDay } from '../lib/menu'
import { euro, itemKg, shoppingList, totalCost } from '../lib/spesa'
import { dayLists, importOldChecks, itemStatus, needsOf, toggleItem, type Taken } from '../lib/spunte'
import { formatKg } from '../lib/nutrizione'
import type { Group } from '../lib/types'
import { hasStored, readStored, useStored } from '../lib/useStored'
import AvvisoCeliaci from './AvvisoCeliaci'
import DayChips from './DayChips'
import Icon from './Icon'
import ShoppingList from './ShoppingList'
import ShareMenu from './ShareMenu'
import { menuText, shoppingText } from '../lib/condividi'

type Tab = 'menu' | 'spesa' | 'giorno'

/** Schede Menù / Spesa totale / Spesa del giorno, con la scheda scelta nell'indirizzo (?vista=…). */
export default function MenuTabs({ title, days, group, storageKey, dayLabel, dayShort, today, vegOk, printTo, shareFile, qrTo, groupForm, children }: {
  /** nei menù modello: persone e branca per le dosi, da cambiare sopra la spesa */
  groupForm?: ReactNode
  /** condivide il file del menù salvato (Esporta), offerto nel menù "Condividi" della scheda Menù */
  shareFile?: () => void
  /** pagina con il codice QR del menù salvato */
  qrTo?: string
  /** pagina di stampa (menù, spesa totale e di ogni giorno) */
  printTo: string
  /** nome del menù, per i testi da condividere */
  title: string
  days: MenuDay[]
  group: Group
  /** prefisso per salvare le spunte della spesa */
  storageKey: string
  dayLabel: (i: number) => string
  /** etichetta breve per la striscia dei giorni, come nella scheda Menù */
  dayShort: (i: number) => string
  /** indice del giorno di oggi, se il campo è in corso */
  today?: number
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

  // spunte collegate tra i giorni e il totale; la prima volta si riprendono quelle salvate fino alla 4.0.2
  const takenKey = `spesa-presa-${storageKey}`
  const needs = useMemo(() => (tab === 'menu' ? {} : needsOf(dayLists(days, group, vegOk))), [days, group, tab, vegOk])
  const oldTaken = useMemo<Taken>(() => {
    const old = (list: string) => `spunte-${storageKey}-${list}`
    if (hasStored(takenKey) || !['tot', ...days.keys()].some((k) => hasStored(old(String(k))))) return {}
    return importOldChecks((list) => readStored(old(list), {}), needsOf(dayLists(days, group, vegOk)), days.length)
  }, [takenKey]) // eslint-disable-line react-hooks/exhaustive-deps
  const [taken, setTaken] = useStored<Taken>(takenKey, oldTaken)
  const items = useMemo(
    () => (tab === 'menu' ? [] : shoppingList(days, group, tab === 'giorno' ? day : undefined, vegOk)),
    [days, group, tab, day, vegOk],
  )
  const onlyDay = tab === 'giorno' ? day : undefined
  const status = Object.fromEntries(items.map((x) => [x.key, itemStatus(needs[x.key], taken[x.key], onlyDay)]))
  const label = items.filter((x) => needsLabel(x.name)).map((x) => x.name.toLowerCase())
  const people = group.persone
  const [prices, setPrices] = useStored<Record<string, number>>('prezzi', {})
  const [editPrices, setEditPrices] = useStored<boolean>('modifica-prezzi', false)
  const cost = totalCost(items, prices)
  const weight = items.reduce((sum, x) => sum + (itemKg(x) ?? 0), 0)
  const [hideScarti, setHideScarti] = useStored<boolean>('nota-scarti-nascosta', false)
  const nDays = tab === 'giorno' ? 1 : days.length

  // cambiando giorno a metà lista si riparte dall'inizio di quella nuova
  const strip = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (tab !== 'giorno' || !strip.current || !panel.current) return
    const top = strip.current.getBoundingClientRect().bottom + 8
    const y = panel.current.getBoundingClientRect().top
    if (y < top - 12) window.scrollBy({ top: y - top })
  }, [day]) // eslint-disable-line react-hooks/exhaustive-deps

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
            shareFile={tab === 'menu' ? shareFile : undefined}
            qrTo={tab === 'menu' ? qrTo : undefined}
            label={tab === 'menu' ? 'Condividi il menù' : 'Condividi la lista della spesa'}
            getText={() => tab === 'menu'
              ? menuText(`Menù: ${title}`, days, dayLabel, { vegetarians: (group.vegetariani ?? 0) > 0, vegOk, celiacs: (group.celiaci ?? 0) > 0 })
              : shoppingText(`Spesa per ${tab === 'giorno' ? dayLabel(day) : `${title} (${days.length} giorni)`} · ${people} persone`, items, status, (group.celiaci ?? 0) > 0)} />
          {/* pagina di stampa con menù e liste (nell'app Android stampa con il plugin Stampa) */}
          <Link className="tab azione" to={printTo}><Icon name="stampa" size={18} />Stampa</Link>
        </div>
      </div>

      {(group.celiaci ?? 0) > 0 && people > 0 && <AvvisoCeliaci />}

      {tab === 'menu' && children}

      {tab !== 'menu' && groupForm && (
        <details className="dettagli no-print">
          <summary>Dosi per {people} {people === 1 ? 'persona' : 'persone'} · {BRANCA_LABEL[group.branca]} (cambia)</summary>
          <section className="panel gruppo">{groupForm}</section>
        </details>
      )}

      {tab === 'giorno' && days.length > 1 && (
        <div className="day-strip no-print" ref={strip}>
          <DayChips count={days.length} current={day} short={dayShort} today={today} label="Giorno della spesa" onSelect={(i) => go('giorno', i)} />
        </div>
      )}

      {tab !== 'menu' && (
        <section className="panel" ref={panel}>
          <div className="spesa-head">
            <h2>
              {tab === 'spesa' ? `Spesa per ${days.length} giorni` : `Spesa: ${dayLabel(day)}`}
              {' '}· {people} {people === 1 ? 'persona' : 'persone'}
            </h2>
          </div>
          {people > 0 && (group.vegetariani || group.celiaci) ? (
            <p className="muted diet-note">
              {group.vegetariani ? `Comprende le porzioni vegetariane per ${group.vegetariani} ${group.vegetariani === 1 ? 'persona' : 'persone'}. ` : ''}
              {group.celiaci ? `Per ${group.celiaci} ${group.celiaci === 1 ? 'celiaco' : 'celiaci'} pasta, pane e altri prodotti sono segnati nella versione senza glutine. Servono anche pentole, scolapasta e utensili separati.${label.length > 0 ? ` Controlla anche l'etichetta di: ${label.join(', ')}.` : ''}` : ''}
            </p>
          ) : null}
          {people === 0 ? <p className="muted">Indica quante persone partecipano.</p> : (
            <>
              <div className="cost-head">
                <p>
                  Costo stimato: <strong>{euro(cost)}</strong>
                  {' '}· circa {euro(cost / people / nDays)} a persona al giorno
                  {weight > 0 && <> · peso circa {formatKg(weight)}</>}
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
              {!hideScarti && (
                <div className="nota-scarti">
                  <p>
                    Le quantità sono riferite al prodotto già pulito, senza scarti (bucce, torsoli, baccelli, foglie
                    esterne). Per frutta e verdura, se serve, comprane un po' di più.
                  </p>
                  <button className="mini no-print" onClick={() => setHideScarti(true)}>Ho capito, non ricordarmelo</button>
                </div>
              )}
              <ShoppingList items={items} status={status} prices={prices} editPrices={editPrices}
                onToggle={(k) => setTaken({ ...taken, [k]: toggleItem(needs[k], taken[k], onlyDay) })}
                onPrice={(name, p) => {
                  const next = { ...prices }
                  if (p === undefined) delete next[name.toLowerCase()]
                  else next[name.toLowerCase()] = p
                  setPrices(next)
                }} />
              <p className="muted small no-print">
                {tab === 'giorno'
                  ? 'Quello che spunti qui si toglie anche dalla spesa totale.'
                  : 'Quello che spunti qui risulta preso anche nella spesa dei singoli giorni, e viceversa.'}
              </p>
              <p className="muted small">Costo esclusi gli ingredienti "quanto basta" (sale, spezie…).</p>
            </>
          )}
        </section>
      )}
    </>
  )
}
