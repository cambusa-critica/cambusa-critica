import slotsJson from '@data/meal_slots.json'
import templatesJson from '@data/menu_templates.json'
import { RECIPES, slug } from './data'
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
  /** come nella 3.1: 0 = c'è forno/elettricità, 1 = no */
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

export function recipeById(id: string | null | undefined): Recipe | undefined {
  return id ? byId.get(id) : undefined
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
