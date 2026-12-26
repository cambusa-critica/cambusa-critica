import { recipeById, SLOTS, type MenuDay } from './menu'
import type { Recipe } from './types'

/** La pasta del menù: normale, integrale in un piatto sì e uno no, oppure sempre integrale. */
export type PastaMode = 'no' | 'alterni' | 'sempre'

const PASTA = 'pasta'
const PASTA_INTEGRALE = 'Pasta integrale'

/** Chiave in MenuDay: in questo posto la pasta è integrale ('si'). Vale solo se il piatto è di pasta. */
export const wholeKey = (slot: string) => `${slot}~int`
/** I posti in cui può esserci un piatto di pasta. */
export const PASTA_SLOTS = SLOTS.filter((s) => s.category === 'primo' || s.category === 'piatto_unico').map((s) => s.key)

export const isPastaDish = (r: Recipe | undefined): boolean => !!r?.ingredients.some((i) => i.name.toLowerCase() === PASTA)

/** true se il piatto di questo posto è di pasta e la si vuole integrale. */
export const isWhole = (day: MenuDay | undefined, slot: string, r = recipeById(day?.[slot])): boolean =>
  day?.[wholeKey(slot)] === 'si' && isPastaDish(r)

// per oggetto e non per id: una ricetta personale modificata è un oggetto nuovo
const cache = new WeakMap<Recipe, Recipe>()
/** La stessa ricetta con la pasta integrale al posto di quella normale. */
export function wholeRecipe(r: Recipe): Recipe {
  let w = cache.get(r)
  if (!w) {
    w = {
      ...r,
      flags: r.flags.includes('CEREALI') ? r.flags : [...r.flags, 'CEREALI'],
      ingredients: r.ingredients.map((i) => (i.name.toLowerCase() === PASTA ? { ...i, name: PASTA_INTEGRALE } : i)),
    }
    cache.set(r, w)
  }
  return w
}

/** La ricetta di un posto del menù (o la sua alternativa `alt`; null = nessuna), con la pasta integrale se è stata scelta. */
export function dishAt(day: MenuDay | undefined, slot: string, alt?: Recipe | null): Recipe | undefined {
  const r = alt === undefined ? recipeById(day?.[slot]) : alt ?? undefined
  return r && isWhole(day, slot, r) ? wholeRecipe(r) : r
}

/** Nome del piatto nel menù: "Pasta al pomodoro (integrale)". */
export const dishName = (day: MenuDay | undefined, slot: string, r = recipeById(day?.[slot])): string =>
  r ? `${r.name}${isWhole(day, slot, r) ? ' (integrale)' : ''}` : ''

/** Segna nel giorno dove la pasta è integrale, tenendo conto dei giorni precedenti se è «un piatto sì e uno no». */
export function setPasta(day: MenuDay, mode: PastaMode, previous: MenuDay[]): MenuDay {
  if (mode === 'no') return day
  const out = { ...day }
  if (mode === 'sempre') {
    // anche dove oggi non c'è pasta: se poi si cambia piatto, la scelta resta
    for (const s of PASTA_SLOTS) out[wholeKey(s)] = 'si'
    return out
  }
  const last = previous.flatMap((d) => PASTA_SLOTS.filter((s) => isPastaDish(recipeById(d[s]))).map((s) => isWhole(d, s))).at(-1)
  let next = !last
  for (const s of PASTA_SLOTS) {
    if (!isPastaDish(recipeById(day[s]))) continue
    if (next) out[wholeKey(s)] = 'si'
    next = !next
  }
  return out
}
