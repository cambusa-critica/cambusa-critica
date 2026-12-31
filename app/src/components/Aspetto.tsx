import { useState } from 'react'
import { readTema, setTema, type Tema } from '../lib/tema'

const SCELTE: [Tema, string][] = [['chiaro', 'Chiaro'], ['scuro', 'Scuro'], ['auto', 'Automatico']]

/** Scelta dell'aspetto chiaro o scuro. */
export default function Aspetto() {
  const [tema, scegli] = useState(readTema)
  return (
    <>
      <div className="chips" role="group" aria-label="Aspetto dell'app">
        {SCELTE.map(([t, nome]) => (
          <button key={t} className={`chip${tema === t ? ' on' : ''}`} aria-pressed={tema === t} onClick={() => { setTema(t); scegli(t) }}>{nome}</button>
        ))}
      </div>
      <p className="muted small">«Automatico» segue il telefono o il computer. Le stampe sono sempre chiare.</p>
    </>
  )
}
