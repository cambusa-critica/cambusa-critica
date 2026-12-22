import { shoppingList, type ShoppingItem } from './spesa'
import type { VegFilter } from './dieta'
import type { MenuDay } from './menu'
import type { Group } from './types'

/**
 * Spunte della spesa (dalla 4.0.3 collegate tra i giorni e la spesa totale): per ogni voce, la quantità già presa
 * per ciascun giorno. `true` = presa tutta, qualunque sia la quantità (q.b. e spunte salvate fino alla 4.0.1).
 * Le quantità sotto un giorno in cui la voce non serve (piatto spostato, giorno tolto, spesa totale delle versioni
 * precedenti) valgono come scorta per gli altri giorni.
 */
export type Taken = Record<string, TakenItem>
export type TakenItem = Record<string, number | true>

/** Quanto serve di ogni voce, giorno per giorno. */
export type Needs = Record<string, Record<string, number>>

export interface ItemStatus {
  done: boolean
  /** quantità già presa e quantità che manca */
  taken: number
  left: number
  /** giorni in cui la voce serve e giorni già coperti (per i q.b., che non hanno quantità) */
  days: number
  daysDone: number
}

const EPS = 1e-6
const OLD_TOTAL = 'tot'

export function needsOf(dayLists: ShoppingItem[][]): Needs {
  const out: Needs = {}
  dayLists.forEach((list, i) => { for (const x of list) (out[x.key] ??= {})[i] = x.dose })
  return out
}

/** Per ogni giorno in cui la voce serve: quanto è già stato preso, contando anche la scorta avanzata da altri giorni. */
function allocate(need: Record<string, number>, item: TakenItem = {}): Record<string, { got: number; done: boolean }> {
  let spare = 0
  for (const [d, v] of Object.entries(item)) if (v !== true) spare += Math.max(0, v - (need[d] ?? 0))
  const out: Record<string, { got: number; done: boolean }> = {}
  for (const [d, dose] of Object.entries(need)) {
    const v = item[d]
    let got = v === true ? dose : Math.min(v ?? 0, dose)
    const extra = Math.min(spare, dose - got)
    got += extra
    spare -= extra
    out[d] = { got, done: dose > 0 ? dose - got <= EPS : v !== undefined }
  }
  return out
}

const round = (x: number) => Math.round(x * 1000) / 1000

/** Stato di una voce in un giorno o, senza `day`, nella spesa totale. */
export function itemStatus(need: Record<string, number> = {}, item?: TakenItem, day?: number): ItemStatus {
  const all = allocate(need, item)
  const keys = Object.keys(need).filter((d) => day === undefined || d === String(day))
  const dose = keys.reduce((s, d) => s + need[d], 0)
  const taken = keys.reduce((s, d) => s + all[d].got, 0)
  const daysDone = keys.filter((d) => all[d].done).length
  return {
    done: keys.length > 0 && daysDone === keys.length,
    taken: round(taken), left: round(Math.max(0, dose - taken)), days: keys.length, daysDone,
  }
}

/** Mette o toglie la spunta in un giorno o, senza `day`, in tutti i giorni in cui la voce serve. */
export function toggleItem(need: Record<string, number> = {}, item?: TakenItem, day?: number): TakenItem {
  const all = allocate(need, item)
  const on = !itemStatus(need, item, day).done
  const out: TakenItem = {}
  for (const [d, dose] of Object.entries(need)) {
    if (day === undefined || d === String(day)) {
      if (on) out[d] = dose || true
    } else if (all[d].got > 0) out[d] = all[d].got
    else if (all[d].done) out[d] = true
  }
  return out
}

type OldChecks = Record<string, boolean | number>

/**
 * Spunte salvate fino alla 4.0.2, con una lista per la spesa totale e una per ogni giorno: una voce presa nella
 * spesa totale o in un giorno resta presa. `read` restituisce la lista di un giorno o quella totale ("tot").
 */
export function importOldChecks(read: (list: string) => OldChecks | undefined, needs: Needs, nDays: number): Taken {
  const out: Taken = {}
  for (let i = 0; i < nDays; i++) {
    for (const [key, v] of Object.entries(read(String(i)) ?? {})) if (v) (out[key] ??= {})[i] = v
  }
  for (const [key, v] of Object.entries(read(OLD_TOTAL) ?? {})) {
    if (!v) continue
    const need = needs[key] ?? {}
    const item = (out[key] ??= {})
    if (v === true) for (const d of Object.keys(need)) item[d] = true
    else {
      // la stessa spesa poteva essere spuntata in tutte e due le liste: non si conta due volte
      const inDays = Object.entries(item).reduce((s, [d, x]) => s + (x === true ? (need[d] ?? 0) : x), 0)
      if (v > inDays) item[OLD_TOTAL] = v - inDays
    }
  }
  return out
}

/** Le liste di ogni giorno, la cui somma è la spesa totale. */
export const dayLists = (days: MenuDay[], g: Group, vegOk?: VegFilter): ShoppingItem[][] =>
  days.map((_, i) => shoppingList(days, g, i, vegOk))
