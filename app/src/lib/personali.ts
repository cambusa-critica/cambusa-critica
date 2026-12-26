import aliasJson from '@data/alias-ingredienti.json'
import { CATEGORIES, CHOOSABLE, MONTHS, recipeKcal, SECTIONS, UNITS } from './data'
import { totalDose } from './dosi'
import { groupsOf, monthsOf, seasonal } from './gruppi'
import type { Branca, Category, Recipe, RecipeIngredient } from './types'

/**
 * Ricette personali («Le mie ricette»). Regole in docs/revisione-contenuti.md §6.1:
 * - ingredienti solo dall'elenco, il resto sono «aggiunte alla spesa» (`fuoriLista`);
 * - stanno in un elenco separato da RECIPES, che il generatore, le alternative vegetariane automatiche e i suggerimenti
 *   non leggono: si scelgono solo a mano;
 * - una ricetta usata da un menù non sparisce mai: se si elimina resta nascosta (`eliminata`).
 */
export interface Personal {
  /** `mia-…`: non cambia mai, è quello che i menù salvati ricordano */
  id: string
  name: string
  category: Category
  time_min: number
  /** le dosi sono scritte per queste persone di questa branca, al campo */
  servings: number
  branca: Branca
  ingredients: RecipeIngredient[]
  recipe: string
  oven: boolean
  route: boolean
  /** usa prodotti surgelati o in conserva: di stagione tutto l'anno */
  allYear: boolean
  eliminata?: true
}

export const MY_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'pane' && c.id !== 'frutta')
const BRANCHE: Branca[] = ['lc', 'eg', 'rs', 'coca']
/** kcal di una porzione di base (L/C) oltre le quali si avvisa: le supera meno di una ricetta ufficiale su dieci. */
export const KCAL_LIMITS: Partial<Record<Category, number>> = {
  colazione: 450, primo: 600, secondo: 400, contorno: 200, piatto_unico: 650, merenda: 350,
}

// --- ingredienti ---------------------------------------------------------------

const plain = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/’/g, "'").replace(/\s+/g, ' ')
const byName = new Map(CHOOSABLE.map((i) => [plain(i.name), i]))
/** Nomi di ingredienti cambiati dopo la pubblicazione: nome vecchio → nuovo. */
const INGREDIENT_ALIASES = new Map(Object.entries(aliasJson as Record<string, string>).map(([old, now]) => [plain(old), plain(now)]))

/** L'ingrediente dell'elenco con questo nome, senza badare a maiuscole, accenti e spazi. */
export const listed = (name: string) => byName.get(plain(name)) ?? byName.get(INGREDIENT_ALIASES.get(plain(name)) ?? '')

const common = (a: string, b: string) => { let n = 0; while (n < a.length && a[n] === b[n]) n++; return n }

/** Fino a 3 ingredienti dell'elenco con parole che cominciano allo stesso modo, dal più simile («zucchina» → Zucchine). */
export function similar(name: string): string[] {
  const words = plain(name).split(' ').filter((w) => w.length >= 4)
  const score = (n: string) => {
    const lengths = words.map((w) => Math.max(...plain(n).split(' ').map((x) => common(w, x))))
    // almeno una parola deve somigliare davvero: 4 lettere, e tutte meno le ultime due
    return lengths.some((l, k) => l >= Math.max(4, words[k].length - 2)) ? lengths.reduce((x, y) => x + y, 0) : 0
  }
  return CHOOSABLE.map((i) => ({ name: i.name, s: score(i.name) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).slice(0, 3).map((x) => x.name)
}

const isPiece = (unit: string) => unit !== 'gr' && unit !== 'ml' && unit !== 'qb'

// --- il modulo -------------------------------------------------------------------

export interface DraftRow {
  name: string
  dose: string
  unit: string
  /** messo tra le aggiunte alla spesa */
  extra: boolean
  reparto: string
  carnePesce: boolean | null
}
/** Come Personal, con i numeri ancora come testo. */
export interface Draft extends Omit<Personal, 'id' | 'time_min' | 'servings' | 'ingredients' | 'eliminata'> {
  time_min: string
  servings: string
  ingredients: DraftRow[]
}
export const emptyRow = (): DraftRow => ({ name: '', dose: '', unit: 'gr', extra: false, reparto: 'Secco', carnePesce: null })
export const emptyDraft = (): Draft => ({
  name: '', category: 'primo', time_min: '', servings: '10', branca: 'eg', ingredients: [emptyRow()], recipe: '',
  oven: false, route: false, allYear: false,
})

const num = (s: string) => (s.trim() ? Number(s.trim().replace(',', '.')) : NaN)
const filled = (d: Draft) => d.ingredients.filter((i) => i.name.trim())

/** Cosa manca per salvare (vuoto = tutto a posto). */
export function draftErrors(d: Draft): string[] {
  const e: string[] = []
  const rows = filled(d)
  if (!d.name.trim()) e.push('Manca il nome della ricetta.')
  const n = num(d.servings)
  if (!(n >= 1 && n <= 999)) e.push('Indica per quante persone sono le dosi.')
  if (!rows.some((i) => !i.extra && listed(i.name))) e.push("Serve almeno un ingrediente dell'elenco.")
  const seen = new Set<string>()
  for (const i of rows) {
    const name = i.name.trim(), ing = listed(name), key = plain(ing?.name ?? name)
    if (!i.extra && !ing) e.push(`«${name}» non è nell'elenco: scegline uno simile o mettilo tra le aggiunte alla spesa.`)
    if (i.unit !== 'qb' && !(num(i.dose) > 0 && num(i.dose) < 1e6)) e.push(`Manca la quantità di «${name}» (o scegli «q.b.»).`)
    if (ing && isPiece(i.unit) && !ing.peso_unita) e.push(`Per «${ing.name}» indica i grammi: l'app non sa quanto pesa un pezzo.`)
    if (seen.has(key)) e.push(`«${name}» compare due volte.`)
    seen.add(key)
  }
  return e
}

export function fromDraft(d: Draft, id: string): Personal {
  return {
    id, name: d.name.trim(), category: d.category, time_min: Math.round(num(d.time_min)) || 0, servings: Math.floor(num(d.servings)),
    branca: d.branca,
    ingredients: filled(d).map((i) => {
      const ing = listed(i.name)
      return {
        name: ing?.name ?? i.name.trim(), dose: i.unit === 'qb' ? 0 : num(i.dose), unit: i.unit,
        ...(!ing && { fuoriLista: { reparto: i.reparto, carnePesce: i.carnePesce } }),
      }
    }),
    recipe: d.recipe.trim(), oven: d.oven, route: d.route, allYear: d.allYear,
  }
}

const numIt = (n: number) => String(n).replace('.', ',')
export function toDraft(p: Personal): Draft {
  return {
    name: p.name, category: p.category, time_min: p.time_min ? String(p.time_min) : '', servings: String(p.servings), branca: p.branca,
    ingredients: p.ingredients.map((i) => ({
      ...emptyRow(), name: i.name, dose: i.unit === 'qb' ? '' : numIt(i.dose), unit: i.unit, extra: !!i.fuoriLista, ...i.fuoriLista,
    })),
    recipe: p.recipe, oven: p.oven, route: p.route, allYear: p.allYear,
  }
}

// --- dalla ricetta scritta a quella usata nell'app --------------------------------

/**
 * Dose di base (una persona, L/C) di una quantità scritta per il gruppo: l'inverso di totalDose, che per olio e aglio
 * non è proporzionale. Il ritocco finale evita che 500 g diventino 499,99… e poi, arrotondando per difetto, 490; non
 * serve per i pezzi, che si arrotondano per eccesso (2 diventerebbero 3).
 */
function baseDose(i: RecipeIngredient, p: Personal): number {
  if (i.unit === 'qb') return 0
  const eps = 1e-6
  return (i.dose / (totalDose(eps, i.unit, i.name, { branca: p.branca, persone: p.servings, activity: 1 }) / eps)) * (isPiece(i.unit) ? 1 : 1 + 1e-9)
}

export function toRecipe(p: Personal): Recipe {
  const ingredients = p.ingredients.map((i) => ({ ...i, dose: baseDose(i, p) }))
  const months = p.allYear ? MONTHS.map((_, i) => i + 1) : monthsOf(ingredients)
  return {
    id: p.id, name: p.name, category: p.category, flags: groupsOf(ingredients, p.category), ele: p.oven ? 1 : 0, route: p.route ? 1 : 0,
    auto: false, time_min: p.time_min, calorie: null, months_fresh: months, ingredients, recipe: p.recipe, mia: true,
    ...(p.eliminata && { eliminata: true as const }),
    ...(months.length === 0 && { nota_stagione: `Questi ingredienti non sono mai di stagione insieme: ${seasonal(ingredients).join(', ')}.` }),
    ...(p.allYear && monthsOf(ingredients).length < 12 && { nota_stagione: 'Con prodotti surgelati o in conserva, quindi va bene tutto l\'anno.' }),
  }
}

/** Le kcal della porzione di base se sono molte per la categoria, altrimenti undefined. */
export function tooRich(r: Recipe): { kcal: number; limit: number } | undefined {
  const kcal = recipeKcal(r), limit = KCAL_LIMITS[r.category]
  return limit !== undefined && kcal > limit ? { kcal, limit } : undefined
}

// --- controllo dei dati letti -------------------------------------------------------

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const text = (x: unknown, max: number) => (typeof x === 'string' ? x.slice(0, max) : '')
const positive = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x < 1e6
const ID = /^mia-[a-z0-9]{1,40}$/

/**
 * Una ricetta letta dal dispositivo o da un file; null se non si riconosce. Un ingrediente rinominato prende il nome
 * nuovo; un'aggiunta che nel frattempo è entrata nell'elenco diventa un ingrediente normale, e uno che non si conosce
 * (scritto con una versione più nuova) diventa un'aggiunta, così la ricetta resta leggibile.
 */
export function cleanPersonal(x: unknown): Personal | null {
  if (!isObj(x) || typeof x.id !== 'string' || !ID.test(x.id) || !text(x.name, 80).trim()) return null
  if (!MY_CATEGORIES.some((c) => c.id === x.category) || !Array.isArray(x.ingredients)) return null
  const ingredients: RecipeIngredient[] = []
  for (const i of x.ingredients.slice(0, 100)) {
    if (!isObj(i) || !text(i.name, 80).trim() || !positive(i.dose) || !UNITS.some((u) => u === i.unit)) continue
    const ing = listed(text(i.name, 80)), unit = i.unit as string
    // i pezzi di un'aggiunta entrata poi nell'elenco senza il peso di un pezzo non si saprebbero contare
    const known = ing && !(isPiece(unit) && !ing.peso_unita)
    const f = isObj(i.fuoriLista) ? i.fuoriLista : {}
    ingredients.push({
      name: known ? ing.name : text(i.name, 80).trim(), dose: i.dose, unit,
      ...(!known && { fuoriLista: {
        reparto: SECTIONS.find((s) => s === f.reparto) ?? 'Altro',
        carnePesce: ing ? ing.vegetariano === false : typeof f.carnePesce === 'boolean' ? f.carnePesce : null,
      } }),
    })
  }
  return {
    id: x.id, name: text(x.name, 80).trim(), category: x.category as Category, time_min: positive(x.time_min) ? Math.round(x.time_min) : 0,
    servings: positive(x.servings) && x.servings >= 1 ? Math.floor(x.servings) : 1, branca: BRANCHE.find((b) => b === x.branca) ?? 'eg',
    ingredients, recipe: text(x.recipe, 20000), oven: x.oven === true, route: x.route === true, allYear: x.allYear === true,
    ...(x.eliminata === true && { eliminata: true as const }),
  }
}

// --- elenco salvato sul dispositivo --------------------------------------------------

const KEY = 'cc:mie-ricette'
const DAMAGED_KEY = 'cc:mie-ricette-danneggiate'
/** Evento della finestra: le ricette personali sono cambiate. */
const CHANGED = 'cc:mie-ricette-changed'

const newPersonalId = () => `mia-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

let cache: { text: string | null; list: Personal[]; recipes: Map<string, Recipe> } | undefined

/** L'elenco salvato, riletto solo se è cambiato. Quello che non si riesce a leggere si mette da parte, non si perde. */
function read() {
  let raw: string | null = null
  try { raw = localStorage.getItem(KEY) } catch { /* memoria non disponibile */ }
  if (cache && cache.text === raw) return cache
  let list: Personal[] = []
  if (raw !== null) {
    let damaged = false
    try {
      const x: unknown = JSON.parse(raw)
      if (Array.isArray(x)) {
        list = x.map(cleanPersonal).filter((p): p is Personal => p !== null)
        damaged = list.length < x.length
      } else damaged = true
    } catch { damaged = true }
    if (damaged) {
      try {
        localStorage.setItem(`${DAMAGED_KEY}-${Date.now().toString(36)}`, raw)
        raw = JSON.stringify(list)
        localStorage.setItem(KEY, raw)
      } catch { /* memoria piena */ }
    }
  }
  cache = { text: raw, list, recipes: new Map(list.map((p) => [p.id, toRecipe(p)])) }
  return cache
}

/** Salva l'elenco. Se la memoria è piena lancia un errore: la ricetta non va persa in silenzio. */
function write(list: Personal[]) {
  localStorage.setItem(KEY, JSON.stringify(list))
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGED))
}

export const loadPersonals = (): Personal[] => read().list
export const personalById = (id: string | undefined): Personal | undefined => read().list.find((p) => p.id === id)
/** La ricetta con questo id, anche se eliminata (i menù che la usano devono continuare a mostrarla). */
export const personalRecipe = (id: string): Recipe | undefined => (id.startsWith('mia-') ? read().recipes.get(id) : undefined)
/** Le ricette personali da mostrare negli elenchi, in ordine alfabetico. */
export const personalRecipes = (): Recipe[] =>
  [...read().recipes.values()].filter((r) => !r.eliminata).sort((a, b) => a.name.localeCompare(b.name, 'it'))

/** Aggiunge una ricetta, o sostituisce quella con lo stesso id; restituisce l'id. */
export function savePersonal(d: Draft, id: string = newPersonalId()): string {
  const p = fromDraft(d, id)
  const list = loadPersonals()
  write(list.some((x) => x.id === id) ? list.map((x) => (x.id === id ? p : x)) : [p, ...list])
  return id
}

/** true se un menù salvato (o la copia per «Annulla modifiche») usa la ricetta: si cerca l'id in tutto quello che è salvato. */
export function isUsed(id: string): boolean {
  for (let k = 0; k < localStorage.length; k++) {
    const key = localStorage.key(k)
    if (key?.startsWith('cc:') && !key.startsWith(KEY) && localStorage.getItem(key)?.includes(id)) return true
  }
  return false
}

/** Elimina una ricetta. Se un menù la usa resta nascosta, così il menù continua a mostrarla. */
export function removePersonal(id: string) {
  write(loadPersonals()
    .map((p) => (p.id === id ? { ...p, eliminata: true as const } : p))
    .filter((p) => !p.eliminata || isUsed(p.id)))
}

export function restorePersonal(id: string) {
  write(loadPersonals().map((p) => {
    if (p.id !== id) return p
    const { eliminata: _, ...rest } = p
    return rest
  }))
}

/**
 * Ricette arrivate con il file di un menù: restituisce l'elenco di quelle da aggiungere e, per ogni id del file, l'id da
 * usare qui. Una ricetta uguale a una già presente non si duplica; se l'id c'è già ma la ricetta è diversa (modificata
 * da una delle due parti) ne prende uno nuovo, così non si tocca quella di chi importa.
 */
export function mergePersonals(incoming: unknown): { add: Personal[]; ids: Map<string, string> } {
  const add: Personal[] = []
  const ids = new Map<string, string>()
  const content = ({ id: _, eliminata: _e, ...p }: Personal) => JSON.stringify(p)
  for (const x of Array.isArray(incoming) ? incoming.slice(0, 500) : []) {
    const p = cleanPersonal(x)
    if (!p || ids.has(p.id)) continue
    delete p.eliminata
    const mine = loadPersonals()
    const same = mine.find((m) => m.id === p.id && content(m) === content(p)) ?? mine.find((m) => content(m) === content(p))
    if (same) { ids.set(p.id, same.id); continue }
    const id = mine.some((m) => m.id === p.id) ? newPersonalId() : p.id
    ids.set(p.id, id)
    add.push({ ...p, id })
  }
  return { add, ids }
}

export function addPersonals(list: Personal[]) {
  if (list.length > 0) write([...list, ...loadPersonals()])
}

/** Avvisa quando le ricette personali cambiano, da questa scheda o da un'altra; restituisce la funzione per smettere. */
export function onPersonalsChange(f: () => void): () => void {
  const onStorage = (e: StorageEvent) => { if (e.key === KEY || e.key === null) f() }
  window.addEventListener(CHANGED, f)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGED, f)
    window.removeEventListener('storage', onStorage)
  }
}
