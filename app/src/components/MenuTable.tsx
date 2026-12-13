import { Link } from 'react-router'
import { vegAlternative, type VegFilter } from '../lib/dieta'
import { MEALS, recipeById, SLOTS, type MenuDay } from '../lib/menu'

/** Menu giorno per giorno: una scheda per giorno con colazione, pranzo, merenda e cena. */
export default function MenuTable({ days, vegetarians = false, vegOk }: { days: MenuDay[]; vegetarians?: boolean; vegOk?: VegFilter }) {
  return (
    <div className="days">
      {days.map((day, i) => (
        <section key={i} className="day panel">
          <h3>Giorno {i + 1}</h3>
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
                        <Link to={`/ricette/${r!.id}`}>{r!.name}</Link>
                        {alt && (
                          <span className="veg-alt-line">
                            🌱 <Link to={`/ricette/${alt.id}`}>{alt.name}</Link>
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
