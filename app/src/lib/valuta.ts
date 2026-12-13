import { recipeById, SLOTS, type MenuDay } from './menu'

export interface Criterion {
  flag: string
  label: string
  /** volte in cui compare, riportate a una settimana */
  weekly: number
  score: number
  max: number
}

/** Soglie della 3.1 (CalcList.evaluateFullMenu): [soglia, punti], valutate in ordine. */
const RULES: { flag: string; label: string; max: number; more: boolean; steps: [number, number][] }[] = [
  { flag: 'FRUTTA', label: 'Frutta', max: 10, more: true, steps: [[12, 10], [10, 8]] },
  { flag: 'VERDURA', label: 'Verdura', max: 10, more: true, steps: [[11.5, 10], [9.5, 8]] },
  { flag: 'LEGUMI', label: 'Legumi', max: 10, more: true, steps: [[2, 10], [1, 7], [0, 5]] },
  { flag: 'PESCE', label: 'Pesce', max: 5, more: true, steps: [[0.5, 5]] },
  { flag: 'CEREALI', label: 'Cereali integrali', max: 10, more: true, steps: [[6, 10], [4, 7]] },
  { flag: 'CARNEROSSA', label: 'Carne rossa', max: 10, more: false, steps: [[2.1, 10], [3, 5]] },
  { flag: 'CARNEBIANCA', label: 'Carne bianca', max: 5, more: false, steps: [[5, 5]] },
  { flag: 'DESSERT', label: 'Dolci', max: 10, more: false, steps: [[2.5, 10], [3.5, 5]] },
  { flag: 'UOVA', label: 'Uova', max: 10, more: false, steps: [[2, 10], [3, 7], [4, 5]] },
  { flag: 'FORMAGGIO', label: 'Formaggio', max: 5, more: false, steps: [[7, 5]] },
  { flag: 'AFFETTATO', label: 'Affettati', max: 10, more: false, steps: [[3, 10], [4, 5]] },
  { flag: 'PATATE', label: 'Patate', max: 5, more: false, steps: [[4, 5]] },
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
    const hit = r.steps.find(([t]) => (r.more ? weekly > t : weekly < t))
    return { flag: r.flag, label: r.label, weekly, score: hit ? hit[1] : 0, max: r.max }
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
