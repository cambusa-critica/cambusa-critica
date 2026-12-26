import { Link } from 'react-router'
import { RECIPES } from '../lib/data'
import { vegAlternative, vegetarianOptions, vegKey } from '../lib/dieta'
import { eligible, type MenuOptions } from '../lib/genera'
import { dishName, isPastaDish, isWhole, wholeKey } from '../lib/integrale'
import { markedDays, MEALS, recipeById, SLOTS, type MenuDay, type Slot } from '../lib/menu'
import { usePersonals } from '../lib/usePersonals'
import type { RecipeNav } from '../lib/ricettaNav'
import RepeatMenu from './RepeatMenu'
import DayKcal from './DayKcal'
import DaysView from './DaysView'
import Icon from './Icon'

const NONE = ''

/** Menù modificabile: ogni pasto è un menu a tendina con le ricette della sua categoria. */
export default function EditableMenu({ name, storageId, days, opts, dayLabel, dayShort, today, monthOf, onChange, onRepeat, onRegenerateDay, highlight, jump }: {
  /** gruppo alimentare da evidenziare nei piatti («Mostra nel menù») */
  highlight?: { flag: string; label: string }
  jump?: { day: number; key: number }
  /** nome del menù, per il pulsante "Torna al menù" della ricetta */
  name: string
  /** per ricordare il giorno scelto nella striscia dei giorni */
  storageId: string
  days: MenuDay[]
  opts: MenuOptions
  dayLabel: (i: number) => string
  /** etichetta breve per la striscia dei giorni */
  dayShort: (i: number) => string
  /** indice del giorno di oggi, se il campo è in corso */
  today?: number
  monthOf: (i: number) => number
  onChange: (i: number, slot: string, id: string | null) => void
  onRepeat: (i: number, slot: string, mode: 'tutti' | 'alterni') => void
  onRegenerateDay: (i: number) => void
}) {
  // si mostrano i pasti previsti dalla struttura e quelli già presenti nel menù
  const visible = (s: Slot, d: MenuDay) => opts.slots[s.key] || d[s.key] !== null
  const veg = opts.group.vegetariani ?? 0
  const total = opts.group.persone
  const personals = usePersonals()
  // la ricetta aperta dal menù usa il gruppo del menù, e torna qui
  const nav = (people: number, integrale: boolean): RecipeNav => ({ back: 'Torna al menù', menu: name, group: opts.group, people, integrale })

  return (
    <DaysView id={storageId} count={days.length} short={dayShort} today={today}
      marked={highlight ? markedDays(days, highlight.flag) : undefined} jump={jump} render={(show) => (
    <div className="days">
      {days.map((day, i) => show(i) && (
        <section key={i} id={`giorno-${i}`} className={`day panel${i === today ? ' today' : ''}`}>
          <div className="day-head">
            <div className="day-title">
              <h3>{dayLabel(i)}</h3>
              <DayKcal day={day} group={opts.group} />
            </div>
            <button className="mini no-print" onClick={() => onRegenerateDay(i)} title="Proponi altri piatti per questo giorno">
              <Icon name="rigenera" size={16} />Rigenera
            </button>
          </div>
          {MEALS.map((m) => {
            const slots = SLOTS.filter((s) => s.meal === m.id && visible(s, day))
            if (slots.length === 0) return null
            return (
              <div key={m.id} className="meal">
                <h4><Icon name={m.id} size={16} /> {m.label}</h4>
                {slots.map((s) => {
                  const current = recipeById(day[s.key])
                  const all = RECIPES.filter((r) => r.category === s.category)
                  const ok = all.filter((r) => eligible(r, opts, monthOf(i)))
                  const other = all.filter((r) => !ok.includes(r))
                  // le ricette personali della categoria, più quella già nel menù se è stata eliminata
                  const mine = personals.filter((r) => r.category === s.category)
                  if (current?.eliminata) mine.push(current)
                  const alt = veg > 0 && current
                    ? vegAlternative(days, i, s.key, (r, d) => eligible(r, opts, monthOf(d)))
                    : undefined
                  return (
                    <div key={s.key} className={`slot${highlight && current?.flags.includes(highlight.flag) ? ' evid' : ''}`}>
                      {slots.length > 1 || s.label !== m.label
                        ? <label className="slot-lbl" htmlFor={`d${i}-${s.key}`}>{s.label}</label>
                        : null}
                      <div className="slot-row">
                        <select id={`d${i}-${s.key}`} aria-label={`${m.label}: ${s.label}`} value={day[s.key] ?? NONE}
                          onChange={(e) => onChange(i, s.key, e.target.value || null)}>
                          <option value={NONE}>—</option>
                          <optgroup label="Adatte al tuo campo">
                            {ok.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                          </optgroup>
                          {mine.length > 0 && (
                            <optgroup label="Le mie ricette">
                              {mine.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                            </optgroup>
                          )}
                          {other.length > 0 && (
                            <optgroup label="Altre">
                              {other.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                            </optgroup>
                          )}
                        </select>
                        {current && (
                          <Link to={`/ricette/${current.id}`} state={nav(alt ? total - veg : total, isWhole(day, s.key))} className="go" title="Apri la ricetta">↗</Link>
                        )}
                        {current && days.length > 1 && (
                          <RepeatMenu dish={current.name} onRepeat={(mode) => onRepeat(i, s.key, mode)} />
                        )}
                      </div>
                      {highlight && current?.flags.includes(highlight.flag) && <em className="evid-tag no-print">{highlight.label.toLowerCase()}</em>}
                      <span className="print-only">{dishName(day, s.key)}</span>
                      {(isPastaDish(current) || isPastaDish(alt)) && (
                        <label className="pasta-int no-print">
                          <input type="checkbox" checked={day[wholeKey(s.key)] === 'si'}
                            onChange={(e) => onChange(i, wholeKey(s.key), e.target.checked ? 'si' : null)} /> pasta integrale
                        </label>
                      )}
                      {veg > 0 && current && (() => {
                        if (!alt && days[i][vegKey(s.key)] === undefined) return null
                        return (
                          <div className="slot-row veg-alt">
                            <label htmlFor={`d${i}-${s.key}-veg`} title="Alternativa per i vegetariani">🌱</label>
                            <select id={`d${i}-${s.key}-veg`} aria-label={`${s.label}: alternativa vegetariana`} value={alt?.id ?? NONE}
                              onChange={(e) => onChange(i, vegKey(s.key), e.target.value || null)}>
                              <option value={NONE}>— nessuna alternativa</option>
                              {vegetarianOptions(s.category).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                              {(() => {
                                const own = vegetarianOptions(s.category, personals)
                                if (alt?.eliminata) own.push(alt)
                                return own.length > 0 && (
                                  <optgroup label="Le mie ricette">{own.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>
                                )
                              })()}
                            </select>
                            {alt && <Link to={`/ricette/${alt.id}`} state={nav(Math.min(veg, total), isWhole(day, s.key, alt))} className="go" title="Apri la ricetta">↗</Link>}
                            <span className="print-only">🌱 {alt && dishName(day, s.key, alt)}</span>
                          </div>
                        )
                      })()}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </section>
      ))}
    </div>
    )} />
  )
}
