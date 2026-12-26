import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { CATEGORIES, fridgeIngredients, ingredientOf, MONTHS, recipeCost } from '../lib/data'
import { ALLERGENS, isVegetarian, labelIngredients, noKnownGluten, recipeAllergens, uncheckedIngredients, vegAlternative } from '../lib/dieta'
import { BRANCA_LABEL, recipeById, SLOTS } from '../lib/menu'
import { loadMenus } from '../lib/mioMenu'
import { euro } from '../lib/spesa'
import { formatDose, normalizeGroup, totalDose } from '../lib/dosi'
import { formatKcal, formatKg, recipeKcalFor, recipeWeight } from '../lib/nutrizione'
import AvvisoCeliaci from '../components/AvvisoCeliaci'
import GroupForm from '../components/GroupForm'
import Icon from '../components/Icon'
import { wholeRecipe } from '../lib/integrale'
import { personalById, removePersonal, restorePersonal, isUsed } from '../lib/personali'
import { emptyProposal, fromPersonal, type Proposal } from '../lib/proposta'
import type { RecipeNav } from '../lib/ricettaNav'
import type { Group } from '../lib/types'
import { usePersonals } from '../lib/usePersonals'
import { readStored, useStored } from '../lib/useStored'

export default function Ricetta() {
  const { id } = useParams()
  const nav = useLocation().state as RecipeNav | null
  usePersonals() // una ricetta personale può cambiare mentre la si guarda
  const [, setProposal] = useStored<Proposal>('proposta', emptyProposal())
  const plain = recipeById(id)
  // aperta da un menù con la pasta integrale: ingredienti, kcal e costo di quella
  const r = plain && nav?.integrale ? wholeRecipe(plain) : plain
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
  const [statsInfo, setStatsInfo] = useStored<boolean>('ricetta-dettagli', false)

  if (!r) {
    return (
      <section className="panel">
        <h1>Ricetta non trovata</h1>
        <Link to="/ricette">← Torna alle ricette</Link>
      </section>
    )
  }

  const allergens = recipeAllergens(r)
  const unchecked = uncheckedIngredients(r)
  const label = labelIngredients(r).filter((x) => !unchecked.some((u) => u.toLowerCase() === x))
  const mine = r.mia ? personalById(r.id) : undefined
  const fridge = fridgeIngredients(r)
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
      <p className="meta">{CATEGORIES.find((c) => c.id === r.category)?.label}{r.mia && ' · ricetta mia'}</p>
      {mine && (mine.eliminata ? (
        <div className="nota-scarti">
          <p>Hai eliminato questa ricetta: resta qui perché un tuo menù la usa ancora.</p>
          <button className="mini" onClick={() => restorePersonal(mine.id)}><Icon name="rigenera" size={16} />Ripristina</button>
        </div>
      ) : (
        <div className="actions mia-azioni">
          <Link className="mini" to={`/scrivi/${mine.id}`}><Icon name="modifica" size={16} />Modifica</Link>
          <button className="mini" onClick={() => {
            const old = readStored<Proposal>('proposta', emptyProposal())
            if ((old.name.trim() || old.recipe.trim()) && old.name !== mine.name
              && !confirm('In «Proponi una ricetta» hai già iniziato a scrivere: sostituire con questa ricetta?')) return
            setProposal(fromPersonal(mine, BRANCA_LABEL[mine.branca]))
            navigate('/proponi')
          }}><Icon name="condividi" size={16} />Proponila a Cambusa Critica</button>
          <button className="mini danger" onClick={() => {
            const used = isUsed(mine.id)
            if (!confirm(used
              ? `Eliminare «${mine.name}» dalle tue ricette? I menù che la usano continueranno a mostrarla.`
              : `Eliminare «${mine.name}»? Non si può annullare.`)) return
            removePersonal(mine.id)
            if (!used) navigate('/ricette', { replace: true })
          }}><Icon name="elimina" size={16} />Elimina</button>
        </div>
      ))}
      {(() => {
        const w = people > 0 ? recipeWeight(r, g, share) : { kg: 0, acqua: 0 }
        const kcalP = people > 0 && r.ingredients.length > 0 ? recipeKcalFor(r, g) : 0
        const h = Math.floor(r.time_min / 60), min = r.time_min % 60
        const ore = h > 0 ? `${h}h${String(min).padStart(2, '0')}` : `${min} min`
        // in una riga: tempo, kcal e peso; toccandola si leggono il significato e i dati in più (acqua, costo)
        const items: { icon: string; value: string; text: string }[] = [
          ...(r.time_min > 0 ? [{ icon: 'tempo', value: ore, text: 'tempo di preparazione' }] : []),
          ...(kcalP > 0 ? [{ icon: 'fuoco', value: formatKcal(kcalP), text: 'a testa, con le dosi di questo gruppo' }] : []),
          ...(w.kg > 0 ? [{ icon: 'zaino', value: formatKg(w.kg), text: 'peso degli ingredienti da portare (utile in route)' }] : []),
        ]
        const extra: { icon: string; value: string; text: string }[] = [
          ...(w.acqua > 0 ? [{ icon: 'acqua', value: `${(Math.round(w.acqua * 10) / 10).toLocaleString('it-IT')} l`, text: "d'acqua per cucinare (da avere o da portare)" }] : []),
          ...(recipeCost(r) > 0 ? [{ icon: 'euro', value: euro(recipeCost(r)), text: 'a testa: stima indicativa, i prezzi veri li troverai al supermercato' }] : []),
        ]
        if (items.length === 0) return null
        return (
          <div className="stats-box">
            <button className="stats" aria-expanded={statsInfo} onClick={() => setStatsInfo(!statsInfo)}
              aria-label="In breve: tocca per i dettagli">
              {items.map((x) => (
                <span key={x.icon} className="stat"><Icon name={x.icon} size={19} /><strong>{x.value}</strong></span>
              ))}
              <span className="stats-info" aria-hidden="true"><Icon name="info" size={18} /></span>
            </button>
            {statsInfo && (
              <ul className="stats-dettagli">
                {[...items, ...extra].map((x) => (
                  <li key={x.icon}><Icon name={x.icon} size={17} /><span><strong>{x.value}</strong> {x.text}</span></li>
                ))}
              </ul>
            )}
          </div>
        )
      })()}

      <div className="diet-tags">
        {r.ele === 1 && <span className="tag"><Icon name="forno" size={15} /> Serve il forno</span>}
        {fridge.length > 0 && <span className="tag"><Icon name="frigo" size={15} /> Da frigo: {fridge.join(', ')}</span>}
        {r.route === 1 && <span className="tag">{r.solo_route ? 'Pensata per la route' : 'Adatta alla route'}</span>}
        {veg && <span className="tag ok">Vegetariana</span>}
        {noKnownGluten(r) && label.length === 0 && <span className="tag">Ingredienti che non dovrebbero contenere glutine</span>}
        {allergens.length > 0 && (
          <span className="tag warn">Contiene: {allergens.map((a) => ALLERGENS[a]).join(', ')}</span>
        )}
        {unchecked.length > 0 && <span className="tag warn">Allergeni non controllati (vedi l'etichetta): {unchecked.join(', ')}</span>}
        {label.length > 0 && (
          <span className="tag warn">Celiaci e allergici: controlla l'etichetta di {label.join(', ')}</span>
        )}
      </div>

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
          {celiaci > 0 && !noKnownGluten(r) && (
            <p className="muted small">
              Per i celiaci servono almeno pentole e utensili separati, e prodotti con la scritta «senza glutine».
            </p>
          )}
          {celiaci > 0 && <AvvisoCeliaci />}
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
