import { Link, useParams } from 'react-router'
import { CATEGORIES, kcalOf, MONTHS, RECIPES } from '../lib/data'
import { formatDose, totalDose } from '../lib/dosi'
import GroupForm from '../components/GroupForm'
import type { Group } from '../lib/types'
import { useStored } from '../lib/useStored'

export default function Ricetta() {
  const { id } = useParams()
  const r = RECIPES.find((x) => x.id === id)
  const [g, setG] = useStored<Group>('gruppo', { branca: 'eg', male: 10, female: 10, activity: 1 })

  if (!r) {
    return (
      <section className="panel">
        <h1>Ricetta non trovata</h1>
        <Link to="/ricette">← Torna alle ricette</Link>
      </section>
    )
  }

  const people = g.male + g.female

  // kcal a porzione (dose di base), solo per ingredienti in grammi o ml con valore noto
  const kcal = r.ingredients.reduce((sum, i) => {
    const k = kcalOf(i.name)
    return (i.unit === 'gr' || i.unit === 'ml') && k !== undefined ? sum + (i.dose * k) / 100 : sum
  }, 0)

  return (
    <article>
      <Link to="/ricette" className="back">← Ricette</Link>
      <h1>{r.name}</h1>
      <p className="meta">
        {CATEGORIES.find((c) => c.id === r.category)?.label}
        {r.time_min > 0 && ` · ${r.time_min} min di preparazione`}
        {kcal > 0 && ` · circa ${Math.round(kcal)} kcal a porzione (L/C)`}
        {r.ele === 1 && ' · serve forno/elettricità'}
        {r.route === 1 && ' · adatta alla route'}
      </p>

      <div className="grid2">
        <section className="panel">
          <h2>Per il tuo gruppo</h2>
          <GroupForm value={g} onChange={setG} />

          <h3>Ingredienti per {people} {people === 1 ? 'persona' : 'persone'}</h3>
          {r.ingredients.length === 0 ? (
            <p className="muted">Nessun ingrediente da acquistare.</p>
          ) : (
            <table className="ingredients">
              <tbody>
                {r.ingredients.map((i) => (
                  <tr key={i.name}>
                    <td>{i.name}</td>
                    <td className="qty">{people > 0 ? formatDose(totalDose(i.dose, i.unit, i.name, g), i.unit) : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="panel">
          <h2>Preparazione</h2>
          <p className="prose">{r.recipe || 'Nessuna indicazione.'}</p>
          <h3>Stagionalità</h3>
          <div className="months" aria-label="Mesi in cui è di stagione">
            {MONTHS.map((m, i) => (
              <span key={m} className={r.months_fresh.includes(i + 1) ? 'm on' : 'm'}>{m}</span>
            ))}
          </div>
        </section>
      </div>
    </article>
  )
}
