import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { dayDate } from '../lib/genera'
import { editKey, importMenu, newId, shareOrDownload } from '../lib/mioMenu'
import { isNative } from '../lib/native'
import { isIosBrowser } from '../lib/installa'
import { addPersonals } from '../lib/personali'
import { useMenus } from '../lib/useMenus'
import { evaluate } from '../lib/valuta'
import BrancaIcon from '../components/BrancaIcon'
import Icon from '../components/Icon'

const fmt = (d: Date) => d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })

export default function MieiMenu() {
  const [list, setList] = useMenus()
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const importa = async (file: File) => {
    try {
      const { menu, missing, ricette } = importMenu(await file.text())
      addPersonals(ricette)
      const now = new Date().toISOString()
      const id = newId()
      setList((all) => [{ ...menu, id, created: now, updated: now }, ...all])
      if (missing.length) {
        setMsg({ ok: false, text: `Menù importato, ma questi piatti non esistono più e sono stati tolti: ${missing.join(', ')}.` })
      } else navigate(`/menu/${id}`)
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message })
    }
  }

  return (
    <section>
      <div className="title-row">
        <h1>I miei menù</h1>
        <div className="actions">
          <Link className="primary" to="/crea">Crea un menù</Link>
          <button className="mini" onClick={() => input.current?.click()}><Icon name="importa" size={16} />Importa da file</button>
          <input ref={input} type="file" accept=".json,application/json,application/octet-stream,text/plain" hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) importa(f); e.target.value = '' }} />
        </div>
      </div>
      <p className="muted">I menù restano salvati su questo dispositivo. Per passarli a un altro capo o su un altro
        dispositivo usa <strong>Codice QR</strong>, oppure <strong>Esporta</strong> e poi <strong>Importa da file</strong>.</p>
      {!isNative && list.length > 0 && isIosBrowser() && (
        <p className="nota-scarti">
          <span><strong>Su iPhone e iPad</strong> Safari può cancellare i menù se non usi Cambusa Critica per 7 giorni. Per
            tenerli al sicuro aggiungila alla schermata Home (pulsante Condividi → «Aggiungi alla schermata Home») e
            poi importa lì i menù che hai esportato da qui.</span>
        </p>
      )}
      {msg && <p className={msg.ok ? 'nota ok' : 'error'} role="alert">{msg.text}</p>}

      {list.length === 0 ? (
        <section className="panel">
          <p>Non hai ancora nessun menù. <Link to="/crea">Creane uno</Link> oppure parti da un{' '}
            <Link to="/modelli">menù modello</Link>.</p>
        </section>
      ) : (
        <ul className="menu-list">
          {list.map((m) => {
            const score = evaluate(m.days, (i) => dayDate(m.opts.start, i).getMonth() + 1)?.score
            const people = m.opts.group.persone
            return (
              <li key={m.id} className="panel">
                <Link to={`/menu/${m.id}`} className="menu-open">
                  <h2 className="with-icon"><BrancaIcon branca={m.opts.group.branca} size={40} />{m.name}</h2>
                  <p className="meta">
                    {fmt(dayDate(m.opts.start, 0))} → {fmt(dayDate(m.opts.start, m.days.length - 1))} ·{' '}
                    {m.days.length} giorni · {people} persone
                  </p>
                </Link>
                {score !== undefined && <span className={`voto-mini ${score >= 90 ? 'top' : score >= 80 ? 'ok' : 'low'}`}>{score}</span>}
                <div className="actions">
                  <Link className="mini" to={`/menu/${m.id}/passa`}><Icon name="qr" size={16} />Codice QR</Link>
                  <button className="mini" onClick={() => shareOrDownload(m)}><Icon name="esporta" size={16} />Esporta</button>
                  <button className="mini" onClick={() => {
                    const now = new Date().toISOString()
                    setList((all) => [{ ...m, id: newId(), name: `${m.name} (copia)`, created: now, updated: now }, ...all])
                  }}><Icon name="duplica" size={16} />Duplica</button>
                  <button className="mini danger" onClick={() => {
                    if (confirm(`Eliminare il menù "${m.name}"? Non si può annullare.`)) {
                      setList((all) => all.filter((x) => x.id !== m.id))
                      localStorage.removeItem(`cc:${editKey(m.id)}`)
                    }
                  }}><Icon name="elimina" size={16} />Elimina</button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
