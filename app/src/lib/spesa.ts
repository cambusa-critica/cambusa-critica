import { INGREDIENTS } from './data'
import { vegAlternative, type VegFilter } from './dieta'
import { totalDose, UNIT_ITEMS } from './dosi'
import { dishAt } from './integrale'
import { SLOTS, type MenuDay } from './menu'
import type { Group, Recipe } from './types'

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

/**
 * Lista della spesa per i giorni indicati (tutti, se `dayIndex` è omesso).
 * Se nel gruppo ci sono vegetariani, per i piatti con carne o pesce si comprano le loro porzioni
 * dell'alternativa vegetariana; se ci sono celiaci, la loro parte degli ingredienti con glutine
 * diventa l'alternativa senza glutine (es. "Pasta senza glutine").
 */
export function shoppingList(days: MenuDay[], g: Group, dayIndex?: number, vegOk?: VegFilter): ShoppingItem[] {
  const items = new Map<string, ShoppingItem>()
  const people = g.persone
  const veg = Math.min(people, g.vegetariani ?? 0)
  const celiac = Math.min(people, g.celiaci ?? 0)

  const add = (name: string, unit: string, dose: number) => {
    const meta = info.get(name.toLowerCase())
    const key = `${name.toLowerCase()}|${unit}`
    const prev = items.get(key)
    if (prev) prev.dose += dose
    else items.set(key, { key, name: meta?.name ?? name, unit, dose, section: (meta?.sezione as Section) ?? 'Altro' })
  }
  const addRecipe = (r: Recipe, share: number) => {
    for (const ing of r.ingredients) {
      const meta = info.get(ing.name.toLowerCase())
      if (meta?.tipo === 'non_acquistare') continue
      if (ing.unit === 'qb') { add(ing.name, ing.unit, 0); continue }
      const total = totalDose(ing.dose, ing.unit, ing.name, g) * share
      const sg = meta?.senza_glutine && celiac > 0 && people > 0 ? (total * celiac) / people : 0
      if (sg > 0) add(meta!.senza_glutine!, ing.unit, roundMeal(sg, ing.unit))
      if (total - sg > 1e-9) add(ing.name, ing.unit, roundMeal(total - sg, ing.unit))
    }
  }

  const indexes = dayIndex === undefined ? days.map((_, i) => i) : [dayIndex]
  for (const i of indexes) {
    const day = days[i]
    for (const slot of SLOTS) {
      const r = dishAt(day, slot.key)
      if (!r) continue
      const alt = veg > 0 ? dishAt(day, slot.key, vegAlternative(days, i, slot.key, vegOk) ?? null) : undefined
      if (alt && people > 0) {
        if (people > veg) addRecipe(r, (people - veg) / people)
        addRecipe(alt, veg / people)
      } else addRecipe(r, 1)
    }
  }
  return [...items.values()].sort(
    (a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) || a.name.localeCompare(b.name, 'it'),
  )
}

/** Chilogrammi (o litri) di una voce della spesa; undefined per i q.b. o senza peso noto. */
export function itemKg(item: ShoppingItem): number | undefined {
  if (item.dose === 0) return undefined
  if (item.unit === 'gr' || item.unit === 'ml') return item.dose / 1000
  const w = info.get(item.name.toLowerCase())?.peso_unita
  return w ? (item.dose * w) / 1000 : undefined
}

/** Prezzo al kg/l: quello modificato dall'utente, se c'è, altrimenti quello indicativo. */
export function priceOf(name: string, overrides: Record<string, number> = {}): number | undefined {
  return overrides[name.toLowerCase()] ?? info.get(name.toLowerCase())?.prezzo
}

export function itemCost(item: ShoppingItem, overrides: Record<string, number> = {}): number | undefined {
  const kg = itemKg(item)
  const p = priceOf(item.name, overrides)
  return kg === undefined || p === undefined ? undefined : kg * p
}

export function totalCost(items: ShoppingItem[], overrides: Record<string, number> = {}): number {
  return items.reduce((sum, x) => sum + (itemCost(x, overrides) ?? 0), 0)
}

/**
 * Spunte della spesa: per ogni voce la quantità che c'era quando è stata spuntata (true per i q.b. e per le spunte
 * salvate fino alla 4.0.1).
 */
export type Checks = Record<string, boolean | number>

/** Le voci già prese: se poi la quantità aumenta (più persone, altri piatti) la voce torna da prendere. */
export function checkedItems(items: ShoppingItem[], checks: Checks): Record<string, boolean> {
  return Object.fromEntries(items.map((x) => {
    const c = checks[x.key]
    return [x.key, typeof c === 'number' ? x.dose <= c + 1e-6 : !!c]
  }))
}

export const euro = (n: number) => n.toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })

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
