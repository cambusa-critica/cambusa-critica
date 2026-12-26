import { Link } from 'react-router'
import { vegAlternative, type VegFilter } from '../lib/dieta'
import { dishName, isWhole } from '../lib/integrale'
import { markedDays, MEALS, recipeById, SLOTS, type MenuDay } from '../lib/menu'
import type { RecipeNav } from '../lib/ricettaNav'
import type { Group } from '../lib/types'
import DayKcal from './DayKcal'
import DaysView from './DaysView'
import Icon from './Icon'

/** Menu giorno per giorno: una scheda per giorno con colazione, pranzo, merenda e cena. */
export default function MenuTable({ name, group, days, vegOk, dayLabel, dayShort, today, storageId, highlight, jump }: {
  /** gruppo alimentare da evidenziare nei piatti («Mostra nel menù») */
  highlight?: { flag: string; label: string }
  jump?: { day: number; key: number }
  /** nome del menù e gruppo: la ricetta aperta da qui ne usa le dosi e ha "Torna al menù" */
  name: string
  group: Group
  days: MenuDay[]
  vegOk?: VegFilter
  /** titolo della scheda del giorno (predefinito "Giorno N") e etichetta breve per la striscia ("GN") */
  dayLabel?: (i: number) => string
  dayShort?: (i: number) => string
  /** indice del giorno di oggi, se il campo è in corso */
  today?: number
  /** per ricordare il giorno scelto (predefinito: il nome) */
  storageId?: string
}) {
  const veg = group.vegetariani ?? 0
  const vegetarians = veg > 0
  const nav = (people: number, integrale: boolean): RecipeNav => ({ back: 'Torna al menù', menu: name, group, people, integrale })
  return (
    <DaysView id={storageId ?? name} count={days.length} short={dayShort ?? ((i) => `G${i + 1}`)} today={today}
      marked={highlight ? markedDays(days, highlight.flag) : undefined} jump={jump} render={(show) => (
      <div className="days">
        {days.map((day, i) => show(i) && (
          <section key={i} id={`giorno-${i}`} className={`day panel${i === today ? ' today' : ''}`}>
            <div className="day-head">
              <h3>{dayLabel ? dayLabel(i) : `Giorno ${i + 1}`}</h3>
              <DayKcal day={day} group={group} />
            </div>
            {MEALS.map((m) => {
              const dishes = SLOTS.filter((s) => s.meal === m.id)
                .map((s) => ({ s, r: recipeById(day[s.key]) }))
                .filter((x) => x.r)
              if (dishes.length === 0) return null
              return (
                <div key={m.id} className="meal">
                  <h4><Icon name={m.id} size={16} /> {m.label}</h4>
                  <ul className="dishes">
                    {dishes.map(({ s, r }) => {
                      const alt = vegetarians ? vegAlternative(days, i, s.key, vegOk) : undefined
                      return (
                        <li key={s.key} className={highlight && r!.flags.includes(highlight.flag) ? 'evid' : undefined}>
                          <Link className="dish" to={`/ricette/${r!.id}`} state={nav(alt ? group.persone - veg : group.persone, isWhole(day, s.key))}>
                            <span>{dishName(day, s.key)}{r!.mia && <em className="mia-tag">mia</em>}{highlight && r!.flags.includes(highlight.flag) && <em className="evid-tag">{highlight.label.toLowerCase()}</em>}</span>
                            <span className="chev" aria-hidden="true">›</span>
                          </Link>
                          {alt && (
                            <Link className="dish veg" to={`/ricette/${alt.id}`} state={nav(Math.min(veg, group.persone), isWhole(day, s.key, alt))}
                              title="Alternativa per i vegetariani">
                              <span>🌱 {dishName(day, s.key, alt)}{alt.mia && <em className="mia-tag">mia</em>}</span><span className="chev" aria-hidden="true">›</span>
                            </Link>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )
            })}
          </section>
        ))}
      </div>
    )} />
  )
}
