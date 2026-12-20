import { useEffect, useReducer, useState } from 'react'
import { Link } from 'react-router'
import { RECIPES } from '../lib/data'
import { dayDate } from '../lib/genera'
import { TEMPLATES } from '../lib/menu'
import { loadMenus, MENUS_CHANGED } from '../lib/mioMenu'
import Icon from '../components/Icon'
import SulTelefono from '../components/SulTelefono'
import { isNative } from '../lib/native'
import { useStored } from '../lib/useStored'

/** Le quattro sezioni: titolo e una riga brevissima; la spiegazione più lunga è nella guida (ⓘ Come funziona). */
const CARDS = [
  { to: '/crea', icon: 'crea', title: 'Crea un menù', short: 'in pochi secondi',
    text: 'scegli branca, giorni e partecipanti: ti proponiamo un menù equilibrato, con valutazione e lista della spesa. Poi puoi cambiare ogni piatto.' },
  { to: '/modelli', icon: 'modelli', title: 'Menù modello', short: `${TEMPLATES.length} campi già pronti`,
    text: `${TEMPLATES.length} menù completi per campi estivi e invernali, con la lista della spesa già pronta.` },
  { to: '/ricette', icon: 'ricette', title: 'Ricette', short: `${RECIPES.length} ricette da campo`,
    text: `${RECIPES.length} ricette da campo, con le dosi calcolate per il tuo gruppo.` },
  { to: '/strumenti', icon: 'strumenti', title: 'Strumenti', short: 'stagioni e spesa critica',
    text: 'frutta e verdura di stagione, consigli per una spesa critica e le raccomandazioni per mangiare sano.' },
]

const fmt = (d: Date) => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })

export default function Home() {
  // gli ultimi menù modificati, per riprenderli subito
  const all = loadMenus()
  const recent = [...all].sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 3)
  // la guida è aperta la prima volta (finché non si chiude) e poi si riapre con ⓘ
  const [guida, setGuida] = useStored<boolean>('guida-home', all.length === 0)
  const [telefono, setTelefono] = useState(false)
  // i menù possono arrivare dopo l'apertura della home (importazione dalla 3.1 al primo avvio): si mostrano
  // subito e la guida, aperta perché l'elenco era vuoto, si chiude
  const [, refresh] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const onChange = () => { if (all.length === 0 && loadMenus().length > 0) setGuida(false); refresh() }
    window.addEventListener(MENUS_CHANGED, onChange)
    return () => window.removeEventListener(MENUS_CHANGED, onChange)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <h1 className="sr-only">Cambusa Critica: menù sani, menù etici per capi e campi scout</h1>
      {recent.length > 0 && (
        <section className="panel recent">
          <div className="recent-head">
            <h2>I tuoi menù</h2>
            {all.length > recent.length && <Link to="/menu">Tutti →</Link>}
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
      <nav className="tiles" aria-label="Sezioni">
        {CARDS.map((c) => (
          <Link key={c.to} to={c.to} className="tile">
            <span className="tile-icon"><Icon name={c.icon} size={26} /></span>
            <strong>{c.title}</strong>
            <small>{c.short}</small>
          </Link>
        ))}
      </nav>
      <div className="guida">
        <button className="guida-btn" aria-expanded={guida} onClick={() => setGuida(!guida)}>
          <Icon name="info" size={18} /> Come funziona
        </button>
        {guida && (
          <div className="guida-testo">
            <ul>
              {CARDS.map((c) => <li key={c.to}><strong>{c.title}</strong>: {c.text}</li>)}
            </ul>
            <p className="muted small">
              I menù che crei restano salvati su questo dispositivo, in «I miei menù». Le icone in basso
              ti portano da una sezione all'altra.
            </p>
            <button className="mini" onClick={() => setGuida(false)}>Ho capito</button>
          </div>
        )}
      </div>
      {!isNative && (
        <div className="guida">
          <button className="guida-btn" aria-expanded={telefono} onClick={() => setTelefono(!telefono)}>
            <Icon name="zaino" size={18} /> Sul telefono e senza rete
          </button>
          {telefono && <div className="guida-testo"><SulTelefono /></div>}
        </div>
      )}
    </>
  )
}
