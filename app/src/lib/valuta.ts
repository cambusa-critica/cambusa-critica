import { recipeById, SLOTS, type MenuDay } from './menu'

export interface Criterion {
  flag: string
  label: string
  /** volte in cui compare, riportate a una settimana */
  weekly: number
  score: number
  max: number
  /** unità di `weekly`: piatti (di default) o giorni */
  unit?: 'giorni'
}

/**
 * Soglie di valutazione (frequenze settimanali), aggiornate a dicembre 2026 sulle
 * Linee guida per una sana alimentazione CREA 2018: vedi docs/revisione-contenuti.md §1.1.
 * Ogni regola restituisce i punti dato il numero di volte a settimana.
 */
const RULES: { flag: string; label: string; max: number; points: (w: number) => number; byDay?: boolean }[] = [
  { flag: 'FRUTTA', label: 'Frutta', max: 10, points: (w) => (w >= 14 ? 10 : w > 10 ? 8 : 0) },
  { flag: 'VERDURA', label: 'Verdura', max: 10, points: (w) => (w >= 14 ? 10 : w > 9.5 ? 8 : 0) },
  { flag: 'LEGUMI', label: 'Legumi', max: 10, points: (w) => (w > 2 ? 10 : w > 1 ? 7 : w > 0 ? 5 : 0) },
  { flag: 'PESCE', label: 'Pesce', max: 5, points: (w) => (w >= 2 ? 5 : w >= 1 ? 3 : 0) },
  { flag: 'CEREALI', label: 'Cereali integrali', max: 10, points: (w) => (w > 6 ? 10 : w > 4 ? 7 : 0) },
  { flag: 'CARNEROSSA', label: 'Carne rossa', max: 10, points: (w) => (w <= 1 ? 10 : w <= 2 ? 5 : 0) },
  { flag: 'CARNEBIANCA', label: 'Carne bianca', max: 5, points: (w) => (w <= 3 ? 5 : 0) },
  { flag: 'DESSERT', label: 'Dolci', max: 10, points: (w) => (w < 2.5 ? 10 : w < 3.5 ? 5 : 0) },
  { flag: 'UOVA', label: 'Uova', max: 10, points: (w) => (w <= 4 ? 10 : w <= 5 ? 5 : 0) },
  { flag: 'FORMAGGIO', label: 'Formaggio', max: 5, points: (w) => (w <= 3 ? 5 : w <= 5 ? 3 : 0) },
  // Affettati: si contano i GIORNI in cui compaiono, non le porzioni (al campo il panino con l'affettato per
  // la gita è normale: conta tenerlo a pochi giorni). Decisione del 15/12/2026, §1.1 di revisione-contenuti.
  { flag: 'AFFETTATO', label: 'Affettati', max: 10, byDay: true, points: (w) => (w <= 1 ? 10 : w <= 2 ? 7 : w <= 3 ? 3 : 0) },
  { flag: 'PATATE', label: 'Patate', max: 5, points: (w) => (w < 4 ? 5 : 0) },
]

/** I gruppi alimentari che contano nel voto (per esempio per chi propone una ricetta). */
export const FOOD_GROUPS: { flag: string; label: string }[] = RULES.map(({ flag, label }) => ({ flag, label }))

export interface Evaluation {
  score: number
  criteria: Criterion[]
  /** penalità per piatti fuori stagione: solo se si conoscono le date del campo */
  season?: { dishes: string[]; points: number }
}

/** Punti tolti per ogni piatto fuori stagione (con un mese di tolleranza), fino a un massimo. */
export const SEASON_PENALTY = { perDish: 1, max: 5 }

/**
 * Valuta un menù su 100 punti. Servono almeno 2 giorni e in media almeno un piatto al giorno.
 * Con `monthOf` (date del campo note) toglie anche punti per i piatti fuori stagione.
 */
export function evaluate(days: MenuDay[], monthOf?: (day: number) => number): Evaluation | null {
  if (days.length < 2) return null
  const counts = new Map<string, number>()
  const dayCounts = new Map<string, number>()
  let dishes = 0
  for (const day of days) {
    const today = new Set<string>()
    for (const s of SLOTS) {
      if (s.category === 'pane') continue
      const r = recipeById(day[s.key])
      if (r) dishes++
      // il pranzo al sacco portato da casa il primo giorno (senza ingredienti) non lo sceglie la cambusa: non conta
      if (!r || r.ingredients.length === 0) continue
      for (const f of new Set(r.flags)) { counts.set(f, (counts.get(f) ?? 0) + 1); today.add(f) }
    }
    for (const f of today) dayCounts.set(f, (dayCounts.get(f) ?? 0) + 1)
  }
  // un menù (quasi) vuoto prenderebbe il massimo nei criteri "non troppo…": non si valuta
  if (dishes < days.length) return null
  // il primo e l'ultimo giorno sono incompleti: come nella 3.1 si normalizza su (giorni - 1)
  const norm = 7 / (days.length - 1)
  const criteria: Criterion[] = RULES.map((r) => {
    const weekly = ((r.byDay ? dayCounts : counts).get(r.flag) ?? 0) * norm
    return { flag: r.flag, label: r.label, weekly, score: r.points(weekly), max: r.max, ...(r.byDay && { unit: 'giorni' as const }) }
  })
  const base = criteria.reduce((s, c) => s + c.score, 0)
  if (!monthOf) return { score: base, criteria }
  const fuori = outOfSeason(days, monthOf, 1).map((x) => x.name)
  const points = Math.min(SEASON_PENALTY.max, fuori.length * SEASON_PENALTY.perDish)
  return { score: Math.max(0, base - points), criteria, season: { dishes: fuori, points } }
}

export interface OutOfSeason {
  day: number
  name: string
}

/** Il mese `m` (1-12) spostato di `d` mesi, restando tra 1 e 12. */
const shift = (m: number, d: number) => ((m - 1 + d + 12) % 12) + 1

/**
 * Piatti proposti in un mese in cui i loro ingredienti freschi non sono di stagione.
 * Con `tolerance` = 1 un piatto è ancora "di stagione" se lo è nel mese prima o in quello dopo.
 */
export function outOfSeason(days: MenuDay[], monthOf: (day: number) => number, tolerance = 0): OutOfSeason[] {
  const out: OutOfSeason[] = []
  days.forEach((d, i) => {
    const m = monthOf(i)
    const ok = new Set(Array.from({ length: 2 * tolerance + 1 }, (_, k) => shift(m, k - tolerance)))
    for (const s of SLOTS) {
      const r = recipeById(d[s.key])
      if (r && r.months_fresh.length > 0 && !r.months_fresh.some((x) => ok.has(x))) out.push({ day: i, name: r.name })
    }
  })
  return out
}

/** Giorni interi (esclusi primo e ultimo) senza pane integrale né a pranzo né a cena. */
export function daysWithoutWholegrain(days: MenuDay[]): number[] {
  const integrale = (id: string | null) => !!recipeById(id)?.name.toLowerCase().includes('integrale')
  return days
    .map((d, i) => (i > 0 && i < days.length - 1 && !integrale(d.prp) && !integrale(d.cep) ? i : -1))
    .filter((i) => i >= 0)
}
