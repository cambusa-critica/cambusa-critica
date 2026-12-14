import { Link } from 'react-router'
import { RECIPES } from '../lib/data'
import { TEMPLATES } from '../lib/menu'
import Icon from '../components/Icon'

const CARDS = [
  { to: '/crea', icon: 'crea', title: 'Crea un menù', text: 'Scegli branca, giorni e partecipanti: ti proponiamo un menù equilibrato, con valutazione e lista della spesa.' },
  { to: '/ricette', icon: 'ricette', title: 'Ricette', text: `${RECIPES.length} ricette da campo con dosi calcolate per il tuo gruppo.` },
  { to: '/modelli', icon: 'modelli', title: 'Menù modello', text: `${TEMPLATES.length} menù completi per campi estivi e invernali, con la lista della spesa già pronta.` },
  { to: '/strumenti', icon: 'strumenti', title: 'Strumenti', text: 'Frutta e verdura di stagione, consigli per una spesa critica e le raccomandazioni per una sana alimentazione.' },
]

export default function Home() {
  return (
    <>
      <section className="hero">
        <img src="./icon-192.png" alt="Logo Cambusa Critica" width={120} height={120} />
        <div>
          <h1>Cambusa Critica</h1>
          <p className="motto">Menù sani, menù etici: una sfida per capi e campi scout.</p>
        </div>
      </section>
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
