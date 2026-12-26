export type Category =
  | 'colazione' | 'primo' | 'secondo' | 'contorno'
  | 'piatto_unico' | 'frutta' | 'pane' | 'merenda'

export interface RecipeIngredient {
  name: string
  /** dose per una persona (bambino/a di riferimento, vedi dosi.ts) */
  dose: number
  unit: string
  /** solo nelle ricette personali: scritto a mano, non è nell'elenco degli ingredienti. Va solo nella spesa. */
  fuoriLista?: { reparto: string; /** null = chi l'ha scritto non lo sa */ carnePesce: boolean | null }
}

export interface Recipe {
  id: string
  name: string
  category: Category
  flags: string[]
  /** 1 = serve il forno (nella 3.1: forno/elettricità; dal 19/12/2026 solo forno, frullatore e passaverdura hanno un'alternativa a mano) */
  ele: number
  /** 1 = adatta alla route (cucina da campo minimale) */
  route: number
  /** true = pensata per la route (prodotti in scatola, cucina minima): il generatore la propone solo in route */
  solo_route?: boolean
  /** false = mai proposta dal generatore automatico (pranzi al sacco, trapper, frutta delicata) */
  auto: boolean
  time_min: number
  calorie: number | null
  months_fresh: number[]
  ingredients: RecipeIngredient[]
  recipe: string
  /** nome della ricetta vegetariana (stessa categoria) da proporre al suo posto */
  alternativa_veg?: string
  /** come cucinarla fuori stagione (es. con verdure surgelate o di stagione al posto di quelle indicate) */
  nota_stagione?: string
  /** ricetta scritta dall'utente (vedi personali.ts): non è in RECIPES e il generatore non la vede */
  mia?: true
  /** ricetta personale eliminata, ma tenuta perché un menù la usa ancora */
  eliminata?: true
}

export interface Ingredient {
  name: string
  /** kcal per 100 g */
  kcal: number
  /** peso medio in grammi (parte edibile) di un pezzo, per gli ingredienti in unità/spicchi/bustine */
  peso_unita?: number
  /** false per carne, pesce e salumi */
  vegetariano?: boolean
  /** allergeni del Reg. UE 1169/2011 (glutine, latte, uova, pesce, frutta_guscio, …) */
  allergeni?: string[]
  /** true = prodotto confezionato che secondo la marca può contenere glutine o altri allergeni: va letta l'etichetta */
  etichetta?: boolean
  /** nome dell'ingrediente da usare al suo posto per i celiaci */
  senza_glutine?: string
  /** prezzo indicativo in € al kg (al litro per i liquidi) */
  prezzo?: number
  /** origine del valore energetico, es. "CREA 005000 – Aglio" */
  fonte?: string
  note?: string
  /** 'materiale' = non alimentare; 'non_acquistare' = escluso dalla spesa (es. acqua) */
  tipo?: string
  /** true = cereale integrale o in chicchi: conta per i «Cereali integrali» del voto */
  integrale?: boolean
  /** gruppo alimentare (gli stessi di `flags` delle ricette): serve a ricavare i gruppi delle ricette personali */
  gruppo?: string
  /** true = legume secco: cotto pesa circa 2,5 volte tanto */
  secco?: boolean
  /** true = va tenuto in frigo (carne e pesce freschi, latticini freschi, affettati, pasta fresca) */
  frigo?: boolean
  /** reparto della lista della spesa */
  sezione: string
  /** voce del calendario di stagionalità (data/stagionalita.json) per frutta e verdura fresche */
  calendario?: string
}

export type Branca = 'lc' | 'eg' | 'rs' | 'coca'

/** 0 = sedentaria, 1 = campo scout, 2 = route (solo R/S) */
export type Activity = 0 | 1 | 2

export interface Group {
  branca: Branca
  /** numero di partecipanti (fino a dicembre 2026 erano divisi in maschi e femmine) */
  persone: number
  activity: Activity
  /** quanti, tra i partecipanti, mangiano vegetariano */
  vegetariani?: number
  /** quanti, tra i partecipanti, sono celiaci */
  celiaci?: number
}
