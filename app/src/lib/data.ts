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

const kcalByName = new Map(INGREDIENTS.map((i) => [i.name.toLowerCase(), i.kcal]))
export function kcalOf(name: string): number | undefined {
  return kcalByName.get(name.toLowerCase())
}

export const MONTHS = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']
