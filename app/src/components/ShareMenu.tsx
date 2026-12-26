import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { telegramLink, whatsappLink } from '../lib/condividi'
import { isNative, nativeShareText } from '../lib/native'
import Icon from './Icon'

/**
 * Pulsante "Condividi": il testo leggibile a WhatsApp, Telegram, altre app (se il dispositivo lo permette) o negli
 * appunti; per i menù salvati anche il file da importare in Cambusa Critica (`shareFile`) e il codice QR (`qrTo`).
 */
export default function ShareMenu({ label, getText, shareFile, qrTo }: {
  label: string
  getText: () => string
  shareFile?: () => void
  /** pagina con il codice QR e il link del menù */
  qrTo?: string
}) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [open])

  const copy = async () => {
    await navigator.clipboard.writeText(getText())
    setCopied(true)
    setTimeout(() => { setCopied(false); setOpen(false) }, 1500)
  }
  const native = typeof navigator !== 'undefined' && 'share' in navigator

  return (
    <div className="share" ref={box}>
      <button className="tab azione" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)}>
        <Icon name="condividi" size={18} />Condividi
      </button>
      {open && (
        <div className="share-menu" role="menu" aria-label={label}>
          <p className="muted small">{label} come testo</p>
          {isNative ? (
            <button role="menuitem" onClick={() => {
              nativeShareText(getText(), label).catch(() => {})
              setOpen(false)
            }}>WhatsApp, Telegram e altre app…</button>
          ) : (
            <>
              <a role="menuitem" href={whatsappLink(getText())} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>WhatsApp</a>
              <a role="menuitem" href={telegramLink(getText())} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>Telegram</a>
            </>
          )}
          {native && !isNative && (
            <button role="menuitem" onClick={() => {
              navigator.share({ text: getText() }).catch(() => {})
              setOpen(false)
            }}>Altre app…</button>
          )}
          <button role="menuitem" onClick={copy}>{copied ? 'Copiato!' : 'Copia il testo'}</button>
          {shareFile && (
            <>
              <p className="muted small share-sep">Per chi usa Cambusa Critica</p>
              {qrTo && <Link role="menuitem" to={qrTo}>Codice QR o link…</Link>}
              <button role="menuitem" onClick={() => { shareFile(); setOpen(false) }}>File del menù da importare…</button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
