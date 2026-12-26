import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Icon from '../components/Icon'
import { CHOOSABLE, SECTIONS, UNITS } from '../lib/data'
import { monthsOf, seasonal } from '../lib/gruppi'
import { BRANCA_LABEL } from '../lib/menu'
import { loadMenus } from '../lib/mioMenu'
import { formatKcal } from '../lib/nutrizione'
import { draftErrors, emptyDraft, emptyRow, fromDraft, isUsed, listed, MY_CATEGORIES, personalById, savePersonal, similar, toDraft, toRecipe, tooRich,
  type Draft, type DraftRow } from '../lib/personali'
import type { Branca, Category } from '../lib/types'
import { useStored } from '../lib/useStored'
import { FOOD_GROUPS } from '../lib/valuta'
import { UNIT_LABEL } from './Proponi'

const MONTH_NAMES = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

/** «Scrivi una ricetta»: una ricetta personale, nuova o da modificare. */
export default function Scrivi() {
  const { id } = useParams()
  const mine = personalById(id)
  if (id && !mine) {
    return (
      <section className="panel">
        <h1>Ricetta non trovata</h1>
        <Link to="/ricette">← Torna alle ricette</Link>
      </section>
    )
  }
  // la ricetta nuova si ritrova com'era se si lascia la pagina; una modifica riparte sempre da quella salvata
  return id && mine ? <EditForm key={id} id={id} initial={toDraft(mine)} /> : <NewForm />
}

function NewForm() {
  const [d, setD] = useStored<Draft>('bozza-ricetta', emptyDraft())
  return <Form d={d} setD={setD} />
}

function EditForm({ id, initial }: { id: string; initial: Draft }) {
  const [d, setD] = useState(initial)
  return <Form id={id} d={d} setD={setD} />
}

function Form({ id, d, setD }: { id?: string; d: Draft; setD: (d: Draft) => void }) {
  const navigate = useNavigate()
  const [tried, setTried] = useState(false)
  const [failed, setFailed] = useState(false)
  /** riga in cui si sta scrivendo: l'avviso «non è nell'elenco» aspetta che si finisca */
  const [active, setActive] = useState(-1)
  const set = (patch: Partial<Draft>) => setD({ ...d, ...patch })
  const setRow = (n: number, patch: Partial<DraftRow>) => set({ ingredients: d.ingredients.map((x, j) => (j === n ? { ...x, ...patch } : x)) })
  const errors = draftErrors(d)
  const used = !!id && isUsed(id)
  const preview = errors.length === 0 ? toRecipe(fromDraft(d, 'mia-anteprima')) : undefined
  const rich = preview && tooRich(preview)
  // la stagione si vede anche prima di aver scritto tutte le quantità
  const known = d.ingredients.flatMap((i) => { const ing = !i.extra && listed(i.name); return ing ? [{ name: ing.name, dose: 0, unit: 'qb' }] : [] })
  const months = monthsOf(known)

  const save = () => {
    setTried(true)
    if (errors.length > 0) return
    if (used) {
      const names = loadMenus().filter((m) => JSON.stringify(m.days).includes(id!)).map((m) => `«${m.name}»`)
      if (names.length > 0 && !confirm(`Questa ricetta è in ${names.join(', ')}: cambierà anche lì, dosi e spesa comprese. Salvare?`)) return
    }
    try {
      const saved = savePersonal(d, id)
      if (!id) setD(emptyDraft())
      navigate(`/ricette/${saved}`, { replace: true })
    } catch { setFailed(true) }
  }

  const fields = (x: DraftRow, n: number) => (
    <div className="ing-row">
      <input type="text" list={x.extra ? undefined : 'ingredienti-elenco'} maxLength={80} placeholder={x.extra ? 'Cosa comprare' : 'Ingrediente'}
        aria-label={`Ingrediente ${n + 1}`} value={x.name} onFocus={() => setActive(n)} onBlur={() => setActive(-1)}
        onChange={(e) => setRow(n, { name: e.target.value })} />
      <input type="text" inputMode="decimal" maxLength={8} placeholder="Quantità" aria-label={`Quantità ${n + 1}`} disabled={x.unit === 'qb'}
        value={x.unit === 'qb' ? '' : x.dose} onChange={(e) => setRow(n, { dose: e.target.value })} />
      <select aria-label={`Unità ${n + 1}`} value={x.unit} onChange={(e) => setRow(n, { unit: e.target.value })}>
        {UNITS.map((u) => <option key={u} value={u}>{UNIT_LABEL[u]}</option>)}
      </select>
      <button type="button" className="mini" aria-label={`Togli ingrediente ${n + 1}`} disabled={d.ingredients.length === 1}
        onClick={() => set({ ingredients: d.ingredients.filter((_, j) => j !== n) })}>✕</button>
    </div>
  )

  return (
    <article className="text">
      <Link to={id ? `/ricette/${id}` : '/ricette'} className="back">← {id ? d.name || 'Ricetta' : 'Ricette'}</Link>
      <h1>{id ? 'Modifica la tua ricetta' : 'Scrivi una ricetta tua'}</h1>
      <p>
        Resta su questo dispositivo e la puoi mettere nei tuoi menù, con le dosi per ogni gruppo e la spesa. «Crea un menù» non la
        propone da solo: la scegli tu, premendo Modifica nel menù.
      </p>

      <form className="panel form proposal" noValidate onSubmit={(e) => { e.preventDefault(); save() }}>
        <label className="wide">
          Nome della ricetta
          <input type="text" value={d.name} maxLength={80} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label>
          Categoria
          <select value={d.category} disabled={used} onChange={(e) => set({ category: e.target.value as Category })}>
            {MY_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
          {used && <small>Non si cambia: la ricetta è già in un menù.</small>}
        </label>
        <label>
          Tempo di preparazione (minuti)
          <input type="text" inputMode="numeric" maxLength={4} value={d.time_min} onChange={(e) => set({ time_min: e.target.value.replace(/\D/g, '') })} />
        </label>
        <label>
          Dosi per quante persone?
          <input type="text" inputMode="numeric" maxLength={3} value={d.servings} onChange={(e) => set({ servings: e.target.value.replace(/\D/g, '') })} />
        </label>
        <label>
          Di quale branca?
          <select value={d.branca} onChange={(e) => set({ branca: e.target.value as Branca })}>
            {(Object.keys(BRANCA_LABEL) as Branca[]).map((b) => <option key={b} value={b}>{BRANCA_LABEL[b]}</option>)}
          </select>
        </label>

        <fieldset className="wide">
          <legend>Ingredienti</legend>
          <p className="muted small">Scegli dall'elenco: così l'app sa calcolare kcal, costo, allergeni e voto.</p>
          <datalist id="ingredienti-elenco">{CHOOSABLE.map((i) => <option key={i.name} value={i.name} />)}</datalist>
          {d.ingredients.map((x, n) => !x.extra && (
            <div key={n}>
              {fields(x, n)}
              {x.name.trim().length > 2 && active !== n && !listed(x.name) && (
                <div className="ing-note">
                  <p>«{x.name.trim()}» non è nell'elenco.{similar(x.name).length > 0 && ' Forse cercavi:'}</p>
                  <div className="actions">
                    {similar(x.name).map((s) => <button key={s} type="button" className="mini" onClick={() => setRow(n, { name: s })}>{s}</button>)}
                    <button type="button" className="mini" onClick={() => setRow(n, { extra: true })}>Mettilo tra le aggiunte alla spesa</button>
                  </div>
                </div>
              )}
            </div>
          ))}
          <button type="button" className="mini" onClick={() => set({ ingredients: [...d.ingredients, emptyRow()] })}>
            <Icon name="crea" size={16} />Aggiungi ingrediente
          </button>
        </fieldset>

        <fieldset className="wide">
          <legend>Aggiunte alla spesa</legend>
          <p className="muted small">
            Quello che manca dall'elenco. Finisce solo nella lista della spesa: non conta per voto, kcal e costo, e l'app non ne
            conosce gli allergeni.
          </p>
          {d.ingredients.map((x, n) => x.extra && (
            <div key={n} className="ing-extra">
              {fields(x, n)}
              <div className="ing-extra-info">
                <label>Reparto
                  <select value={x.reparto} onChange={(e) => setRow(n, { reparto: e.target.value })}>
                    {SECTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label>Contiene carne o pesce?
                  <select value={x.carnePesce === null ? '' : x.carnePesce ? 'si' : 'no'}
                    onChange={(e) => setRow(n, { carnePesce: e.target.value === '' ? null : e.target.value === 'si' })}>
                    <option value="">Non lo so</option><option value="no">No</option><option value="si">Sì</option>
                  </select>
                </label>
              </div>
            </div>
          ))}
          <button type="button" className="mini" onClick={() => set({ ingredients: [...d.ingredients, { ...emptyRow(), extra: true }] })}>
            <Icon name="crea" size={16} />Aggiungi alla spesa
          </button>
        </fieldset>

        <label className="wide">
          Procedimento
          <textarea rows={6} maxLength={20000} value={d.recipe} onChange={(e) => set({ recipe: e.target.value })} />
        </label>
        <div className="checks wide">
          <label><input type="checkbox" checked={d.oven} onChange={(e) => set({ oven: e.target.checked })} /> Serve il forno</label>
          <label><input type="checkbox" checked={d.route} onChange={(e) => set({ route: e.target.checked })} /> Adatta alla route</label>
          {(months.length < 12 || d.allYear) && (
            <label><input type="checkbox" checked={d.allYear} onChange={(e) => set({ allYear: e.target.checked })} /> Uso prodotti surgelati o in conserva: va bene tutto l'anno</label>
          )}
        </div>

        <div className="wide ricavati" aria-live="polite">
          {months.length < 12 && !d.allYear && (months.length > 0
            ? <p><strong>Di stagione:</strong> {months.map((m) => MONTH_NAMES[m - 1]).join(', ')}.</p>
            : <p className="attenzione"><strong>Mai di stagione insieme:</strong> {seasonal(known).join(', ')}. Puoi usarla lo stesso, ma nel voto risulta fuori stagione.</p>)}
          {preview && (
            <p><strong>Nel voto conta come:</strong>{' '}
              {preview.flags.length > 0 ? preview.flags.map((f) => FOOD_GROUPS.find((g) => g.flag === f)?.label.toLowerCase() ?? f).join(', ') : 'niente in quantità sufficiente'}.</p>
          )}
          {rich && (
            <p className="attenzione">
              <strong>Porzioni abbondanti:</strong> circa {formatKcal(rich.kcal)} per un lupetto o una coccinella, più di quasi tutte le nostre
              ricette di questa categoria. Controlla le quantità e per quante persone sono. Puoi salvarla lo stesso.
            </p>
          )}
        </div>

        {tried && errors.length > 0 && <ul className="errors wide" role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
        {failed && <p className="errors wide" role="alert">La ricetta non è stata salvata: la memoria di questo dispositivo è piena.</p>}
        <div className="actions wide">
          <button type="submit" className="primary">Salva la ricetta</button>
          {id
            ? <Link className="mini" to={`/ricette/${id}`}>Annulla</Link>
            : <button type="button" className="mini" onClick={() => { if (confirm('Cancellare quello che hai scritto?')) { setD(emptyDraft()); setTried(false) } }}>Svuota</button>}
        </div>
      </form>
    </article>
  )
}
