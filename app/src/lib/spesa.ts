import { INGREDIENTS } from './data'
import { totalDose, UNIT_ITEMS } from './dosi'
import { recipeById, SLOTS, type MenuDay } from './menu'
import type { Group } from './types'

export const SECTIONS = ['Fresco', 'Frigo', 'Carne-Pesce', 'Secco', 'Conserve', 'Condimenti', 'Pane', 'Altro'] as const
export type Section = (typeof SECTIONS)[number]

export interface ShoppingItem {
  key: string
  name: string
  unit: string
  /** quantità totale nell'unità della ricetta (gr, ml, unità, …); 0 = q.b. */
  dose: number
  section: Section
}

const info = new Map(INGREDIENTS.map((i) => [i.name.toLowerCase(), i]))

/** Arrotondamento per pasto della versione 3.1 (lista spesa); i pezzi interi per eccesso. */
function roundMeal(dose: number, unit: string): number {
  if (UNIT_ITEMS.has(unit)) return Math.ceil(dose - 1e-9)
  if (dose > 100 && dose < 1000) return Math.floor(dose / 10) * 10
  if (dose < 100) return Math.floor(dose)
  return dose
}

/** Lista della spesa per i giorni indicati (tutti, se `dayIndex` è omesso). */
export function shoppingList(days: MenuDay[], g: Group, dayIndex?: number): ShoppingItem[] {
  const items = new Map<string, ShoppingItem>()
  const selected = dayIndex === undefined ? days : [days[dayIndex]]
  for (const day of selected) {
    for (const slot of SLOTS) {
      const r = recipeById(day?.[slot.key])
      if (!r) continue
      for (const ing of r.ingredients) {
        const meta = info.get(ing.name.toLowerCase())
        if (meta?.tipo === 'non_acquistare') continue
        const key = `${ing.name.toLowerCase()}|${ing.unit}`
        const dose = ing.unit === 'qb' ? 0 : roundMeal(totalDose(ing.dose, ing.unit, ing.name, g), ing.unit)
        const prev = items.get(key)
        if (prev) prev.dose += dose
        else
          items.set(key, {
            key,
            name: meta?.name ?? ing.name,
            unit: ing.unit,
            dose,
            section: (meta?.sezione as Section) ?? 'Altro',
          })
      }
    }
  }
  return [...items.values()].sort(
    (a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) || a.name.localeCompare(b.name, 'it'),
  )
}

const PLURAL: Record<string, string> = { bustina: 'bustine', spicchio: 'spicchi' }

/** Quantità per la spesa: oltre 1000 g/ml passa a kg/l con un decimale. */
export function formatShopping(item: Pick<ShoppingItem, 'dose' | 'unit'>): string {
  const { dose, unit } = item
  if (unit === 'qb' || dose === 0) return 'q.b.'
  const n = (x: number) => x.toLocaleString('it-IT')
  if (dose > 1000 && unit === 'gr') return `${n(Math.round(dose / 100) / 10)} kg`
  if (dose > 1000 && unit === 'ml') return `${n(Math.round(dose / 100) / 10)} l`
  if (UNIT_ITEMS.has(unit)) return `${dose} ${dose === 1 ? unit : (PLURAL[unit] ?? unit)}`
  return `${n(dose)} ${unit}`
}
