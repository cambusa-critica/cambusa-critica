import { useEffect, useRef } from 'react'

/** I giorni del menù in una riga che scorre; quello corrente resta sempre visibile. */
export default function DayChips({ count, current, short, today, marked, label, onSelect }: {
  count: number
  current: number
  /** etichetta breve del giorno, per esempio "G3" o "lun 21" */
  short: (i: number) => string
  /** indice del giorno di oggi, se il campo è in corso */
  today?: number
  /** giorni da segnare con un pallino */
  marked?: number[]
  label: string
  onSelect: (i: number) => void
}) {
  const chips = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = chips.current
    const chip = box?.children[current] as HTMLElement | undefined
    if (!box || !chip) return
    if (chip.offsetLeft < box.scrollLeft) box.scrollLeft = chip.offsetLeft - 8
    else if (chip.offsetLeft + chip.offsetWidth > box.scrollLeft + box.clientWidth)
      box.scrollLeft = chip.offsetLeft + chip.offsetWidth - box.clientWidth + 8
  }, [current])
  return (
    <div className="day-chips" ref={chips} role="tablist" aria-label={label}>
      {Array.from({ length: count }, (_, i) => (
        <button key={i} role="tab" aria-selected={i === current}
          className={`day-chip${i === current ? ' on' : ''}${i === today ? ' today' : ''}${marked?.includes(i) ? ' marked' : ''}`}
          title={i === today ? 'Oggi' : undefined} onClick={() => onSelect(i)}>
          {short(i)}
        </button>
      ))}
    </div>
  )
}
