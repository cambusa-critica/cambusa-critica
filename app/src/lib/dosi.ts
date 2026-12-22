import type { Activity, Branca, Group } from './types'

/**
 * La dose di base delle ricette è riferita a una bambina di 10 anni (branca L/C).
 * Coefficienti per branca (dicembre 2026): fabbisogno energetico medio LARN 2024 (SINU, V revisione)
 * della fascia d'età, media tra maschi e femmine arrotondata per eccesso, rispetto alla bambina di 10 anni.
 * Calcolo in docs/revisione-contenuti.md §1.3. Fino alla 3.1 si distinguevano maschi e femmine.
 */
export const COEFF_BRANCA: Record<Branca, number> = { lc: 1.05, eg: 1.3, rs: 1.4, coca: 1.3 }

/** Attività fisica: sedentaria, campo (LARN: PAL da 1,6 a 1,8), route con lo zaino (PAL 2,0, arrotondato). */
export const COEFF_ATTIVITA: Record<Activity, number> = { 0: 1, 1: 1.1, 2: 1.2 }

/**
 * Gruppo letto da dati salvati o importati: i menù creati prima di dicembre 2026 avevano
 * maschi e femmine al posto del numero di partecipanti.
 */
export function normalizeGroup(raw: Partial<Group> & { male?: number; female?: number }): Group {
  const { male, female, ...rest } = raw
  // i campi vecchi hanno la precedenza: useStored unisce i dati salvati ai valori iniziali, che hanno già `persone`
  const legacy = male !== undefined || female !== undefined
  const persone = legacy ? (Number(male) || 0) + (Number(female) || 0) : Number(raw.persone) || 0
  return { branca: 'eg', activity: 1, ...rest, persone } as Group
}

export const UNIT_ITEMS = new Set(['unità', 'bustina', 'spicchio'])

/** Persone "equivalenti" per gli ingredienti che crescono meno del gruppo; da `n` persone in su non cambia più. */
const damped = (people: number, n: number) => {
  const p = Math.min(people, n)
  return p * Math.exp(-(p - 1) / n)
}

/** Dose totale (non arrotondata) di un ingrediente per tutto il gruppo. */
export function totalDose(baseDose: number, unit: string, ingredient: string, g: Group): number {
  const people = g.persone
  let coeffActivity = COEFF_ATTIVITA[g.activity] ?? 1
  let coeffBranca = COEFF_BRANCA[g.branca] ?? 1
  let coeffNumbers = people

  // ingredienti "a pezzi": una porzione a testa, senza correzioni
  if (UNIT_ITEMS.has(unit)) {
    coeffNumbers = people
    coeffBranca = 1
    coeffActivity = 1
  }
  // olio e aglio crescono meno che linearmente con il numero di persone
  // (olio: con 150 persone in più se ne usa 1/e ≈ 37% pro capite; aglio: lo stesso con 30). Oltre quel numero di
  // persone la formula calerebbe: la quantità resta quella massima. Aglio: mai più di 1 spicchio ogni 10 persone
  // per piatto (22/12/2026).
  const name = ingredient.toLowerCase()
  if (name === 'olio evo') {
    coeffNumbers = damped(people, 150)
    coeffBranca = 1
    coeffActivity = 1
  }
  if (name === 'aglio') {
    const dose = baseDose * damped(people, 30)
    return unit === 'spicchio' ? Math.min(dose, people / 10) : dose
  }
  return baseDose * coeffActivity * coeffNumbers * coeffBranca
}

const PLURAL: Record<string, string> = { bustina: 'bustine', spicchio: 'spicchi' }

/**
 * Testo leggibile della quantità, arrotondata come nella versione 3.1 (per difetto),
 * tranne gli ingredienti a pezzi: quelli si arrotondano per eccesso (0,5 bustine → 1).
 */
export function formatDose(dose: number, unit: string): string {
  if (unit === 'qb' || dose === 0) return 'q.b.'
  if (UNIT_ITEMS.has(unit)) {
    const n = Math.ceil(dose - 1e-9)
    return `${n} ${n === 1 ? unit : (PLURAL[unit] ?? unit)}`
  }
  if (dose >= 1000 && unit === 'gr') return `${fmt(Math.floor(dose / 100) / 10)} kg`
  if (dose >= 1000 && unit === 'ml') return `${fmt(Math.floor(dose / 100) / 10)} l`
  if (dose >= 100) return `${Math.floor(dose / 10) * 10} ${unit}`
  if (dose >= 1) return `${Math.floor(dose)} ${unit}`
  return `${fmt(Math.round(dose * 10) / 10)} ${unit}`
}

const fmt = (n: number) => n.toLocaleString('it-IT')
