import { ingredientOf, RECIPES } from './data'
import { recipeById, SLOTS, type MenuDay } from './menu'
import type { Recipe } from './types'

export const ALLERGENS: Record<string, string> = {
  glutine: 'glutine', crostacei: 'crostacei', uova: 'uova', pesce: 'pesce', arachidi: 'arachidi', soia: 'soia',
  latte: 'latte', frutta_guscio: 'frutta a guscio', sedano: 'sedano', senape: 'senape', sesamo: 'sesamo',
  solfiti: 'solfiti', lupini: 'lupini', molluschi: 'molluschi',
}

/** Allergeni presenti negli ingredienti della ricetta (senza ripetizioni, in ordine di elenco). */
export function recipeAllergens(r: Recipe): string[] {
  const found = new Set(r.ingredients.flatMap((i) => ingredientOf(i.name)?.allergeni ?? []))
  return Object.keys(ALLERGENS).filter((a) => found.has(a))
}

export function isVegetarian(r: Recipe): boolean {
  return r.ingredients.every((i) => ingredientOf(i.name)?.vegetariano !== false)
}

export function isGlutenFree(r: Recipe): boolean {
  return !recipeAllergens(r).includes('glutine')
}

/** Quali ricette vegetariane sono adatte a un certo giorno del menù (forno, stagione…). */
export type VegFilter = (r: Recipe, day: number) => boolean

/** Chiave in MenuDay dell'alternativa vegetariana scelta per uno slot. */
export const vegKey = (slot: string) => `${slot}~veg`

const VEG_BY_CATEGORY = new Map<string, Recipe[]>()
for (const r of RECIPES) {
  if (!r.auto || !isVegetarian(r)) continue
  VEG_BY_CATEGORY.set(r.category, [...(VEG_BY_CATEGORY.get(r.category) ?? []), r])
}

/** Ricette vegetariane della categoria, in ordine alfabetico (per i menu a tendina). */
export function vegetarianOptions(category: string): Recipe[] {
  return RECIPES.filter((r) => r.category === category && isVegetarian(r)).sort((a, b) => a.name.localeCompare(b.name, 'it'))
}

/**
 * Alternativa vegetariana per un piatto: quella scelta a mano se c'è, altrimenti quella indicata
 * dalla ricetta (alternativa_veg), altrimenti una ricetta vegetariana della stessa categoria non
 * ancora presente nel giorno, scelta in modo stabile (sempre la stessa per lo stesso giorno e pasto).
 * Restituisce undefined se il piatto è già vegetariano.
 */
export function vegAlternative(
  days: MenuDay[], i: number, slot: string, ok: VegFilter = () => true,
): Recipe | undefined {
  const day = days[i]
  const r = recipeById(day?.[slot])
  if (!r || isVegetarian(r)) return undefined
  const key = vegKey(slot)
  if (day[key] !== undefined) return recipeById(day[key])
  if (r.alternativa_veg) {
    const alt = RECIPES.find((x) => x.category === r.category && x.name === r.alternativa_veg)
    if (alt) return alt
  }
  const used = new Set(SLOTS.flatMap((s) => [day[s.key], i > 0 ? days[i - 1]?.[s.key] : null]))
  const all = VEG_BY_CATEGORY.get(r.category) ?? []
  const pool = [all.filter((x) => ok(x, i) && !used.has(x.id)), all.filter((x) => ok(x, i)), all].find((p) => p.length > 0) ?? []
  if (pool.length === 0) return undefined
  const hash = [...`${i}|${slot}|${r.id}`].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
  return pool[hash % pool.length]
}
