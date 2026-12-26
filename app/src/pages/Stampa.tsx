import { useRef } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { slug } from '../lib/data'
import { AVVISO_CELIACI, vegAlternative, type VegFilter } from '../lib/dieta'
import { normalizeGroup } from '../lib/dosi'
import { dishName } from '../lib/integrale'
import { dayDate, eligible } from '../lib/genera'
import { BRANCA_LABEL, MEALS, recipeById, SLOTS, TEMPLATES, type MenuDay } from '../lib/menu'
import { isNative, nativePrint, nativeShareFile } from '../lib/native'
import { dayKcal, formatKcal, formatKg } from '../lib/nutrizione'
import { euro, formatShopping, itemKg, SECTIONS, shoppingList, totalCost, type ShoppingItem } from '../lib/spesa'
import type { Group } from '../lib/types'
import { useMenus } from '../lib/useMenus'
import { useStored } from '../lib/useStored'

const fmtDay = (d: Date) => d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })

/** Stampa di un menù salvato (I miei menù). */
export function StampaMenu() {
  const { id } = useParams()
  const [list] = useMenus()
  const m = list.find((x) => x.id === id)
  if (!m) return <section className="panel"><h1>Menù non trovato</h1></section>
  const monthOf = (i: number) => dayDate(m.opts.start, i).getMonth() + 1
  return (
    <PrintDoc back={`/menu/${m.id}`} title={m.name} days={m.days} group={normalizeGroup(m.opts.group)}
      dates={`dal ${fmtDay(dayDate(m.opts.start, 0))} al ${fmtDay(dayDate(m.opts.start, m.days.length - 1))}`}
      dayLabel={(i) => `Giorno ${i + 1} · ${fmtDay(dayDate(m.opts.start, i))}`}
      vegOk={(r, d) => eligible(r, m.opts, monthOf(d))} />
  )
}

/** Stampa di un menù modello, con il gruppo scelto nella sua pagina. */
export function StampaModello() {
  const { id } = useParams()
  const t = TEMPLATES.find((x) => x.id === id)
  const [stored] = useStored<Group>(`gruppo-modello-${id}`, {
    branca: t?.branca ?? 'eg', activity: t?.activity ?? 1, persone: 20,
  })
  if (!t) return <section className="panel"><h1>Menù non trovato</h1></section>
  return (
    <PrintDoc back={`/modelli/${t.id}`} title={`${t.nome} ${BRANCA_LABEL[t.branca]}`} days={t.days} group={normalizeGroup(stored)}
      dayLabel={(i) => `Giorno ${i + 1}`} vegOk={(r) => !r.solo_route && (t.ele !== 1 || r.ele !== 1)} />
  )
}

function PrintDoc({ back, title, dates, days, group, dayLabel, vegOk }: {
  back: string
  title: string
  dates?: string
  days: MenuDay[]
  group: Group
  dayLabel: (i: number) => string
  vegOk: VegFilter
}) {
  const navigate = useNavigate()
  const location = useLocation()
  const doc = useRef<HTMLDivElement>(null)
  const [inc, setInc] = useStored('stampa-sezioni', { menu: true, spesa: true, giorni: true })
  const [prices] = useStored<Record<string, number>>('prezzi', {})
  const veg = group.vegetariani ?? 0
  const people = group.persone
  const total = shoppingList(days, group, undefined, vegOk)
  const cost = totalCost(total, prices)

  const share = () => {
    const html = `<!DOCTYPE html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">`
      + `<title>${title.replace(/[<&]/g, '')}</title><style>${PRINT_CSS}</style></head><body>${doc.current!.outerHTML}</body></html>`
    nativeShareFile(`${slug(title) || 'menu'}.html`, html, title).catch(() => {})
  }

  return (
    <article className="stampa">
      <div className="no-print">
        <button className="back linklike" onClick={() => (location.key !== 'default' ? navigate(-1) : navigate(back))}>
          ← Torna al menù
        </button>
        <section className="panel stampa-opzioni">
          <h1>Stampa o salva in PDF</h1>
          <div className="checks">
            <label><input type="checkbox" checked={inc.menu} onChange={(e) => setInc({ ...inc, menu: e.target.checked })} /> Menù</label>
            <label><input type="checkbox" checked={inc.spesa} onChange={(e) => setInc({ ...inc, spesa: e.target.checked })} /> Spesa totale</label>
            <label><input type="checkbox" checked={inc.giorni} onChange={(e) => setInc({ ...inc, giorni: e.target.checked })} /> Spesa di ogni giorno</label>
          </div>
          {isNative ? (
            <>
              <div className="print-buttons">
                <button className="primary" onClick={() => nativePrint(title).catch(share)}>Stampa o salva in PDF</button>
                <button className="mini" onClick={share}>Condividi come pagina web</button>
              </div>
              <p className="muted small">
                Per avere un PDF scegli «Salva come PDF» al posto della stampante, in alto nella finestra di stampa.
              </p>
            </>
          ) : (
            <>
              <button className="primary" onClick={() => window.print()}>Stampa</button>
              <p className="muted small">Per avere un PDF scegli "Salva come PDF" al posto della stampante.</p>
            </>
          )}
        </section>
        <h2 className="anteprima">Anteprima</h2>
      </div>

      <style>{PRINT_CSS}</style>
      <div className="print-doc" ref={doc}>
        <header>
          <h1>{title}</h1>
          <p className="pd-sub">
            {days.length} giorni{dates && `, ${dates}`} · {people} {BRANCA_LABEL[group.branca]}
            {veg > 0 && `, di cui ${veg} vegetariani`}
            {(group.celiaci ?? 0) > 0 && `, ${group.celiaci} celiaci`}
          </p>
          {(group.celiaci ?? 0) > 0 && <p className="pd-avviso">{AVVISO_CELIACI}</p>}
        </header>

        {inc.menu && (
          <section>
            <h2>Menù</h2>
            {days.map((day, i) => {
              const kcal = dayKcal(day, group)
              return (
                <div key={i} className="pd-day">
                  <h3>{dayLabel(i)}{kcal > 0 && <small>circa {formatKcal(kcal)} a persona</small>}</h3>
                  {MEALS.map((m) => {
                    const dishes = SLOTS.filter((s) => s.meal === m.id && recipeById(day[s.key]))
                    if (dishes.length === 0) return null
                    return (
                      <p key={m.id}>
                        <span className="pd-meal">{m.label}:</span>{' '}
                        {dishes.map((s, k) => {
                          const alt = veg > 0 ? vegAlternative(days, i, s.key, vegOk) : undefined
                          return (
                            <span key={s.key}>
                              {k > 0 && ' · '}{dishName(day, s.key)}{recipeById(day[s.key])?.mia && <em className="pd-mia"> (ricetta personale)</em>}
                              {alt && <span className="pd-veg"> (🌱 {dishName(day, s.key, alt)}{alt.mia && <em className="pd-mia">, ricetta personale</em>})</span>}
                            </span>
                          )
                        })}
                      </p>
                    )
                  })}
                </div>
              )
            })}
          </section>
        )}

        {inc.spesa && (
          <section className={inc.menu ? 'pd-break' : ''}>
            <h2>Spesa per {days.length} giorni · {people} persone</h2>
            <p className="pd-note">
              Costo stimato {euro(cost)}{people > 0 && ` (circa ${euro(cost / people / days.length)} a persona al giorno)`}
              {' '}· peso circa {formatKg(total.reduce((s, x) => s + (itemKg(x) ?? 0), 0))}.
              {' '}Quantità al netto degli scarti: per frutta e verdura, se serve, comprane un po' di più.
            </p>
            <PrintList items={total} />
          </section>
        )}

        {inc.giorni && (
          <section className={inc.menu || inc.spesa ? 'pd-break' : ''}>
            <h2>Spesa di ogni giorno</h2>
            {days.map((_, i) => (
              <div key={i} className="pd-giorno">
                <h3>{dayLabel(i)}</h3>
                <PrintList items={shoppingList(days, group, i, vegOk)} />
              </div>
            ))}
          </section>
        )}
        <footer>Cambusa Critica · cambusa-critica.github.io/cambusa-critica</footer>
      </div>
    </article>
  )
}

function PrintList({ items }: { items: ShoppingItem[] }) {
  if (items.length === 0) return <p className="pd-note">Nessun ingrediente.</p>
  return (
    <div className="pd-list">
      {SECTIONS.map((sec) => {
        const list = items.filter((x) => x.section === sec)
        if (list.length === 0) return null
        return (
          <div key={sec} className="pd-rep">
            <h4>{sec}</h4>
            <ul>
              {list.map((x) => (
                <li key={x.key}><span className="box" /> {x.name}<span className="q">{formatShopping(x)}</span></li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

/** Stile del documento, lo stesso nell'anteprima, nella stampa e nel file condiviso dall'app Android. */
const PRINT_CSS = `
.print-doc { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: #222; background: #fff;
  padding: 1rem 1.2rem; max-width: 60rem; margin: 0 auto; line-height: 1.35; font-size: 15px; border-radius: 8px; }
.print-doc h1 { font-size: 1.5rem; margin: 0 0 .2rem; color: #36502a; }
.print-doc .pd-sub { margin: 0 0 1rem; color: #555; }
.print-doc .pd-avviso { margin: 0 0 1rem; padding: .4rem .6rem; border: 2px solid #b0602a; border-radius: 6px; font-weight: 600; }
.print-doc h2 { font-size: 1.2rem; border-bottom: 2px solid #4c6f3a; padding-bottom: .15rem; margin: 1.2rem 0 .6rem; color: #36502a; }
.print-doc h3 { font-size: 1rem; margin: 0 0 .25rem; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 1rem; }
.print-doc h3 small { font-weight: normal; color: #666; font-size: .85rem; }
.print-doc .pd-day { break-inside: avoid; border: 1px solid #ddd; border-radius: 6px; padding: .4rem .6rem; margin-bottom: .5rem; }
.print-doc .pd-day p { margin: .1rem 0; }
.print-doc .pd-meal { font-weight: 600; color: #b0602a; }
.print-doc .pd-veg { color: #4c6f3a; }
.print-doc .pd-mia { color: #666; font-size: .85em; }
.print-doc .pd-list { columns: 2 16rem; column-gap: 1.5rem; }
.print-doc .pd-rep { break-inside: avoid; margin-bottom: .5rem; }
.print-doc h4 { margin: .2rem 0; font-size: .8rem; text-transform: uppercase; letter-spacing: .04em; color: #b0602a; }
.print-doc ul { list-style: none; margin: 0; padding: 0; }
.print-doc li { display: flex; gap: .4rem; padding: .08rem 0; border-bottom: 1px dotted #ccc; }
.print-doc li .q { margin-left: auto; white-space: nowrap; }
.print-doc .box { width: .75em; height: .75em; border: 1px solid #555; display: inline-block; flex: none; margin-top: .25em; }
.print-doc .pd-giorno { break-inside: avoid; margin-bottom: 1rem; }
.print-doc .pd-note { font-size: .85rem; color: #555; }
.print-doc footer { margin-top: 1.5rem; font-size: .8rem; color: #777; text-align: center; }
@media print {
  .print-doc { padding: 0; max-width: none; font-size: 12pt; }
  .print-doc .pd-break { break-before: page; }
}
`
