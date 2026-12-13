import { useMemo } from 'react'
import { Link } from 'react-router'
import { CATEGORIES, RECIPES } from '../lib/data'
import type { Category } from '../lib/types'
import { useStored } from '../lib/useStored'

interface Filters {
  q: string
  category: Category | ''
  noOven: boolean
  route: boolean
  seasonNow: boolean
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export default function Ricette() {
  const [f, setF] = useStored<Filters>('filtri-ricette', {
    q: '', category: '', noOven: false, route: false, seasonNow: false,
  })
  const month = new Date().getMonth() + 1

  const list = useMemo(() => {
    const q = norm(f.q.trim())
    return RECIPES.filter(
      (r) =>
        (!f.category || r.category === f.category) &&
        (!f.noOven || r.ele !== 1) &&
        (!f.route || r.route === 1) &&
        (!f.seasonNow || r.months_fresh.includes(month)) &&
        (!q || norm(r.name).includes(q) || r.ingredients.some((i) => norm(i.name).includes(q))),
    ).sort((a, b) => a.name.localeCompare(b.name, 'it'))
  }, [f, month])

  const set = (patch: Partial<Filters>) => setF({ ...f, ...patch })

  return (
    <section>
      <h1>Ricette</h1>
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
          <label><input type="checkbox" checked={f.noOven} onChange={(e) => set({ noOven: e.target.checked })} /> Senza forno/elettricità</label>
          <label><input type="checkbox" checked={f.route} onChange={(e) => set({ route: e.target.checked })} /> Adatte alla route</label>
          <label><input type="checkbox" checked={f.seasonNow} onChange={(e) => set({ seasonNow: e.target.checked })} /> Di stagione ora</label>
        </div>
      </div>
      <p className="muted">{list.length} ricette</p>
      <ul className="recipe-list">
        {list.map((r) => (
          <li key={r.id}>
            <Link to={`/ricette/${r.id}`}>
              <span className="name">{r.name}</span>
              <span className="meta">
                {CATEGORIES.find((c) => c.id === r.category)?.label}
                {r.time_min > 0 && ` · ${r.time_min} min`}
                {r.ele === 1 && ' · forno/elettricità'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
