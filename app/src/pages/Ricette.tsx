import { useMemo } from 'react'
import { Link } from 'react-router'
import { CATEGORIES, fridgeIngredients, RECIPES } from '../lib/data'
import { ALLERGENS, isVegetarian, labelIngredients, recipeAllergens, uncheckedIngredients } from '../lib/dieta'
import AvvisoCeliaci from '../components/AvvisoCeliaci'
import Icon from '../components/Icon'
import type { Category, Recipe } from '../lib/types'
import { usePersonals } from '../lib/usePersonals'
import { useStored } from '../lib/useStored'

interface Filters {
  q: string
  category: Category | ''
  noOven: boolean
  noFridge: boolean
  route: boolean
  seasonNow: boolean
  veg: boolean
  /** solo le ricette personali */
  mie: boolean
  /** allergeni da escludere */
  senza: string[]
}

const EXCLUDABLE = ['glutine', 'latte', 'uova', 'pesce', 'frutta_guscio', 'sedano', 'sesamo']

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/**
 * Le icone accanto a una ricetta: solo quello che serve (forno, frigo). Non la stagione, che dipende dal mese, né
 * route e vegetariana, che comparirebbero su troppe ricette: per quelle ci sono i filtri.
 */
function marks(r: Recipe): { icon: string; text: string }[] {
  return [
    ...(r.ele === 1 ? [{ icon: 'forno', text: 'Serve il forno' }] : []),
    ...(fridgeIngredients(r).length > 0 ? [{ icon: 'frigo', text: 'Ingredienti da frigo' }] : []),
  ]
}

export default function Ricette() {
  const [f, setF] = useStored<Filters>('filtri-ricette', {
    q: '', category: '', noOven: false, noFridge: false, route: false, seasonNow: false, veg: false, mie: false, senza: [],
  })
  const month = new Date().getMonth() + 1
  const mine = usePersonals()
  const onlyMine = f.mie && mine.length > 0 // il filtro sparisce con l'ultima ricetta personale

  const list = useMemo(() => {
    const q = norm(f.q.trim())
    return [...mine, ...(onlyMine ? [] : RECIPES)].filter(
      (r) =>
        (!f.category || r.category === f.category) &&
        (!f.noOven || r.ele !== 1) &&
        (!f.noFridge || fridgeIngredients(r).length === 0) &&
        (!f.route || r.route === 1) &&
        (!f.seasonNow || r.months_fresh.includes(month)) &&
        (!f.veg || isVegetarian(r)) &&
        // delle aggiunte scritte a mano non si conoscono gli allergeni: con un allergene da evitare la ricetta non si mostra
        (f.senza.length === 0 || (uncheckedIngredients(r).length === 0 && !recipeAllergens(r).some((a) => f.senza.includes(a)))) &&
        (!q || norm(r.name).includes(q) || r.ingredients.some((i) => norm(i.name).includes(q))),
    ).sort((a, b) => a.name.localeCompare(b.name, 'it'))
  }, [f, month, mine, onlyMine])

  const set = (patch: Partial<Filters>) => setF({ ...f, ...patch })

  return (
    <section>
      <div className="title-row">
        <h1>Ricette</h1>
        <div className="actions">
          <Link className="mini" to="/scrivi"><Icon name="modifica" size={16} />Scrivi una ricetta tua</Link>
          <Link className="mini" to="/proponi"><Icon name="crea" size={16} />Proponi una ricetta</Link>
        </div>
      </div>
      <div className="filters">
        <input
          type="search"
          placeholder="Cerca per nome o ingrediente…"
          value={f.q}
          onChange={(e) => set({ q: e.target.value })}
          aria-label="Cerca ricetta"
        />
        <div className="chips" role="group" aria-label="Categoria">
          <button className={f.category === '' ? 'chip on' : 'chip'} onClick={() => set({ category: '' })}>
            Tutte
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              className={f.category === c.id ? 'chip on' : 'chip'}
              onClick={() => set({ category: c.id })}
            >
              {c.plural}
            </button>
          ))}
        </div>
        <div className="toggles">
          <label><input type="checkbox" checked={f.noOven} onChange={(e) => set({ noOven: e.target.checked })} /> <Icon name="forno" size={18} /> Senza forno</label>
          <label><input type="checkbox" checked={f.noFridge} onChange={(e) => set({ noFridge: e.target.checked })} /> <Icon name="frigo" size={18} /> Senza frigo</label>
          <label><input type="checkbox" checked={f.route} onChange={(e) => set({ route: e.target.checked })} /> <Icon name="sentiero" size={18} /> Adatte alla route</label>
          <label><input type="checkbox" checked={f.seasonNow} onChange={(e) => set({ seasonNow: e.target.checked })} /> <Icon name="stagione" size={18} /> Di stagione ora</label>
          <label><input type="checkbox" checked={f.veg} onChange={(e) => set({ veg: e.target.checked })} /> <Icon name="vegetariana" size={18} /> Vegetariane</label>
          {mine.length > 0 && (
            <label><input type="checkbox" checked={f.mie} onChange={(e) => set({ mie: e.target.checked })} /> <Icon name="modifica" size={18} /> Solo le mie</label>
          )}
        </div>
        <div className="chips" role="group" aria-label="Senza allergeni">
          <span className="chips-label">Senza:</span>
          {EXCLUDABLE.map((a) => (
            <button key={a} className={f.senza.includes(a) ? 'chip on' : 'chip'} aria-pressed={f.senza.includes(a)}
              onClick={() => set({ senza: f.senza.includes(a) ? f.senza.filter((x) => x !== a) : [...f.senza, a] })}>
              {ALLERGENS[a]}
            </button>
          ))}
        </div>
      </div>
      {f.senza.includes('glutine') && <AvvisoCeliaci />}
      {f.senza.length > 0 && !f.senza.includes('glutine') && (
        <p className="muted small">Il filtro guarda solo gli ingredienti scritti nelle ricette: non è una garanzia per chi è allergico.
          Controlla sempre le etichette. <Link to="/info?vai=allergie">Leggi le avvertenze</Link></p>
      )}
      <p className="muted">{list.length} ricette</p>
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <Link to={`/ricette/${r.id}`} state={{ back: 'Ricette' }}>
              <span className="name">{r.name}{r.mia && <em className="mia-tag">mia</em>}</span>
              <span className="ric-icone">
                {marks(r).map((x) => (
                  <span key={x.icon} title={x.text}><Icon name={x.icon} size={19} /><span className="sr-only">{x.text}</span></span>
                ))}
              </span>
              <span className="meta">
                {CATEGORIES.find((c) => c.id === r.category)?.label}
                {r.time_min > 0 && ` · ${r.time_min} min`}
                {f.senza.length > 0 && labelIngredients(r).length > 0 && ` · controlla l'etichetta: ${labelIngredients(r).join(', ')}`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
