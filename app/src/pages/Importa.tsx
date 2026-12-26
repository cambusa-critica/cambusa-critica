import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { dayDate } from '../lib/genera'
import { BRANCA_LABEL } from '../lib/menu'
import { addMenu, type ImportResult } from '../lib/mioMenu'
import { isNative } from '../lib/native'
import { androidLink, decodeMenu } from '../lib/passaggio'
import { addPersonals } from '../lib/personali'

const fmt = (d: Date) => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })

/** Pagina aperta dal codice QR o dal link di un menù: mostra che menù è e lo salva solo se lo si chiede. */
export default function Importa() {
  const { dati = '' } = useParams()
  const navigate = useNavigate()
  const [res, setRes] = useState<{ dati: string; ok?: ImportResult; error?: string }>()
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    decodeMenu(dati).then((ok) => { if (current) setRes({ dati, ok }) }, (e: Error) => { if (current) setRes({ dati, error: e.message }) })
    return () => { current = false }
  }, [dati])

  if (res?.dati !== dati) return <section className="panel"><h1>Importa un menù</h1><p>Lettura del menù ricevuto…</p></section>
  if (!res.ok) {
    return (
      <section className="panel">
        <h1>Importa un menù</h1>
        <p className="error" role="alert">{res.error}</p>
        <p><Link to="/menu">Vai ai tuoi menù</Link></p>
      </section>
    )
  }
  const { menu, missing, ricette } = res.ok
  const g = menu.opts.group
  const inAndroidBrowser = !isNative && /Android/i.test(navigator.userAgent)
  const salva = () => {
    try {
      addPersonals(ricette)
      navigate(`/menu/${addMenu(menu)}`, { replace: true })
    } catch { setError('La memoria del dispositivo è piena: il menù non è stato salvato.') }
  }

  return (
    <section className="panel">
      <h1>Importa questo menù</h1>
      <h2>{menu.name}</h2>
      <p className="meta">
        {fmt(dayDate(menu.opts.start, 0))} → {fmt(dayDate(menu.opts.start, menu.days.length - 1))} · {menu.days.length} giorni ·{' '}
        {BRANCA_LABEL[g.branca]}, {g.persone} persone
      </p>
      {ricette.length > 0 && <p>Con il menù si salvano anche le sue ricette personali: {ricette.map((r) => r.name).join(', ')}.</p>}
      {missing.length > 0 && <p className="nota no">Questi piatti qui non ci sono e resteranno vuoti: {missing.join(', ')}.</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="actions importa-azioni">
        {inAndroidBrowser && <a className="primary" href={androidLink(dati)}>Apri nell'app</a>}
        <button className={inAndroidBrowser ? 'mini' : 'primary'} onClick={salva}>
          {inAndroidBrowser ? 'Salva in questo browser' : 'Salva nei miei menù'}
        </button>
      </div>
      {inAndroidBrowser && <p className="muted small">Per aprirlo nell'app serve la versione 4.1 o successiva. Se si apre Google Play, installa o aggiorna
        l'app e poi torna qui.</p>}
    </section>
  )
}
