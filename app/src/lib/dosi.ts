import type { Group } from './types'

/**
 * Coefficienti della versione 3.1 (CalcMenu.js, calcTotalDoseIngredient), portati invariati.
 * La dose di base delle ricette è riferita a una bambina di 10 anni (branca L/C).
 */
const BRANCA = {
  lc: { coeff: 1, male: 1.1 }, //   10 anni: M 40 kg, F 38 kg
  eg: { coeff: 1.19, male: 1.2 }, // 14 anni: M 60 kg, F 54 kg
  rs: { coeff: 1.22, male: 1.2 }, // 18-29 anni: M 72 kg, F 65 kg
  coca: { coeff: 1.15, male: 1.2 }, // 30-59 anni
} as const

export const UNIT_ITEMS = new Set(['unità', 'bustina', 'spicchio'])

/** Dose totale (non arrotondata) di un ingrediente per tutto il gruppo. */
export function totalDose(baseDose: number, unit: string, ingredient: string, g: Group): number {
  const people = g.male + g.female
  const b = BRANCA[g.branca]
  let coeffActivity = g.activity === 0 ? 1 : 1.1
  let coeffBranca: number = b.coeff
  let coeffNumbers = g.male * b.male + g.female

  // ingredienti "a pezzi": una porzione a testa, senza correzioni
  if (UNIT_ITEMS.has(unit)) {
    coeffNumbers = people
    coeffBranca = 1
    coeffActivity = 1
  }
  // olio e aglio crescono meno che linearmente con il numero di persone
  // (olio: con 150 persone in più se ne usa 1/e ≈ 37% pro capite; aglio: lo stesso con 30)
  const name = ingredient.toLowerCase()
  if (name === 'olio evo') {
    coeffNumbers = people * Math.exp(-(people - 1) / 150)
    coeffBranca = 1
    coeffActivity = 1
  }
  if (name === 'aglio') {
    coeffNumbers = people * Math.exp(-(people - 1) / 30)
    coeffBranca = 1
    coeffActivity = 1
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
