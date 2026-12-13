import { Link } from 'react-router'
import { MEALS, recipeById, SLOTS, type MenuDay } from '../lib/menu'

/** Menu giorno per giorno: una scheda per giorno con colazione, pranzo, merenda e cena. */
export default function MenuTable({ days }: { days: MenuDay[] }) {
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
                  {dishes.map(({ s, r }) => (
                    <li key={s.key}>
                      <Link to={`/ricette/${r!.id}`}>{r!.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </section>
      ))}
    </div>
  )
}
