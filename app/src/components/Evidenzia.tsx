import { Link } from 'react-router'
import { CATEGORIES, RECIPES } from '../lib/data'
import type { Recipe } from '../lib/types'
import type { MenuDay } from '../lib/menu'
import { evaluate, type Criterion } from '../lib/valuta'

/** Categorie in cui cercare ricette da suggerire, nell'ordine in cui proporle. */
const ORDER = ['secondo', 'piatto_unico', 'primo', 'contorno', 'frutta', 'merenda', 'colazione']

/** Fino a 4 ricette del menù con il gruppo alimentare che manca, di categorie diverse quando si può. */
export function suggest(flag: string, ok: (r: Recipe) => boolean = () => true): Recipe[] {
  // per gli integrali il modo più semplice è il pane
  const order = flag === 'CEREALI' ? ['pane', 'colazione', 'piatto_unico', 'primo'] : ORDER
  const fit = RECIPES.filter((r) => r.flags.includes(flag) && r.ingredients.length > 0 && order.includes(r.category) && ok(r))
    .sort((a, b) => order.indexOf(a.category) - order.indexOf(b.category) || a.name.localeCompare(b.name, 'it'))
  const out: Recipe[] = []
  for (const c of order) { const r = fit.find((x) => x.category === c); if (r) out.push(r) }
  for (const r of fit) if (out.length < 4 && !out.includes(r)) out.push(r)
  return out.slice(0, 4)
}

/** Il criterio da evidenziare, ricalcolato sul menù di adesso (le modifiche possono averlo già sistemato). */
export function highlighted(days: MenuDay[], flag: string | null): Criterion | undefined {
  return flag ? evaluate(days)?.criteria.find((c) => c.flag === flag) : undefined
}

/**
 * Riquadro sopra il menù dopo «Mostra nel menù» nella valutazione: con "troppo" i piatti sono evidenziati nel
 * menù; con "troppo poco" suggerisce qualche ricetta da inserire.
 */
export default function Evidenzia({ c, editing, modello, ok, onClose }: {
  c: Criterion
  /** menù modello: per cambiare i piatti si personalizza */
  modello?: boolean
  /** il menù è in modifica (altrimenti si invita a premere Modifica) */
  editing?: boolean
  /** ricette adatte al menù, per i suggerimenti */
  ok?: (r: Recipe) => boolean
  onClose: () => void
}) {
  const label = c.label.toLowerCase()
  const cat = (r: Recipe) => CATEGORIES.find((x) => x.id === r.category)?.label.toLowerCase()
  const start = modello ? 'premi «Personalizza per il tuo gruppo» e' : 'premi «Modifica» e'
  const how = editing ? 'cambiali nei menu a tendina dei pasti' : `${start} cambiali nei pasti`
  return (
    <div id="evidenzia" className="evidenzia no-print" role="status">
      {!c.problem ? (
        <p>✓ Fatto: ora <strong>{label}</strong> va bene.</p>
      ) : c.problem === 'troppo' ? (
        <p>
          In arancione i piatti con <strong>{label}</strong>: {c.count} {c.unit === 'giorni' ? (c.count === 1 ? 'giorno' : 'giorni') : (c.count === 1 ? 'volta' : 'volte')},
          consigliato {c.goal}. Per migliorare il voto {how} con altri piatti.
        </p>
      ) : (
        <p>
          Per avere più <strong>{label}</strong> (consigliato {c.goal}) puoi mettere per esempio:{' '}
          {suggest(c.flag, ok).map((r, i, a) => (
            <span key={r.id}><Link to={`/ricette/${r.id}`}>{r.name}</Link> <span className="muted">({cat(r)})</span>{i < a.length - 1 ? ', ' : ''}</span>
          ))}. {editing ? `Sceglile nei menu a tendina dei pasti${c.flag === 'CEREALI' ? ', o metti la spunta «pasta integrale» sotto un piatto di pasta' : ''}.` : `${start[0].toUpperCase()}${start.slice(1)} sceglile nei pasti.`}
        </p>
      )}
      <button className="linklike" onClick={onClose}>{c.problem ? 'Chiudi' : 'Ok'}</button>
    </div>
  )
}
