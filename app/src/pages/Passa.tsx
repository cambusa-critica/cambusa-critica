import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import Icon from '../components/Icon'
import { isNative, nativeShareText } from '../lib/native'
import { shareOrDownload } from '../lib/mioMenu'
import { encodeMenu, menuLink, qrPath } from '../lib/passaggio'
import { useMenus } from '../lib/useMenus'

/** Passa un menù salvato a un altro dispositivo: codice QR da inquadrare, o lo stesso link da mandare. */
export default function Passa() {
  const { id } = useParams()
  const [list] = useMenus()
  const m = list.find((x) => x.id === id)
  const [link, setLink] = useState<string | null>()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!m) return
    let current = true
    encodeMenu(m).then((data) => { if (current) setLink(menuLink(data)) }, () => { if (current) setLink(null) })
    return () => { current = false }
  }, [m])

  if (!m) {
    return (
      <section className="panel">
        <h1>Menù non trovato</h1>
        <p>Forse è stato eliminato. <Link to="/menu">Torna ai tuoi menù</Link>.</p>
      </section>
    )
  }
  const qr = link ? qrPath(link) : null
  const canShare = isNative || 'share' in navigator
  const share = () => (isNative ? nativeShareText(link!, m.name) : navigator.share({ title: m.name, url: link! })).catch(() => {})

  return (
    <article className="passa">
      <p><Link to={`/menu/${m.id}`}>← Torna al menù</Link></p>
      <h1>Passa il menù a un altro dispositivo</h1>
      <p className="meta">{m.name} · {m.days.length} giorni</p>
      {link === null && (
        <p className="error" role="alert">Questo browser è troppo vecchio per creare il codice: usa il file del menù, qui sotto.</p>
      )}
      <div className="grid2">
        <section className="panel">
          <h2>Inquadra il codice</h2>
          {qr && (
            <svg className="qr" viewBox={`0 0 ${qr.size} ${qr.size}`} shapeRendering="crispEdges" role="img" aria-label="Codice QR del menù">
              <rect width={qr.size} height={qr.size} fill="#fff" />
              <path d={qr.path} fill="#000" />
            </svg>
          )}
          {link && !qr && <p className="nota no">Il menù è troppo grande per un codice QR (succede con molte ricette personali): manda il link o il file.</p>}
          {qr && (
            <ol>
              <li>Con l'altro telefono o tablet apri la fotocamera e inquadra il codice.</li>
              <li>Tocca il link che compare: serve la connessione a internet.</li>
              <li>Salva il menù nell'app o nel browser.</li>
            </ol>
          )}
        </section>
        <section className="panel">
          <h2>Oppure manda il link</h2>
          <p>Per passare il menù <strong>dal telefono al computer</strong>, o a chi non è lì con te: manda il link in un messaggio
            o in una e-mail e aprilo sull'altro dispositivo.</p>
          <div className="actions">
            {link && canShare && <button className="mini" onClick={share}><Icon name="condividi" size={16} />Manda il link</button>}
            {link && (
              <button className="mini" onClick={() => {
                navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }, () => {})
              }}><Icon name="duplica" size={16} />{copied ? 'Copiato!' : 'Copia il link'}</button>
            )}
            <button className="mini" onClick={() => shareOrDownload(m)}><Icon name="esporta" size={16} />Esporta il file</button>
          </div>
          <p className="muted small">
            Si passa una copia: le modifiche fatte dopo non arrivano all'altro dispositivo, e le spunte della spesa e i prezzi
            corretti restano qui. Il menù è scritto dentro il link, che chiunque lo riceva può aprire.
          </p>
        </section>
      </div>
    </article>
  )
}
