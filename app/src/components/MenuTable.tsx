import { Link } from 'react-router'
import { vegAlternative, type VegFilter } from '../lib/dieta'
import { MEALS, recipeById, SLOTS, type MenuDay } from '../lib/menu'
import type { RecipeNav } from '../lib/ricettaNav'
import type { Group } from '../lib/types'
import DayKcal from './DayKcal'

/** Menu giorno per giorno: una scheda per giorno con colazione, pranzo, merenda e cena. */
export default function MenuTable({ name, group, days, vegOk }: {
  /** nome del menù e gruppo: la ricetta aperta da qui ne usa le dosi e ha "Torna al menù" */
  name: string
  group: Group
  days: MenuDay[]
  vegOk?: VegFilter
}) {
  const veg = group.vegetariani ?? 0
  const vegetarians = veg > 0
  const nav = (people: number): RecipeNav => ({ back: 'Torna al menù', menu: name, group, people })
  return (
    <div className="days">
      {days.map((day, i) => (
        <section key={i} className="day panel">
          <div className="day-head">
            <h3>Giorno {i + 1}</h3>
            <DayKcal day={day} group={group} />
          </div>
          {MEALS.map((m) => {
            const dishes = SLOTS.filter((s) => s.meal === m.id)
              .map((s) => ({ s, r: recipeById(day[s.key]) }))
              .filter((x) => x.r)
            if (dishes.length === 0) return null
            return (
              <div key={m.id} className="meal">
                <h4>{m.label}</h4>
                <ul>
                  {dishes.map(({ s, r }) => {
                    const alt = vegetarians ? vegAlternative(days, i, s.key, vegOk) : undefined
                    return (
                      <li key={s.key}>
                        <Link to={`/ricette/${r!.id}`} state={nav(alt ? group.persone - veg : group.persone)}>{r!.name}</Link>
                        {alt && (
                          <span className="veg-alt-line">
                            🌱 <Link to={`/ricette/${alt.id}`} state={nav(Math.min(veg, group.persone))}>{alt.name}</Link>
                          </span>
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
  )
}
