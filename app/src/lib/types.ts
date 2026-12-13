export type Category =
  | 'colazione' | 'primo' | 'secondo' | 'contorno'
  | 'piatto_unico' | 'frutta' | 'pane' | 'merenda'

export interface RecipeIngredient {
  name: string
  /** dose per una persona (bambino/a di riferimento, vedi dosi.ts) */
  dose: number
  unit: string
}

export interface Recipe {
  id: string
  name: string
  category: Category
  flags: string[]
  /** 1 = serve forno/elettricità */
  ele: number
  /** 1 = adatta alla route (cucina da campo minimale) */
  route: number
  /** false = mai proposta dal generatore automatico (pranzi al sacco, trapper, frutta delicata) */
  auto: boolean
  time_min: number
  calorie: number | null
  months_fresh: number[]
  ingredients: RecipeIngredient[]
  recipe: string
}

export interface Ingredient {
  name: string
  /** kcal per 100 g */
  kcal: number
  /** peso medio in grammi (parte edibile) di un pezzo, per gli ingredienti in unità/spicchi/bustine */
  peso_unita?: number
  /** origine del valore energetico, es. "CREA 005000 – Aglio" */
  fonte?: string
  note?: string
  /** 'materiale' = non alimentare; 'non_acquistare' = escluso dalla spesa (es. acqua) */
  tipo?: string
  /** reparto della lista della spesa */
  sezione: string
}

export type Branca = 'lc' | 'eg' | 'rs' | 'coca'

/** 0 = sedentaria, 1 = campo scout, 2 = route (solo R/S) */
export type Activity = 0 | 1 | 2

export interface Group {
  branca: Branca
  male: number
  female: number
  activity: Activity
}
