import type { MenuDay } from '../lib/menu'
import { evaluate } from '../lib/valuta'

/** Pagella del menù: punteggio su 100 e dettaglio dei 12 criteri della 3.1. */
export default function Valutazione({ days, notes = [] }: { days: MenuDay[]; notes?: { ok: boolean; text: string }[] }) {
  const e = evaluate(days)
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
            <li key={c.flag} className={c.score === c.max ? 'pieno' : c.score === 0 ? 'zero' : 'parziale'}
              title={`${c.weekly.toLocaleString('it-IT', { maximumFractionDigits: 1 })} volte a settimana`}>
              <span className="lbl">{c.label}</span>
              <span className="bar"><span style={{ width: `${(c.score / c.max) * 100}%` }} /></span>
              <span className="pts">{c.score}/{c.max}</span>
            </li>
          ))}
        </ul>
        {notes.map((n) => <p key={n.text} className={n.ok ? 'nota ok' : 'nota no'}>{n.ok ? '✓' : '!'} {n.text}</p>)}
      </div>
    </section>
  )
}
