import { recipeById, SLOTS, type MenuDay } from './menu'

export interface Criterion {
  flag: string
  label: string
  /** volte in cui compare, riportate a una settimana */
  weekly: number
  score: number
  max: number
}

/**
 * Soglie di valutazione (frequenze settimanali), aggiornate a dicembre 2026 sulle
 * Linee guida per una sana alimentazione CREA 2018: vedi docs/revisione-contenuti.md §1.1.
 * Ogni regola restituisce i punti dato il numero di volte a settimana.
 */
const RULES: { flag: string; label: string; max: number; points: (w: number) => number }[] = [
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
  { flag: 'AFFETTATO', label: 'Affettati', max: 10, points: (w) => (w <= 1 ? 10 : w <= 2 ? 5 : 0) },
  { flag: 'PATATE', label: 'Patate', max: 5, points: (w) => (w < 4 ? 5 : 0) },
]

export interface Evaluation {
  score: number
  criteria: Criterion[]
}

/** Valuta un menù su 100 punti. Servono almeno 2 giorni e in media almeno un piatto al giorno. */
export function evaluate(days: MenuDay[]): Evaluation | null {
  if (days.length < 2) return null
  const counts = new Map<string, number>()
  let dishes = 0
  for (const day of days)
    for (const s of SLOTS) {
      if (s.category === 'pane') continue
      const r = recipeById(day[s.key])
      if (r) dishes++
      for (const f of new Set(r?.flags ?? [])) counts.set(f, (counts.get(f) ?? 0) + 1)
    }
  // un menù (quasi) vuoto prenderebbe il massimo nei criteri "non troppo…": non si valuta
  if (dishes < days.length) return null
  // il primo e l'ultimo giorno sono incompleti: come nella 3.1 si normalizza su (giorni - 1)
  const norm = 7 / (days.length - 1)
  const criteria = RULES.map((r) => {
    const weekly = (counts.get(r.flag) ?? 0) * norm
    return { flag: r.flag, label: r.label, weekly, score: r.points(weekly), max: r.max }
  })
  return { score: criteria.reduce((s, c) => s + c.score, 0), criteria }
}

export interface OutOfSeason {
  day: number
  name: string
}

/** Piatti proposti in un mese in cui i loro ingredienti freschi non sono di stagione. */
export function outOfSeason(days: MenuDay[], monthOf: (day: number) => number): OutOfSeason[] {
  const out: OutOfSeason[] = []
  days.forEach((d, i) => {
    for (const s of SLOTS) {
      const r = recipeById(d[s.key])
      if (r && r.months_fresh.length > 0 && !r.months_fresh.includes(monthOf(i))) out.push({ day: i, name: r.name })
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
