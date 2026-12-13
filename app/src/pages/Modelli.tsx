import { Link } from 'react-router'
import { BRANCA_LABEL, TEMPLATES } from '../lib/menu'

export default function Modelli() {
  return (
    <section>
      <h1>Menù modello</h1>
      <p className="muted">
        Menù completi già pronti: scegline uno, indica quanti siete e ottieni subito il menù giorno per giorno e la
        lista della spesa.
      </p>
      <div className="cards">
        {TEMPLATES.map((t) => (
          <Link key={t.id} to={`/modelli/${t.id}`} className="card">
            <h2>{t.nome}</h2>
            <p className="tags">
              <span className="badge">{BRANCA_LABEL[t.branca]}</span>
              <span className="badge soft">{t.durata} giorni</span>
              {t.stagione && <span className="badge soft">{t.stagione}</span>}
            </p>
            <p>{t.descrizione}</p>
            <p className="meta">a cura di {t.autore}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}
