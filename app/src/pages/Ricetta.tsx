import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { CATEGORIES, ingredientOf, MONTHS, RECIPES, recipeCost } from '../lib/data'
import { ALLERGENS, isGlutenFree, isVegetarian, recipeAllergens, vegAlternative } from '../lib/dieta'
import { BRANCA_LABEL, SLOTS } from '../lib/menu'
import { loadMenus } from '../lib/mioMenu'
import { euro } from '../lib/spesa'
import { formatDose, normalizeGroup, totalDose } from '../lib/dosi'
import { formatKcal, formatKg, recipeKcalFor, recipeWeight } from '../lib/nutrizione'
import GroupForm from '../components/GroupForm'
import Icon from '../components/Icon'
import type { RecipeNav } from '../lib/ricettaNav'
import type { Group } from '../lib/types'
import { useStored } from '../lib/useStored'

export default function Ricetta() {
  const { id } = useParams()
  const r = RECIPES.find((x) => x.id === id)
  const nav = useLocation().state as RecipeNav | null
  const navigate = useNavigate()
  // consultazione: dosi per il gruppo dell'ultimo menù su cui hai lavorato (o per uno di esempio),
  // finché non scegli un altro gruppo con «Ricalcola dosi»
  const last = loadMenus().sort((a, b) => b.updated.localeCompare(a.updated))[0]
  const [custom, setCustom] = useStored<Group | null>('gruppo-ricette', null)
  const [editing, setEditing] = useState(false)
  useEffect(() => setEditing(false), [id])
  // aperta da un menù: dosi per il gruppo di quel menù, come nella sua lista della spesa
  const fromMenu = !!nav?.group
  const g = normalizeGroup(nav?.group ?? custom ?? last?.opts.group ?? { branca: 'eg', persone: 20, activity: 1 })
  const [info, setInfo] = useState(false)

  if (!r) {
    return (
      <section className="panel">
        <h1>Ricetta non trovata</h1>
        <Link to="/ricette">← Torna alle ricette</Link>
      </section>
    )
  }

  const allergens = recipeAllergens(r)
  const veg = isVegetarian(r)
  const total = g.persone
  // per i vegetariani si propone un'altra ricetta: qui le dosi sono per gli altri
  // (dal menù arriva già il numero giusto di persone, e l'alternativa è indicata lì)
  const vegAlt = nav?.people === undefined && !veg && (g.vegetariani ?? 0) > 0
    ? vegAlternative([{ [SLOTS.find((s) => s.category === r.category)!.key]: r.id }], 0, SLOTS.find((s) => s.category === r.category)!.key)
    : undefined
  const people = nav?.people ?? (vegAlt ? total - (g.vegetariani ?? 0) : total)
  const share = total > 0 ? people / total : 0
  const celiaci = Math.min(people, g.celiaci ?? 0)

  return (
    <article>
      {nav?.back
        ? <button className="back linklike" onClick={() => navigate(-1)}>← {nav.back}</button>
        : <Link to="/ricette" className="back">← Ricette</Link>}
      <h1>{r.name}</h1>
      <p className="meta">{CATEGORIES.find((c) => c.id === r.category)?.label}</p>
      <div className="diet-tags">
        {r.ele === 1 && <span className="tag">Serve il forno</span>}
        {r.route === 1 && <span className="tag">Adatta alla route</span>}
        {veg && <span className="tag ok">Vegetariana</span>}
        {isGlutenFree(r) && <span className="tag ok">Senza glutine</span>}
        {allergens.length > 0 && (
          <span className="tag warn">Contiene: {allergens.map((a) => ALLERGENS[a]).join(', ')}</span>
        )}
      </div>

      {(() => {
        const w = people > 0 ? recipeWeight(r, g, share) : { kg: 0, acqua: 0 }
        const kcalP = people > 0 && r.ingredients.length > 0 ? recipeKcalFor(r, g) : 0
        // [icona, valore, unità breve, spiegazione per i lettori di schermo]
        const items: [string, string, string, string][] = [
          ...(r.time_min > 0 ? [['tempo', `${r.time_min}`, 'min', 'di preparazione'] as [string, string, string, string]] : []),
          ...(kcalP > 0 ? [['fuoco', formatKcal(kcalP).replace(' kcal', ''), 'kcal', 'a testa'] as [string, string, string, string]] : []),
          ...(w.kg > 0 ? [['zaino', formatKg(w.kg).replace(' kg', ''), 'kg', 'di ingredienti'] as [string, string, string, string]] : []),
          ...(w.acqua > 0 ? [['acqua', (Math.round(w.acqua * 10) / 10).toLocaleString('it-IT'), 'l', "d'acqua per cucinare"] as [string, string, string, string]] : []),
          ...(recipeCost(r) > 0 ? [['euro', euro(recipeCost(r)).replace(/\s*€/, ''), 'a testa', 'euro, circa'] as [string, string, string, string]] : []),
        ]
        return (
          <ul className="stats" aria-label="In breve">
            {items.map(([icon, value, unit, label]) => (
              <li key={icon} title={`${value} ${unit} ${label}`}>
                <Icon name={icon} size={19} />
                <strong>{value}</strong> <small>{unit}</small>
                <span className="sr-only"> {label}</span>
              </li>
            ))}
          </ul>
        )
      })()}

      <div className="grid2">
        <section className="panel">
          <div className="ing-head first">
            <h3>Ingredienti per {people} {people === 1 ? 'persona' : 'persone'}</h3>
            {fromMenu && (
              <button className="info-btn" aria-expanded={info} aria-label="Da dove vengono queste dosi"
                title="Da dove vengono queste dosi" onClick={() => setInfo(!info)}>
                <Icon name="info" size={18} />
              </button>
            )}
          </div>
          {!fromMenu && (
            <div className="dosi-per">
              <p className="muted small">
                {BRANCA_LABEL[g.branca]}{(g.vegetariani ?? 0) > 0 && `, ${g.vegetariani} vegetariani`}{(g.celiaci ?? 0) > 0 && `, ${g.celiaci} celiaci`}
                {' · '}{custom ? 'gruppo scelto da te' : last ? `come in «${last.name}»` : 'gruppo di esempio'}
                {' · '}<button className="linklike" aria-expanded={editing} onClick={() => setEditing(!editing)}>
                  {editing ? 'chiudi' : 'Ricalcola dosi'}
                </button>
              </p>
              {editing && (
                <div className="dosi-form">
                  <GroupForm value={g} onChange={setCustom} />
                  {custom && (
                    <button className="linklike small" onClick={() => setCustom(null)}>
                      {last ? `Usa il gruppo di «${last.name}»` : 'Torna al gruppo di esempio'}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
          {fromMenu && info && (
            <p className="muted info-note">
              Dosi per il gruppo di «{nav!.menu}»: {total} {BRANCA_LABEL[g.branca]}
              {people !== total && `, di cui ${people} mangiano questo piatto`}. Sono le stesse della lista
              della spesa; per cambiarle modifica il gruppo nel menù.
            </p>
          )}
          {r.ingredients.length === 0 ? (
            <p className="muted">Nessun ingrediente da acquistare.</p>
          ) : (
            <table className="ingredients">
              <tbody>
                {r.ingredients.flatMap((i) => {
                  const dose = people > 0 ? totalDose(i.dose, i.unit, i.name, g) * share : 0
                  const sg = ingredientOf(i.name)?.senza_glutine
                  const sgDose = sg && celiaci > 0 ? (dose * celiaci) / people : 0
                  const rows = [
                    <tr key={i.name}>
                      <td>{i.name}</td>
                      <td className="qty">{people > 0 ? formatDose(dose - sgDose, i.unit) : '–'}</td>
                    </tr>,
                  ]
                  if (sgDose > 0) rows.push(
                    <tr key={`${i.name}-sg`} className="sub">
                      <td>↳ {sg} <span className="muted">(per {celiaci} {celiaci === 1 ? 'celiaco' : 'celiaci'})</span></td>
                      <td className="qty">{formatDose(sgDose, i.unit)}</td>
                    </tr>,
                  )
                  return rows
                })}
              </tbody>
            </table>
          )}
          {vegAlt && (
            <p className="diet-note">
              🌱 Per i {g.vegetariani} vegetariani: <Link to={`/ricette/${vegAlt.id}`} state={{ back: r.name } satisfies RecipeNav}>{vegAlt.name}</Link>
            </p>
          )}
          {celiaci > 0 && !isGlutenFree(r) && (
            <p className="muted small">
              Per i celiaci: cuoci le loro porzioni in pentole separate e usa prodotti con la spiga barrata.
            </p>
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
          {r.nota_stagione && <p className="muted small">{r.nota_stagione}</p>}
        </section>
      </div>
    </article>
  )
}
