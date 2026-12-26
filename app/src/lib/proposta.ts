import { CATEGORIES, MONTHS, UNITS } from './data'
import { toDraft, toRecipe, type Personal } from './personali'
import { FOOD_GROUPS } from './valuta'
import type { Category } from './types'

export const CONTACT = 'cambusecritiche.ricette@gmail.com'
export { UNITS }

export interface Proposal {
  name: string
  category: Category
  /** per quante persone sono le dosi indicate */
  servings: number
  ingredients: { name: string; dose: string; unit: string }[]
  recipe: string
  time_min: string
  oven: boolean
  route: boolean
  months: number[]
  /** gruppi alimentari presenti (FRUTTA, LEGUMI…), servono al voto del menù */
  flags: string[]
  author: string
  notes: string
}

export const emptyProposal = (): Proposal => ({
  name: '', category: 'primo', servings: 4, ingredients: [{ name: '', dose: '', unit: 'gr' }],
  recipe: '', time_min: '', oven: false, route: false, months: MONTHS.map((_, i) => i + 1), flags: [], author: '', notes: '',
})

/** Il modulo già compilato con una ricetta personale: gruppi e stagione sono quelli ricavati dagli ingredienti. */
export function fromPersonal(p: Personal, branca: string): Proposal {
  const d = toDraft(p), r = toRecipe(p)
  const extra = p.ingredients.filter((i) => i.fuoriLista).map((i) => i.name)
  return {
    ...emptyProposal(), name: p.name, category: p.category, servings: p.servings,
    ingredients: d.ingredients.map(({ name, dose, unit }) => ({ name, dose, unit })),
    recipe: p.recipe, time_min: d.time_min, oven: p.oven, route: p.route, months: r.months_fresh, flags: r.flags,
    notes: `Dosi scritte per ${p.servings} ${branca} al campo.${extra.length > 0 ? ` Ingredienti fuori elenco: ${extra.join(', ')}.` : ''}`,
  }
}

const num = (s: string) => Number(s.replace(',', '.'))

/** Problemi che impediscono l'invio (vuoto = tutto a posto). */
export function validate(p: Proposal): string[] {
  const errors: string[] = []
  if (!p.name.trim()) errors.push('Manca il nome della ricetta.')
  if (!(p.servings >= 1)) errors.push('Indica per quante persone sono le dosi.')
  const ings = p.ingredients.filter((i) => i.name.trim())
  if (ings.length === 0) errors.push('Inserisci almeno un ingrediente.')
  for (const i of ings) {
    if (i.unit !== 'qb' && !(num(i.dose) > 0)) errors.push(`Manca la quantità di "${i.name.trim()}" (o scegli "q.b.").`)
  }
  if (!p.recipe.trim()) errors.push('Manca il procedimento.')
  return errors
}

/** La ricetta nel formato di data/recipes.json, con le dosi riportate a una persona. */
export function toRecipeJson(p: Proposal) {
  return {
    name: p.name.trim(),
    category: p.category,
    flags: p.flags,
    ele: p.oven ? 1 : 0,
    route: p.route ? 1 : 0,
    auto: true,
    time_min: num(p.time_min) || 0,
    calorie: null,
    months_fresh: p.months,
    ingredients: p.ingredients.filter((i) => i.name.trim()).map((i) => ({
      name: i.name.trim(),
      dose: i.unit === 'qb' ? 0 : Math.round((num(i.dose) / p.servings) * 100) / 100,
      unit: i.unit,
    })),
    recipe: p.recipe.trim(),
  }
}

/** Testo leggibile della proposta, con in fondo i dati per importarla. */
export function proposalText(p: Proposal): string {
  const cat = CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category
  const months = p.months.length === 12 ? 'tutto l’anno' : p.months.map((m) => MONTHS[m - 1]).join(', ')
  const lines = [
    `Ricetta: ${p.name.trim()}`,
    `Categoria: ${cat}`,
    `Dosi per ${p.servings} ${p.servings === 1 ? 'persona' : 'persone'}:`,
    ...p.ingredients.filter((i) => i.name.trim()).map((i) => `- ${i.name.trim()}: ${i.unit === 'qb' ? 'q.b.' : `${i.dose} ${i.unit}`}`),
    '',
    'Procedimento:',
    p.recipe.trim(),
    '',
    `Tempo di preparazione: ${p.time_min ? `${p.time_min} minuti` : 'non indicato'}`,
    `Serve il forno: ${p.oven ? 'sì' : 'no'} · Adatta alla route: ${p.route ? 'sì' : 'no'}`,
    `Stagionalità: ${months}`,
    `Contiene: ${p.flags.length ? p.flags.map((f) => FOOD_GROUPS.find((g) => g.flag === f)?.label ?? f).join(', ') : 'non indicato'}`,
    p.author.trim() && `Proposta da: ${p.author.trim()}`,
    p.notes.trim() && `Note: ${p.notes.trim()}`,
    '',
    '--- dati per Cambusa Critica (non modificare) ---',
    JSON.stringify(toRecipeJson(p)),
  ]
  return lines.filter((l) => l !== '').join('\n').replace('\nProcedimento:', '\n\nProcedimento:')
}

export function mailtoLink(p: Proposal): string {
  return `mailto:${CONTACT}?subject=${encodeURIComponent(`Proposta di ricetta: ${p.name.trim()}`)}&body=${encodeURIComponent(proposalText(p))}`
}
