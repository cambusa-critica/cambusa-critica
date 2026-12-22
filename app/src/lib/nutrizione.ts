import { ingredientOf } from './data'
import { totalDose } from './dosi'
import { dishAt } from './integrale'
import { SLOTS, type MenuDay } from './menu'
import type { Group, Ingredient, Recipe } from './types'

/** Grammi di una quantità: g e ml (1 ml ≈ 1 g) o pezzi con il loro peso medio; 0 se non si sa. */
export function grams(dose: number, unit: string, ing: Ingredient | undefined): number {
  if (unit === 'gr' || unit === 'ml') return dose
  return ing?.peso_unita ? dose * ing.peso_unita : 0
}

/**
 * kcal a persona di una ricetta con le dosi del gruppo (branca e attività), calcolate come per la spesa.
 */
export function recipeKcalFor(r: Recipe, g: Group): number {
  const n = Math.max(1, g.persone)
  const group = { ...g, persone: n }
  return r.ingredients.reduce((sum, i) => {
    const ing = ingredientOf(i.name)
    if (!ing || i.unit === 'qb') return sum
    return sum + (grams(totalDose(i.dose, i.unit, i.name, group) / n, i.unit, ing) * ing.kcal) / 100
  }, 0)
}

/** kcal a persona di una giornata del menù (piatti principali, senza le alternative vegetariane). */
export function dayKcal(day: MenuDay, g: Group): number {
  return SLOTS.reduce((sum, s) => {
    const r = dishAt(day, s.key)
    return r ? sum + recipeKcalFor(r, g) : sum
  }, 0)
}

/**
 * Peso degli ingredienti di una ricetta per il gruppo (per lo zaino in route): kg da portare e litri
 * d'acqua per cucinarla, che di solito si trova sul posto. `share` è la parte del gruppo che la mangia.
 */
export function recipeWeight(r: Recipe, g: Group, share = 1): { kg: number; acqua: number } {
  let kg = 0
  let acqua = 0
  for (const i of r.ingredients) {
    const ing = ingredientOf(i.name)
    if (!ing || i.unit === 'qb' || ing.tipo === 'materiale') continue
    const w = grams(totalDose(i.dose, i.unit, i.name, g) * share, i.unit, ing) / 1000
    if (ing.tipo === 'non_acquistare') acqua += w
    else kg += w
  }
  return { kg, acqua }
}

/** "1,2 kg", "350 g": peso leggibile. */
export function formatKg(kg: number): string {
  if (kg < 1) return `${Math.round(kg * 100) * 10} g`
  return `${(Math.round(kg * 10) / 10).toLocaleString('it-IT')} kg`
}

/** "2.350 kcal" */
export const formatKcal = (k: number) => `${(Math.round(k / 10) * 10).toLocaleString('it-IT')} kcal`
