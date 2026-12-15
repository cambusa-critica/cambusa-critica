import { useState } from 'react'
import { Link } from 'react-router'
import { CATEGORIES, INGREDIENTS, MONTHS } from '../lib/data'
import { CONTACT, emptyProposal, mailtoLink, proposalText, UNITS, validate, type Proposal } from '../lib/proposta'
import type { Category } from '../lib/types'
import { useStored } from '../lib/useStored'
import { FOOD_GROUPS } from '../lib/valuta'

const UNIT_LABEL: Record<string, string> = { gr: 'g', ml: 'ml', unità: 'pezzi', spicchio: 'spicchi', bustina: 'bustine', qb: 'q.b.' }

export default function Proponi() {
  const [p, setP] = useStored<Proposal>('proposta', emptyProposal())
  const [tried, setTried] = useState(false)
  const [copied, setCopied] = useState(false)
  const set = (patch: Partial<Proposal>) => setP({ ...p, ...patch })
  const setIng = (i: number, patch: Partial<Proposal['ingredients'][number]>) =>
    set({ ingredients: p.ingredients.map((x, j) => (j === i ? { ...x, ...patch } : x)) })
  const errors = validate(p)

  const copy = async () => {
    await navigator.clipboard.writeText(proposalText(p))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <article className="text">
      <Link to="/ricette" className="back">← Ricette</Link>
      <h1>Proponi una ricetta</h1>
      <p>
        Hai una ricetta già sperimentata al campo, magari della tua regione? Compila il modulo: si aprirà una mail
        già pronta da inviare a <a href={`mailto:${CONTACT}`}>{CONTACT}</a>. Ogni proposta viene provata e
        rivista prima di entrare nell'app. Quello che scrivi resta salvato su questo dispositivo finché non lo cancelli.
      </p>

      <form className="panel form proposal" onSubmit={(e) => {
        e.preventDefault()
        setTried(true)
        if (errors.length === 0) window.location.href = mailtoLink(p)
      }}>
        <label className="wide">
          Nome della ricetta
          <input type="text" value={p.name} maxLength={80} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label>
          Categoria
          <select value={p.category} onChange={(e) => set({ category: e.target.value as Category })}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </label>
        <label>
          Dosi per quante persone?
          <input type="number" inputMode="numeric" min={1} max={200} value={p.servings}
            onChange={(e) => set({ servings: Math.max(0, Math.floor(Number(e.target.value)) || 0) })} />
        </label>

        <fieldset className="wide">
          <legend>Ingredienti</legend>
          <datalist id="ingredienti-noti">
            {INGREDIENTS.filter((i) => !i.tipo).map((i) => <option key={i.name} value={i.name} />)}
          </datalist>
          {p.ingredients.map((x, i) => (
            <div key={i} className="ing-row">
              <input type="text" list="ingredienti-noti" placeholder="Ingrediente" aria-label={`Ingrediente ${i + 1}`} value={x.name}
                onChange={(e) => setIng(i, { name: e.target.value })} />
              <input type="text" inputMode="decimal" placeholder="Quantità" aria-label={`Quantità ${i + 1}`} value={x.unit === 'qb' ? '' : x.dose}
                disabled={x.unit === 'qb'} onChange={(e) => setIng(i, { dose: e.target.value })} />
              <select aria-label={`Unità ${i + 1}`} value={x.unit} onChange={(e) => setIng(i, { unit: e.target.value })}>
                {UNITS.map((u) => <option key={u} value={u}>{UNIT_LABEL[u]}</option>)}
              </select>
              <button type="button" className="mini" aria-label={`Togli ingrediente ${i + 1}`}
                onClick={() => set({ ingredients: p.ingredients.filter((_, j) => j !== i) })}
                disabled={p.ingredients.length === 1}>✕</button>
            </div>
          ))}
          <button type="button" className="mini" onClick={() => set({ ingredients: [...p.ingredients, { name: '', dose: '', unit: 'gr' }] })}>
            + Aggiungi ingrediente
          </button>
        </fieldset>

        <label className="wide">
          Procedimento
          <textarea rows={6} value={p.recipe} onChange={(e) => set({ recipe: e.target.value })} />
        </label>
        <label>
          Tempo di preparazione (minuti)
          <input type="text" inputMode="numeric" value={p.time_min} onChange={(e) => set({ time_min: e.target.value.replace(/\D/g, '') })} />
        </label>
        <div className="checks">
          <label><input type="checkbox" checked={p.oven} onChange={(e) => set({ oven: e.target.checked })} /> Serve il forno o l'elettricità</label>
          <label><input type="checkbox" checked={p.route} onChange={(e) => set({ route: e.target.checked })} /> Adatta alla route</label>
        </div>

        <fieldset className="wide">
          <legend>Mesi in cui gli ingredienti sono di stagione</legend>
          <div className="chips">
            {MONTHS.map((m, i) => (
              <button key={m} type="button" className={p.months.includes(i + 1) ? 'chip on' : 'chip'} aria-pressed={p.months.includes(i + 1)}
                onClick={() => set({ months: p.months.includes(i + 1) ? p.months.filter((x) => x !== i + 1) : [...p.months, i + 1].sort((a, b) => a - b) })}>
                {m}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="wide">
          <legend>Cosa contiene</legend>
          <p className="muted small">Indica i gruppi alimentari presenti in quantità significativa: servono a dare il voto ai menù.</p>
          <div className="chips">
            {FOOD_GROUPS.map((f) => {
              const on = p.flags.includes(f.flag)
              return (
                <button key={f.flag} type="button" className={on ? 'chip on' : 'chip'} aria-pressed={on}
                  onClick={() => set({ flags: on ? p.flags.filter((x) => x !== f.flag) : [...p.flags, f.flag] })}>
                  {f.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="wide">
          Il tuo nome o il tuo gruppo (facoltativo)
          <input type="text" value={p.author} maxLength={80} onChange={(e) => set({ author: e.target.value })} />
        </label>
        <label className="wide">
          Note (facoltative)
          <textarea rows={2} value={p.notes} onChange={(e) => set({ notes: e.target.value })} />
        </label>

        {tried && errors.length > 0 && (
          <ul className="errors wide" role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        )}
        <div className="actions wide">
          <button type="submit" className="primary">Prepara la mail</button>
          <button type="button" className="mini" disabled={errors.length > 0} onClick={copy}>
            {copied ? 'Copiato!' : 'Copia il testo'}
          </button>
          <button type="button" className="mini" onClick={() => {
            if (confirm('Cancellare il modulo?')) { setP(emptyProposal()); setTried(false) }
          }}>Svuota</button>
        </div>
        <p className="muted small wide">
          Se la mail non si apre (per esempio su un computer senza programma di posta), usa "Copia il testo" e
          incollalo in una mail a {CONTACT}.
        </p>
      </form>
    </article>
  )
}
