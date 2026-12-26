import aliasJson from '@data/alias-ricette.json'
import slotsJson from '@data/meal_slots.json'
import templatesJson from '@data/menu_templates.json'
import { RECIPES, slug } from './data'
import { personalRecipe } from './personali'
import type { Activity, Branca, Category, Recipe } from './types'

export type Meal = 'colazione' | 'pranzo' | 'merenda' | 'cena'
export interface Slot { key: string; meal: Meal; category: Category; label: string }

/** I 14 "posti" di una giornata: colazione, 6 per il pranzo, merenda, 6 per la cena. */
export const SLOTS = slotsJson as Slot[]
export const MEALS: { id: Meal; label: string }[] = [
  { id: 'colazione', label: 'Colazione' },
  { id: 'pranzo', label: 'Pranzo' },
  { id: 'merenda', label: 'Merenda' },
  { id: 'cena', label: 'Cena' },
]

/** Un giorno di menu: per ogni slot l'id della ricetta, o null se vuoto. */
export type MenuDay = Record<string, string | null>

export interface MenuTemplate {
  id: string
  nome: string
  branca: Branca
  durata: number
  autore: string
  stagione: string
  descrizione: string
  activity: Activity
  /** come nella 3.1: 0 = c'è il forno, 1 = no */
  ele: number
  mese_min?: number
  mese_max?: number
  days: MenuDay[]
}

interface RawTemplate {
  nome: string; branca: string; durata: number; autore: string; stagione?: string
  descrizione: string; activity: number; ele: number; mese_min?: number; mese_max?: number; ricette: Record<string, string>[]
}

const byCategoryName = new Map(RECIPES.map((r) => [`${r.category}|${r.name}`, r]))
const byId = new Map(RECIPES.map((r) => [r.id, r]))

/**
 * Vecchi id di ricette rinominate o accorpate → id attuale. I menù salvati dagli utenti contengono gli id:
 * quando una ricetta cambia nome o categoria, il vecchio id va aggiunto qui (vedi docs/stato-progetto.md).
 */
export const RECIPE_ALIASES: Record<string, string> = aliasJson

export function recipeById(id: string | null | undefined): Recipe | undefined {
  return id ? byId.get(id) ?? byId.get(RECIPE_ALIASES[id]) ?? personalRecipe(id) : undefined
}

export const TEMPLATES: MenuTemplate[] = (templatesJson as RawTemplate[]).map((t) => ({
  id: slug(`${t.nome} ${t.branca}`),
  nome: t.nome,
  branca: t.branca.toLowerCase() as Branca,
  durata: t.durata,
  autore: t.autore,
  stagione: t.stagione ?? '',
  descrizione: t.descrizione,
  activity: t.activity as Activity,
  ele: t.ele,
  mese_min: t.mese_min,
  mese_max: t.mese_max,
  days: t.ricette.map((d) =>
    Object.fromEntries(
      SLOTS.map((s) => [s.key, byCategoryName.get(`${s.category}|${d[s.key]}`)?.id ?? null]),
    ),
  ),
}))

export const BRANCA_LABEL: Record<Branca, string> = {
  lc: 'L/C', eg: 'E/G', rs: 'R/S', coca: 'Co.Ca.',
}

/** I pranzi al sacco e trapper: non si sostituiscono quando si ripete un piatto. */
const isPackedLunch = (id: string | null | undefined) => {
  const r = recipeById(id)
  return !!r && !r.mia && r.category === 'primo' && r.name.startsWith('Pranzo ')
}

/**
 * Ripete il piatto del giorno `i` in un pasto negli altri giorni ('tutti') o un giorno sì e uno no
 * ('alterni'), con la sua eventuale alternativa vegetariana. Tocca solo i giorni in cui quel posto è
 * già usato: niente colazione il primo giorno, niente cena l'ultimo, pranzi al sacco e trapper intatti.
 */
export function repeatDish(days: MenuDay[], i: number, slot: string, mode: 'tutti' | 'alterni'): MenuDay[] {
  const id = days[i][slot]
  const vk = `${slot}~veg`
  return days.map((d, j) => {
    if (j === i || d[slot] == null || isPackedLunch(d[slot])) return d
    if (mode === 'alterni' && Math.abs(j - i) % 2 === 1) return d
    const next: MenuDay = { ...d, [slot]: id }
    // con la sua alternativa vegetariana e la scelta della pasta integrale
    for (const k of [vk, `${slot}~int`]) {
      if (days[i][k] !== undefined) next[k] = days[i][k]
      else delete next[k]
    }
    return next
  })
}

/** Giorni (da 0) con almeno un piatto del gruppo alimentare `flag`, per segnarli nella striscia dei giorni. */
export function markedDays(days: MenuDay[], flag: string): number[] {
  return days.flatMap((d, i) => (SLOTS.some((s) => recipeById(d[s.key])?.flags.includes(flag)) ? [i] : []))
}
