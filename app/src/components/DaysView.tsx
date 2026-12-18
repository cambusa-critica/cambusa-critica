import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useStored } from '../lib/useStored'

/**
 * Navigazione tra i giorni di un menù: una striscia di giorni che resta in alto mentre si scorre, e la
 * scelta tra "tutti i giorni" (un'unica pagina da scorrere) e "un giorno alla volta" (con ← →).
 * Le schede dei giorni devono avere id `giorno-N`.
 */
export default function DaysView({ id, count, short, today, marked, jump, render }: {
  /** giorni da segnare con un pallino nella striscia (es. con piatti evidenziati) */
  marked?: number[]
  /** porta a questo giorno quando cambia `key` */
  jump?: { day: number; key: number }
  /** per ricordare il giorno scelto quando si torna da una ricetta */
  id: string
  count: number
  /** etichetta breve del giorno per la striscia, per esempio "G3" o "lun 21" */
  short: (i: number) => string
  /** indice del giorno di oggi, se il campo è in corso */
  today?: number
  /** disegna i giorni: riceve la funzione che dice quali mostrare */
  render: (show: (i: number) => boolean) => ReactNode
}) {
  const [mode, setMode] = useStored<'tutti' | 'giorno'>('vista-giorni', 'tutti')
  const [sel, setSel] = useStored(`giorno-scelto-${id}`, today ?? 0)
  const [active, setActive] = useState(today ?? 0)
  const strip = useRef<HTMLDivElement>(null)
  // un giorno alla volta: si cambia giorno anche scorrendo col dito verso destra o sinistra
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [dir, setDir] = useState<'' | 'next' | 'prev'>('')
  const chips = useRef<HTMLDivElement>(null)
  const single = mode === 'giorno' && count > 1
  const current = single ? Math.min(sel, count - 1) : active

  // altezza delle barre fisse in alto (intestazione dell'app e striscia dei giorni)
  const topOffset = () =>
    ((document.querySelector('.topbar') as HTMLElement | null)?.offsetHeight ?? 0) + (strip.current?.offsetHeight ?? 0) + 8

  const scrollToDay = (i: number) => {
    const el = document.getElementById(`giorno-${i}`)
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - topOffset(), behavior: 'smooth' })
  }

  // un giorno alla volta e campo in corso: all'apertura si va dritti a oggi, con la striscia in cima
  useEffect(() => {
    if (single && today !== undefined && window.scrollY === 0) {
      setSel(today)
      requestAnimationFrame(() => {
        const el = document.getElementById(`giorno-${today}`)
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - topOffset())
      })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // con tutti i giorni: evidenzia nella striscia il giorno che si sta guardando
  useEffect(() => {
    if (single) return
    const onScroll = () => {
      const limit = topOffset() + 40
      let i = 0
      for (let d = 0; d < count; d++) {
        const el = document.getElementById(`giorno-${d}`)
        if (el && el.getBoundingClientRect().top <= limit) i = d
      }
      setActive(i)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [single, count])

  // tiene visibile nella striscia il giorno corrente
  useEffect(() => {
    const box = chips.current
    const chip = box?.children[current] as HTMLElement | undefined
    if (!box || !chip) return
    if (chip.offsetLeft < box.scrollLeft) box.scrollLeft = chip.offsetLeft - 8
    else if (chip.offsetLeft + chip.offsetWidth > box.scrollLeft + box.clientWidth)
      box.scrollLeft = chip.offsetLeft + chip.offsetWidth - box.clientWidth + 8
  }, [current])

  const goTo = (i: number) => {
    if (single) {
      setDir(i > current ? 'next' : i < current ? 'prev' : '')
      setSel(i)
      // riporta in alto la scheda del giorno, se si è scesi
      const el = document.getElementById(`giorno-${i}`) ?? strip.current
      if (el && el.getBoundingClientRect().top < topOffset()) requestAnimationFrame(() => scrollToDay(i))
    } else scrollToDay(i)
  }

  // «Mostra nel menù»: si va al primo giorno con un piatto evidenziato
  useEffect(() => {
    if (!jump) return
    requestAnimationFrame(() => goTo(jump.day))
    // poi fino al primo piatto evidenziato di quel giorno, al centro dello schermo
    const t = setTimeout(() => document.querySelector(`#giorno-${jump.day} .evid`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 450)
    return () => clearTimeout(t)
  }, [jump?.key]) // eslint-disable-line react-hooks/exhaustive-deps

  if (count <= 1) return <>{render(() => true)}</>
  return (
    <>
      <div className="day-strip no-print" ref={strip}>
        <div className="day-chips" ref={chips} role="tablist" aria-label="Giorni del menù">
          {Array.from({ length: count }, (_, i) => (
            <button key={i} role="tab" aria-selected={i === current}
              className={`day-chip${i === current ? ' on' : ''}${i === today ? ' today' : ''}${marked?.includes(i) ? ' marked' : ''}`}
              title={i === today ? 'Oggi' : undefined} onClick={() => goTo(i)}>
              {short(i)}
            </button>
          ))}
        </div>
        <div className="view-toggle" role="group" aria-label="Come vedere i giorni">
          <button className={single ? '' : 'on'} aria-pressed={!single} onClick={() => setMode('tutti')}>Tutti</button>
          <button className={single ? 'on' : ''} aria-pressed={single} onClick={() => setMode('giorno')}>Un giorno</button>
        </div>
      </div>
      {single ? (
        <div key={current} className={`swipe-area${dir ? ` swipe-${dir}` : ''}`}
          onTouchStart={(e) => {
            const t = e.touches[0]
            const busy = (e.target as HTMLElement).closest('select, input, textarea, button')
            touch.current = busy || e.touches.length > 1 ? null : { x: t.clientX, y: t.clientY }
          }}
          onTouchEnd={(e) => {
            const start = touch.current
            touch.current = null
            if (!start) return
            const t = e.changedTouches[0]
            const dx = t.clientX - start.x, dy = t.clientY - start.y
            if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return
            if (dx < 0 && current < count - 1) goTo(current + 1)
            else if (dx > 0 && current > 0) goTo(current - 1)
          }}>
          {render((i) => i === current)}
        </div>
      ) : render(() => true)}
      {single && (
        <div className="day-pager no-print">
          <button className="mini" disabled={current === 0} onClick={() => goTo(current - 1)}>← {current > 0 ? short(current - 1) : ''}</button>
          <span className="muted">{current + 1} di {count}</span>
          <button className="mini" disabled={current === count - 1} onClick={() => goTo(current + 1)}>{current < count - 1 ? short(current + 1) : ''} →</button>
        </div>
      )}
    </>
  )
}
