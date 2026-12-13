import { Link, useParams } from 'react-router'
import { CATEGORIES, kcalOf, MONTHS, RECIPES } from '../lib/data'
import { formatDose, totalDose } from '../lib/dosi'
import type { Branca, Group } from '../lib/types'
import { useStored } from '../lib/useStored'

const BRANCHE: { id: Branca; label: string }[] = [
  { id: 'lc', label: 'L/C (8-11 anni)' },
  { id: 'eg', label: 'E/G (12-16 anni)' },
  { id: 'rs', label: 'R/S (16-21 anni)' },
  { id: 'coca', label: 'Co.Ca. (adulti)' },
]

const ACTIVITIES = ['Sedentaria', 'Campo scout', 'Route (di cammino)']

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

  const set = (patch: Partial<Group>) => {
    const next = { ...g, ...patch }
    if (next.branca !== 'rs' && next.activity === 2) next.activity = 1
    setG(next)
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
          <div className="form">
            <label>
              Branca
              <select value={g.branca} onChange={(e) => set({ branca: e.target.value as Branca })}>
                {BRANCHE.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
              </select>
            </label>
            <label>
              Maschi
              <input type="number" min={0} max={500} value={g.male}
                onChange={(e) => set({ male: Math.max(0, Number(e.target.value) || 0) })} />
            </label>
            <label>
              Femmine
              <input type="number" min={0} max={500} value={g.female}
                onChange={(e) => set({ female: Math.max(0, Number(e.target.value) || 0) })} />
            </label>
            <label>
              Attività
              <select value={g.activity} onChange={(e) => set({ activity: Number(e.target.value) as Group['activity'] })}>
                {ACTIVITIES.map((a, i) => (i < 2 || g.branca === 'rs') && <option key={a} value={i}>{a}</option>)}
              </select>
            </label>
          </div>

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
