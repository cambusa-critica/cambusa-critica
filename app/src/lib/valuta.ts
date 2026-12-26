import { dishAt } from './integrale'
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
  /** quante volte (o in quanti giorni) compare nel menù, senza riportarlo alla settimana */
  count: number
  /** se non ha il massimo: c'è troppo poco o troppo */
  problem?: 'poco' | 'troppo'
  /** la frequenza che dà il massimo, in parole (per esempio "al massimo 3 a settimana") */
  goal: string
  /** i piatti del menù che contano in questo criterio, con i giorni (da 0) */
  dishes: { name: string; days: number[] }[]
}

/**
 * Soglie di valutazione (frequenze settimanali), aggiornate a dicembre 2026 sulle
 * Linee guida per una sana alimentazione CREA 2018: vedi docs/revisione-contenuti.md §1.1 e, per la verifica
 * sul testo ufficiale e le soglie di patate e uova (20/12/2026), §1.1.1.
 * Ogni regola restituisce i punti dato il numero di volte a settimana.
 */
const RULES: {
  flag: string; label: string; max: number; points: (w: number) => number; byDay?: boolean
  /** il massimo si ha con "almeno" (min) o "al massimo" (max) queste volte a settimana, in parole */
  more: boolean; goal: string
  /** solo per i criteri "al massimo" contati sui piatti: quante volte a settimana si possono avere senza perdere punti */
  limit?: number
}[] = [
  { flag: 'FRUTTA', label: 'Frutta', max: 10, points: (w) => (w >= 14 ? 10 : w > 10 ? 8 : 0), more: true, goal: 'almeno 14 a settimana (2 al giorno)' },
  { flag: 'VERDURA', label: 'Verdura', max: 10, points: (w) => (w >= 14 ? 10 : w > 9.5 ? 8 : 0), more: true, goal: 'almeno 14 a settimana (2 al giorno)' },
  { flag: 'LEGUMI', label: 'Legumi', max: 10, points: (w) => (w > 2 ? 10 : w > 1 ? 7 : w > 0 ? 5 : 0), more: true, goal: 'più di 2 a settimana' },
  { flag: 'PESCE', label: 'Pesce', max: 5, points: (w) => (w >= 2 ? 5 : w >= 1 ? 3 : 0), more: true, goal: 'almeno 2 a settimana (meglio 3)' },
  // Integrali: si contano i GIORNI con qualcosa di integrale, pane compreso (pane, pasta, avena, farro, orzo, bulgur).
  // Prima contava qualunque cereale, tranne il pane. Decisione del 22/12/2026, «Cereali integrali» in revisione-contenuti.
  { flag: 'CEREALI', label: 'Cereali integrali', max: 10, byDay: true, points: (w) => (w > 6 ? 10 : w > 4 ? 7 : 0), more: true, goal: 'qualcosa di integrale ogni giorno (per esempio il pane)' },
  { flag: 'CARNEROSSA', label: 'Carne rossa', max: 10, points: (w) => (w <= 1 ? 10 : w <= 2 ? 5 : 0), more: false, goal: 'al massimo 1 a settimana', limit: 1 },
  { flag: 'CARNEBIANCA', label: 'Carne bianca', max: 5, points: (w) => (w <= 3 ? 5 : 0), more: false, goal: 'al massimo 3 a settimana', limit: 3 },
  { flag: 'DESSERT', label: 'Dolci', max: 10, points: (w) => (w < 2.5 ? 10 : w < 3.5 ? 5 : 0), more: false, goal: 'al massimo 2 a settimana', limit: 2 },
  { flag: 'UOVA', label: 'Uova', max: 10, points: (w) => (w <= 3 ? 10 : w <= 4 ? 5 : 0), more: false, goal: 'al massimo 3 a settimana', limit: 3 },
  { flag: 'FORMAGGIO', label: 'Formaggio', max: 5, points: (w) => (w <= 3 ? 5 : w <= 5 ? 3 : 0), more: false, goal: 'al massimo 3 a settimana', limit: 3 },
  // Affettati: si contano i GIORNI in cui compaiono, non le porzioni (al campo il panino con l'affettato per
  // la gita è normale: conta tenerlo a pochi giorni). Decisione del 15/12/2026, §1.1 di revisione-contenuti.
  { flag: 'AFFETTATO', label: 'Affettati', max: 10, byDay: true, points: (w) => (w <= 1 ? 10 : w <= 2 ? 7 : w <= 3 ? 3 : 0), more: false, goal: 'al massimo 1 giorno a settimana' },
  { flag: 'PATATE', label: 'Patate', max: 5, points: (w) => (w <= 2 ? 5 : 0), more: false, goal: 'al massimo 2 a settimana', limit: 2 },
]

/**
 * Per i criteri "al massimo" contati sui piatti (carne, dolci, uova, formaggio, patate): quante volte a settimana
 * si possono avere senza perdere punti. Il generatore li usa per non superarli.
 */
export const WEEKLY_LIMITS: Record<string, number> = Object.fromEntries(
  RULES.filter((r) => r.limit !== undefined).map((r) => [r.flag, r.limit!]),
)

/** Il massimo di punti di un criterio con `w` volte a settimana (per i test). */
export const pointsFor = (flag: string, w: number): number => RULES.find((r) => r.flag === flag)!.points(w)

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

const num = (n: number) => n.toLocaleString('it-IT', { maximumFractionDigits: 1 })

/**
 * Perché un criterio non ha il punteggio pieno, in una frase breve: quante volte compare, quante ne servono e,
 * se ce n'è troppo, in quali piatti. Per esempio: "6 volte in 5 giorni, circa 10 a settimana. Consigliato: al massimo
 * 3 a settimana. Lo trovi in: Pasta al pesto (g. 1, 3), Caprese (g. 2)."
 */
export function explain(c: Criterion, nDays: number): string | null {
  if (!c.problem) return null
  const giorni = c.unit === 'giorni'
  // la media settimanale serve solo se diversa dal conteggio (nei campi brevi i limiti valgono sul totale)
  const settimana = Math.abs(c.weekly - c.count) < 0.05 ? '' : `, circa ${num(c.weekly)} a settimana`
  const quante = c.count === 0
    ? 'Mai nel menù'
    : giorni
      ? `${c.count === 1 ? 'In 1 giorno' : `In ${c.count} giorni`} su ${nDays}${settimana}`
      : `${c.count === 1 ? '1 volta' : `${c.count} volte`} in ${nDays} giorni${settimana}`
  let text = `${quante}. Consigliato: ${c.goal}.`
  if (c.problem === 'troppo' && c.dishes.length > 0) {
    text += ` Lo trovi in: ${c.dishes.map((d) => `${d.name} (g. ${d.days.map((x) => x + 1).join(', ')})`).join(', ')}.`
  }
  return text
}

/**
 * Valuta un menù su 100 punti. Servono almeno 2 giorni e in media almeno un piatto al giorno.
 * Con `monthOf` (date del campo note) toglie anche punti per i piatti fuori stagione.
 */
export function evaluate(days: MenuDay[], monthOf?: (day: number) => number): Evaluation | null {
  if (days.length < 2) return null
  const counts = new Map<string, number>()
  const dayCounts = new Map<string, number>()
  const where = new Map<string, Map<string, number[]>>() // flag → piatto → giorni
  let dishes = 0
  days.forEach((day, i) => {
    const today = new Set<string>()
    for (const s of SLOTS) {
      const r = dishAt(day, s.key)
      const pane = s.category === 'pane'
      if (r && !pane) dishes++
      // il pranzo al sacco portato da casa il primo giorno (senza ingredienti) non lo sceglie la cambusa: non conta
      if (!r || r.ingredients.length === 0) continue
      for (const f of new Set(r.flags)) {
        if (pane && f !== 'CEREALI') continue // il pane conta solo se è integrale
        counts.set(f, (counts.get(f) ?? 0) + 1)
        today.add(f)
        const byDish = where.get(f) ?? where.set(f, new Map()).get(f)!
        byDish.set(r.name, [...(byDish.get(r.name) ?? []), i])
      }
    }
    for (const f of today) dayCounts.set(f, (dayCounts.get(f) ?? 0) + 1)
  })
  // un menù (quasi) vuoto prenderebbe il massimo nei criteri "non troppo…": non si valuta
  if (dishes < days.length) return null
  // "almeno…": il primo e l'ultimo giorno sono incompleti, quindi come nella 3.1 si conta su (giorni - 1).
  // "al massimo…": si conta sui giorni veri e, in un campo di una settimana o meno, il totale si confronta
  // direttamente con il limite settimanale (1 carne rossa in 4 o 7 giorni va bene). Decisione del 19/12/2026.
  const normMore = 7 / (days.length - 1)
  const normMax = 7 / Math.max(days.length, 7)
  const criteria: Criterion[] = RULES.map((r) => {
    const count = (r.byDay ? dayCounts : counts).get(r.flag) ?? 0
    const weekly = count * (r.more ? normMore : normMax)
    const score = r.points(weekly)
    return {
      flag: r.flag, label: r.label, weekly, score, max: r.max, ...(r.byDay && { unit: 'giorni' as const }),
      count, goal: r.goal, ...(score < r.max && { problem: r.more ? 'poco' as const : 'troppo' as const }),
      dishes: [...(where.get(r.flag) ?? [])].map(([name, ds]) => ({ name, days: [...new Set(ds)] })),
    }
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
      // una ricetta personale senza mesi ha ingredienti che non sono mai di stagione insieme
      if (r && (r.months_fresh.length > 0 || r.mia) && !r.months_fresh.some((x) => ok.has(x))) out.push({ day: i, name: r.name })
    }
  })
  return out
}

/** Giorni interi (esclusi primo e ultimo) senza niente di integrale. */
export function daysWithoutWholegrain(days: MenuDay[]): number[] {
  const integrale = (d: MenuDay) => SLOTS.some((s) => dishAt(d, s.key)?.flags.includes('CEREALI'))
  return days
    .map((d, i) => (i > 0 && i < days.length - 1 && !integrale(d) ? i : -1))
    .filter((i) => i >= 0)
}
