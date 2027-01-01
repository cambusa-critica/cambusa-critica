import { useState } from 'react'
import type { MenuDay } from '../lib/menu'
import { evaluate, explain } from '../lib/valuta'
import Icon from './Icon'

interface Props {
  days: MenuDay[]
  /** «Mostra nel menù»: evidenzia nel menù i piatti del criterio (o suggerisce cosa aggiungere) */
  onShow?: (flag: string) => void
  notes?: { ok: boolean; text: string }[]
  /** mese di ogni giorno, se le date del campo sono note: attiva la penalità per i piatti fuori stagione */
  monthOf?: (day: number) => number
}

/** Valutazione in una riga con il voto, che si apre al tocco: così in cima alla pagina resta il menù. */
export default function Valutazione(p: Props) {
  const score = evaluate(p.days, p.monthOf)?.score
  return (
    <details className="dettagli no-print">
      <summary>
        Valutazione del menù
        {score !== undefined && <span className={`voto-mini small ${score >= 90 ? 'top' : score >= 80 ? 'ok' : 'low'}`}>{score}/100</span>}
      </summary>
      <Pagella {...p} />
    </details>
  )
}

/** Pagella del menù: punteggio su 100 e dettaglio dei 12 criteri della 3.1. */
function Pagella({ days, notes = [], monthOf, onShow }: Props) {
  const [open, setOpen] = useState<string | null>(null)
  const e = evaluate(days, monthOf)
  if (!e) return <section className="panel"><h2>Valutazione</h2><p className="muted">Servono almeno due giorni con dei piatti per valutare il menù.</p></section>
  const level = e.score >= 90 ? 'top' : e.score >= 80 ? 'ok' : 'low'
  return (
    <section className="panel valutazione">
      <div className={`voto ${level}`}>
        <span className="num">{e.score}</span>
        <span className="den">/100</span>
      </div>
      <div>
        <h2>{level === 'top' ? 'Ottimo menù!' : level === 'ok' ? 'Buon menù' : 'Si può migliorare'}</h2>
        <ul className="criteri">
          {e.criteria.map((c) => (
            <li key={c.flag} className={c.score === c.max ? 'pieno' : c.score === 0 ? 'zero' : 'parziale'}>
              {c.problem ? (
                // breve commento ("troppo", "troppo poco"); la spiegazione completa con ⓘ
                <button className="lbl" aria-expanded={open === c.flag} onClick={() => setOpen(open === c.flag ? null : c.flag)}>
                  {c.label} <span className="giudizio">{c.problem === 'poco' ? 'troppo poco' : 'troppo'}</span>
                  <Icon name="info" size={15} />
                </button>
              ) : <span className="lbl">{c.label}</span>}
              <span className="bar"><span style={{ width: `${(c.score / c.max) * 100}%` }} /></span>
              <span className="pts">{c.score}/{c.max}</span>
              {open === c.flag && (
                <span className="perche">
                  {explain(c, days.length)}
                  {onShow && (
                    <>{' '}<button className="linklike mostra" onClick={() => onShow(c.flag)}>
                      {c.problem === 'troppo' ? 'Mostra nel menù' : 'Cosa posso aggiungere?'} ›
                    </button></>
                  )}
                </span>
              )}
            </li>
          ))}
          {e.season && e.season.points > 0 && (
            <li className="malus" title={`Fuori stagione anche contando un mese di tolleranza: ${[...new Set(e.season.dishes)].join(', ')}`}>
              <span className="lbl">Fuori stagione</span>
              <span className="bar" />
              <span className="pts">−{e.season.points}</span>
            </li>
          )}
        </ul>
        {notes.map((n) => <p key={n.text} className={n.ok ? 'nota ok' : 'nota no'}>{n.ok ? '✓' : '!'} {n.text}</p>)}
      </div>
    </section>
  )
}
