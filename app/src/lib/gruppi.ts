import stagionalita from '@data/stagionalita.json'
import { ingredientOf } from './data'
import type { Category, RecipeIngredient } from './types'

/**
 * Da quanti grammi a porzione (dose di base, L/C) un gruppo alimentare «conta» in una ricetta personale. Le soglie sono
 * tarate sui gruppi assegnati a mano alle ricette ufficiali, che fanno fede (vedi personali.test.ts e
 * docs/revisione-contenuti.md §6.1). Pelati, passata e concentrato non hanno gruppo: sono il sugo, non la verdura.
 */
const THRESHOLDS: Record<string, number> = {
  FRUTTA: 70, VERDURA: 60, LEGUMI: 55, PESCE: 30, CARNEROSSA: 20, CARNEBIANCA: 20, DESSERT: 10, UOVA: 45, FORMAGGIO: 16,
  AFFETTATO: 15, PATATE: 50,
}
/** Come nelle ricette ufficiali: almeno 20 g di un ingrediente integrale (lo controlla anche tools/check_data.py). */
const WHOLEGRAIN = 20

/** I gruppi alimentari di una ricetta, ricavati dagli ingredienti dell'elenco (dosi di base). */
export function groupsOf(ingredients: RecipeIngredient[], category: Category): string[] {
  const grams: Record<string, number> = {}
  let whole = false
  for (const i of ingredients) {
    const ing = i.fuoriLista ? undefined : ingredientOf(i.name)
    if (!ing) continue
    const g = i.unit === 'gr' || i.unit === 'ml' ? i.dose : i.unit === 'qb' ? 0 : i.dose * (ing.peso_unita ?? 0)
    if (ing.integrale && g >= WHOLEGRAIN - 1e-6) whole = true
    if (ing.gruppo) grams[ing.gruppo] = (grams[ing.gruppo] ?? 0) + g * (ing.secco ? 2.5 : 1)
  }
  const out = Object.keys(THRESHOLDS).filter((f) =>
    // lo zucchero conta come dolce solo a merenda: a colazione pane e marmellata non è un dolce
    (f !== 'DESSERT' || category === 'merenda') && (grams[f] ?? 0) >= THRESHOLDS[f] - 1e-6)
  return whole ? [...out, 'CEREALI'] : out
}

const calendar = new Map([...stagionalita.frutta, ...stagionalita.verdura].map((x) => [x.name, x.mesi]))
const YEAR = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const monthsOfOne = (i: RecipeIngredient) => calendar.get((!i.fuoriLista && ingredientOf(i.name)?.calendario) || '')

/** I mesi in cui tutti gli ingredienti freschi sono di stagione; vuoto se non ce n'è uno in comune. */
export const monthsOf = (ingredients: RecipeIngredient[]): number[] =>
  YEAR.filter((m) => ingredients.every((i) => monthsOfOne(i)?.includes(m) ?? true))

/** Gli ingredienti che hanno una stagione. */
export const seasonal = (ingredients: RecipeIngredient[]): string[] =>
  ingredients.filter((i) => (monthsOfOne(i)?.length ?? 12) < 12).map((i) => i.name.toLowerCase())
