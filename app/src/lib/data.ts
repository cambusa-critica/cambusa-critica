import ingredientsJson from '@data/ingredients.json'
import recipesJson from '@data/recipes.json'
import type { Category, Ingredient, Recipe } from './types'

export const CATEGORIES: { id: Category; label: string; plural: string }[] = [
  { id: 'colazione', label: 'Colazione', plural: 'Colazioni' },
  { id: 'primo', label: 'Primo', plural: 'Primi' },
  { id: 'secondo', label: 'Secondo', plural: 'Secondi' },
  { id: 'contorno', label: 'Contorno', plural: 'Contorni' },
  { id: 'piatto_unico', label: 'Piatto unico', plural: 'Piatti unici' },
  { id: 'frutta', label: 'Frutta', plural: 'Frutta' },
  { id: 'pane', label: 'Pane', plural: 'Pane' },
  { id: 'merenda', label: 'Merenda', plural: 'Merende' },
]

export function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

/** Le voci "NIENTE" servono solo come segnaposto nei menu: non sono ricette vere. */
export const RECIPES: Recipe[] = (recipesJson as Omit<Recipe, 'id'>[])
  .filter((r) => r.name !== 'NIENTE')
  .map((r) => ({ ...r, id: `${r.category}--${slug(r.name)}` }))

export const INGREDIENTS: Ingredient[] = ingredientsJson as Ingredient[]

const ingredientByName = new Map(INGREDIENTS.map((i) => [i.name.toLowerCase(), i]))
export function ingredientOf(name: string): Ingredient | undefined {
  return ingredientByName.get(name.toLowerCase())
}

/** Gli ingredienti della ricetta da tenere in frigo (vuoto = si può fare anche senza). */
export function fridgeIngredients(r: Recipe): string[] {
  return r.ingredients.filter((i) => ingredientOf(i.name)?.frigo).map((i) => i.name.toLowerCase())
}

/**
 * kcal di una porzione di ricetta (dosi di base, L/C). Gli ingredienti a pezzi
 * (unità, spicchi, bustine) si convertono in grammi con il loro peso medio.
 */
export function recipeKcal(r: Recipe): number {
  return r.ingredients.reduce((sum, i) => {
    const ing = ingredientOf(i.name)
    if (!ing) return sum
    const grams = i.unit === 'gr' || i.unit === 'ml' ? i.dose : ing.peso_unita ? i.dose * ing.peso_unita : 0
    return sum + (grams * ing.kcal) / 100
  }, 0)
}

/** Costo indicativo di una porzione (dosi di base) con i prezzi degli ingredienti. */
export function recipeCost(r: Recipe): number {
  return r.ingredients.reduce((sum, i) => {
    const ing = ingredientOf(i.name)
    if (!ing?.prezzo) return sum
    const grams = i.unit === 'gr' || i.unit === 'ml' ? i.dose : ing.peso_unita ? i.dose * ing.peso_unita : 0
    return sum + (grams / 1000) * ing.prezzo
  }, 0)
}

export const MONTHS = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
