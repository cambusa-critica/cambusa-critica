import { Link } from 'react-router'

export const TOOLS = [
  { to: '/strumenti/stagione', title: 'Frutta e verdura di stagione', text: 'Il calendario mese per mese, per scegliere i prodotti giusti per il periodo del campo.' },
  { to: '/strumenti/mangiare-sano', title: 'Mangiare sano', text: 'Cibo sano e scoutismo, le raccomandazioni del WCRF e del Codice europeo contro il cancro, e come valutiamo i menù.' },
  { to: '/strumenti/spesa-critica', title: 'Spesa critica', text: 'Consumo critico, commercio equo, come leggere le etichette e riconoscere il cibo spazzatura.' },
]

export default function Strumenti() {
  return (
    <>
      <h1>Strumenti</h1>
      <section className="cards">
        {TOOLS.map((t) => (
          <Link key={t.to} to={t.to} className="card">
            <h2>{t.title}</h2>
            <p>{t.text}</p>
          </Link>
        ))}
      </section>
    </>
  )
}
