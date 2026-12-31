import type { MenuDay } from '../lib/menu'
import { dayKcal, formatKcal } from '../lib/nutrizione'
import type { Group } from '../lib/types'

/** Energia stimata di una giornata, a persona, con le dosi del gruppo. */
export default function DayKcal({ day, group }: { day: MenuDay; group: Group }) {
  const k = dayKcal(day, group)
  if (k <= 0) return null
  return (
    <span className="day-kcal" title="Energia stimata a persona per questo giorno, con le dosi del tuo gruppo (tabelle CREA e USDA)">
      <span className="kcal-icon" aria-hidden="true">🔥</span> {formatKcal(k)}
    </span>
  )
}
