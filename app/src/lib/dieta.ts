import { ingredientOf, RECIPES } from './data'
import { recipeById, SLOTS, type MenuDay } from './menu'
import type { Recipe } from './types'

export const ALLERGENS: Record<string, string> = {
  glutine: 'glutine', crostacei: 'crostacei', uova: 'uova', pesce: 'pesce', arachidi: 'arachidi', soia: 'soia',
  latte: 'latte', frutta_guscio: 'frutta a guscio', sedano: 'sedano', senape: 'senape', sesamo: 'sesamo',
  solfiti: 'solfiti', lupini: 'lupini', molluschi: 'molluschi',
}

/** Allergeni presenti negli ingredienti della ricetta (senza ripetizioni, in ordine di elenco). */
export function recipeAllergens(r: Recipe): string[] {
  const found = new Set(r.ingredients.flatMap((i) => ingredientOf(i.name)?.allergeni ?? []))
  return Object.keys(ALLERGENS).filter((a) => found.has(a))
}

/**
 * Va letta l'etichetta: prodotti confezionati che secondo la marca possono contenere glutine o altri allergeni (es. il
 * brodo) e le aggiunte alla spesa delle ricette personali, di cui l'app non conosce gli allergeni.
 */
export function needsLabel(name: string): boolean {
  const i = ingredientOf(name)
  return !i || !!i.etichetta
}

/** Gli ingredienti della ricetta di cui controllare l'etichetta. */
export function labelIngredients(r: Recipe): string[] {
  return r.ingredients.filter((i) => needsLabel(i.name)).map((i) => i.name.toLowerCase())
}

/** Le aggiunte alla spesa di una ricetta personale: allergeni non controllati. */
export function uncheckedIngredients(r: Recipe): string[] {
  return r.ingredients.filter((i) => i.fuoriLista).map((i) => i.name)
}

/** Un'aggiunta alla spesa è vegetariana solo se chi l'ha scritta ha indicato che non contiene carne o pesce. */
export function isVegetarian(r: Recipe): boolean {
  return r.ingredients.every((i) => (i.fuoriLista ? i.fuoriLista.carnePesce === false : ingredientOf(i.name)?.vegetariano !== false))
}

/** Avviso per i testi condivisi e per la stampa, quando nel gruppo ci sono celiaci (nelle pagine: AvvisoCeliaci). */
export const AVVISO_CELIACI = 'Attenzione: ricette e menù non sono pensati per celiaci. L\'app fa solo un filtro sugli ingredienti che non dovrebbero '
  + 'contenere glutine: può sbagliare, e non sa niente di marche e contaminazioni. Controlla ogni etichetta e decidi con la famiglia.'

/**
 * Nessun ingrediente con glutine tra quelli noti; mai per le ricette con aggiunte di cui non si conoscono gli allergeni. Non vuol
 * dire «senza glutine», che per un prodotto è una dicitura di legge: nell'app non si scrive mai così di una ricetta.
 */
export function noKnownGluten(r: Recipe): boolean {
  return !recipeAllergens(r).includes('glutine') && uncheckedIngredients(r).length === 0
}

/** Quali ricette vegetariane sono adatte a un certo giorno del menù (forno, stagione…). */
export type VegFilter = (r: Recipe, day: number) => boolean

/** Chiave in MenuDay dell'alternativa vegetariana scelta per uno slot. */
export const vegKey = (slot: string) => `${slot}~veg`

/**
 * Chiave in MenuDay dell'alternativa vegetariana scelta in automatico, fissata quando il menù viene salvato,
 * nella forma "piatto>alternativa": così una versione nuova dell'app, con più ricette, non la cambia.
 * Vale solo finché nello slot c'è lo stesso piatto.
 */
export const vegAutoKey = (slot: string) => `${slot}~vegauto`
export const isVegAutoKey = (k: string) => k.endsWith('~vegauto')

const VEG_BY_CATEGORY = new Map<string, Recipe[]>()
for (const r of RECIPES) {
  // quelle solo per la route si propongono solo se indicate da una ricetta (alternativa_veg)
  if (!r.auto || r.solo_route || !isVegetarian(r)) continue
  VEG_BY_CATEGORY.set(r.category, [...(VEG_BY_CATEGORY.get(r.category) ?? []), r])
}

/** Ricette vegetariane della categoria, in ordine alfabetico (per i menu a tendina). */
export function vegetarianOptions(category: string, list: Recipe[] = RECIPES): Recipe[] {
  return list.filter((r) => r.category === category && isVegetarian(r)).sort((a, b) => a.name.localeCompare(b.name, 'it'))
}

/**
 * Alternativa vegetariana per un piatto: quella scelta a mano se c'è, altrimenti quella indicata
 * dalla ricetta (alternativa_veg), altrimenti una ricetta vegetariana della stessa categoria non
 * ancora presente nel giorno, scelta in modo stabile (sempre la stessa per lo stesso giorno e pasto).
 * Restituisce undefined se il piatto è già vegetariano.
 */
export function vegAlternative(
  days: MenuDay[], i: number, slot: string, ok: VegFilter = () => true,
): Recipe | undefined {
  const day = days[i]
  const r = recipeById(day?.[slot])
  if (!r || isVegetarian(r)) return undefined
  const key = vegKey(slot)
  if (day[key] !== undefined) return recipeById(day[key])
  const frozen = day[vegAutoKey(slot)]
  if (frozen) {
    const [main, alt] = frozen.split('>')
    const f = main === r.id ? recipeById(alt) : undefined
    if (f && f.category === r.category && isVegetarian(f)) return f
  }
  if (r.alternativa_veg) {
    const alt = RECIPES.find((x) => x.category === r.category && x.name === r.alternativa_veg)
    if (alt) return alt
  }
  const used = new Set(SLOTS.flatMap((s) => [day[s.key], i > 0 ? days[i - 1]?.[s.key] : null]))
  const all = VEG_BY_CATEGORY.get(r.category) ?? []
  const pool = [all.filter((x) => ok(x, i) && !used.has(x.id)), all.filter((x) => ok(x, i)), all].find((p) => p.length > 0) ?? []
  if (pool.length === 0) return undefined
  const hash = [...`${i}|${slot}|${r.id}`].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
  return pool[hash % pool.length]
}

/**
 * Fissa nei giorni le alternative vegetariane scelte in automatico (vedi vegAutoKey). Restituisce gli
 * stessi oggetti se non cambia niente.
 */
export function freezeVeg(days: MenuDay[], ok: VegFilter = () => true): MenuDay[] {
  let changed = false
  const out = days.map((day, i) => {
    let next = day
    for (const s of SLOTS) {
      const ak = vegAutoKey(s.key)
      const r = recipeById(day[s.key])
      const alt = r && day[vegKey(s.key)] === undefined ? vegAlternative(days, i, s.key, ok) : undefined
      const value = r && alt ? `${r.id}>${alt.id}` : undefined
      if (day[ak] === value || (value === undefined && !(ak in day))) continue
      if (next === day) next = { ...day }
      if (value === undefined) delete next[ak]
      else next[ak] = value
      changed = true
    }
    return next
  })
  return changed ? out : days
}

/** Toglie le alternative fissate (es. quando cambiano le date o le opzioni del menù). */
export function unfreezeVeg(days: MenuDay[]): MenuDay[] {
  return days.map((d) => Object.fromEntries(Object.entries(d).filter(([k]) => !isVegAutoKey(k))))
}
