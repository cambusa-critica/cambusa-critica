import type { MenuOptions } from './genera'
import type { MenuDay } from './menu'

/** Il menù su cui si sta lavorando, salvato sul dispositivo. */
export interface SavedMenu {
  name: string
  opts: MenuOptions
  days: MenuDay[]
  /** id del menù modello da cui deriva, se c'è */
  from?: string
  updated: string
}

export const CURRENT_KEY = 'menu-corrente'

export function saveCurrent(m: SavedMenu) {
  localStorage.setItem(`cc:${CURRENT_KEY}`, JSON.stringify(m))
}

export function hasCurrent(): boolean {
  return localStorage.getItem(`cc:${CURRENT_KEY}`) !== null
}

export function todayISO(offsetDays = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Data di inizio proposta per un menù modello: tra una settimana se siamo nella sua stagione,
 * altrimenti il primo giorno della sua prossima stagione. mese_max > 12 indica una stagione a cavallo d'anno.
 */
export function seasonStart(meseMin?: number, meseMax?: number): string {
  if (!meseMin || !meseMax) return todayISO(7)
  const now = new Date()
  const m = now.getMonth() + 1
  const inSeason = (m >= meseMin && m <= meseMax) || (meseMax > 12 && m + 12 <= meseMax)
  if (inSeason) return todayISO(7)
  const month = ((meseMin - 1) % 12) + 1
  const year = month > m ? now.getFullYear() : now.getFullYear() + 1
  return `${year}-${String(month).padStart(2, '0')}-01`
}
