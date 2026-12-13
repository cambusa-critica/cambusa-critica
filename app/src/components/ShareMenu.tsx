import { useEffect, useRef, useState } from 'react'
import { telegramLink, whatsappLink } from '../lib/condividi'
import { isNative, nativeShareText } from '../lib/native'

/** Pulsante "Condividi": WhatsApp, Telegram, altre app (se il dispositivo lo permette) o copia del testo. */
export default function ShareMenu({ label, getText }: { label: string; getText: () => string }) {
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
      <button className="tab" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(!open)}>Condividi</button>
      {open && (
        <div className="share-menu" role="menu" aria-label={label}>
          <p className="muted small">{label}</p>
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
        </div>
      )}
    </div>
  )
}
