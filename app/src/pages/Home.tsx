import { Link } from 'react-router'
import { RECIPES } from '../lib/data'
import { dayDate } from '../lib/genera'
import { TEMPLATES } from '../lib/menu'
import { loadMenus } from '../lib/mioMenu'
import Icon from '../components/Icon'

const CARDS = [
  { to: '/crea', icon: 'crea', title: 'Crea un menù', text: 'Scegli branca, giorni e partecipanti: ti proponiamo un menù equilibrato, con valutazione e lista della spesa.' },
  { to: '/ricette', icon: 'ricette', title: 'Ricette', text: `${RECIPES.length} ricette da campo con dosi calcolate per il tuo gruppo.` },
  { to: '/modelli', icon: 'modelli', title: 'Menù modello', text: `${TEMPLATES.length} menù completi per campi estivi e invernali, con la lista della spesa già pronta.` },
  { to: '/strumenti', icon: 'strumenti', title: 'Strumenti', text: 'Frutta e verdura di stagione, consigli per una spesa critica e le raccomandazioni per una sana alimentazione.' },
]

const fmt = (d: Date) => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })

export default function Home() {
  // gli ultimi menù modificati, per riprenderli subito
  const recent = loadMenus().sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 3)
  return (
    <>
      <section className="welcome">
        <div className="welcome-icons" aria-hidden="true">
          {['colazione', 'pranzo', 'merenda', 'cena'].map((n) => <span key={n}><Icon name={n} size={22} /></span>)}
        </div>
        <h1>Menù sani, menù etici: una sfida per capi e campi scout.</h1>
      </section>
      {recent.length > 0 && (
        <section className="panel recent">
          <div className="recent-head">
            <h2>I tuoi menù</h2>
            {loadMenus().length > recent.length && <Link to="/menu">Tutti →</Link>}
          </div>
          <ul className="dishes">
            {recent.map((m) => (
              <li key={m.id}>
                <Link className="dish" to={`/menu/${m.id}`}>
                  <span>
                    <strong>{m.name}</strong>
                    <span className="recent-meta">
                      {m.days.length} giorni · dal {fmt(dayDate(m.opts.start, 0))} · {m.opts.group.persone} persone
                    </span>
                  </span>
                  <span className="chev" aria-hidden="true">›</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="cards">
        {CARDS.map((c) => (
          <Link key={c.to} to={c.to} className="card">
            <h2>
              <span className="card-icon"><Icon name={c.icon} size={26} /></span>
              {c.title}
            </h2>
            <p>{c.text}</p>
          </Link>
        ))}
      </section>
    </>
  )
}
