import { useEffect, useRef, useState } from 'react'

/** Pulsante ⇉ accanto a un piatto: ripeterlo in tutti i giorni o a giorni alterni. */
export default function RepeatMenu({ dish, onRepeat }: { dish: string; onRepeat: (mode: 'tutti' | 'alterni') => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [open])

  const pick = (mode: 'tutti' | 'alterni') => { onRepeat(mode); setOpen(false) }

  return (
    <div className="repeat no-print" ref={box}>
      <button aria-expanded={open} aria-haspopup="menu" title="Ripeti in altri giorni"
        aria-label={`Ripeti ${dish} in altri giorni`} onClick={() => setOpen(!open)}>⇉</button>
      {open && (
        <div className="share-menu" role="menu" aria-label={`Ripeti ${dish}`}>
          <p className="muted small">Ripeti «{dish}»</p>
          <button role="menuitem" onClick={() => pick('tutti')}>In tutti i giorni</button>
          <button role="menuitem" onClick={() => pick('alterni')}>A giorni alterni</button>
        </div>
      )}
    </div>
  )
}
