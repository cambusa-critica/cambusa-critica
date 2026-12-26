import { isNative, nativeShareFile } from './native'
import { normalizeGroup } from './dosi'
import { RECIPES, slug } from './data'
import { DEFAULT_SLOTS, dayDate, eligible, type MenuOptions } from './genera'
import { freezeVeg, vegAutoKey, vegKey } from './dieta'
import { mergePersonals, personalById, type Personal } from './personali'
import type { Branca, Group } from './types'
import { PASTA_SLOTS, wholeKey } from './integrale'
import { RECIPE_ALIASES, recipeById, SLOTS, type MenuDay } from './menu'

/** Tutte le chiavi di un giorno: gli slot e le relative alternative vegetariane. */
const DAY_KEYS = SLOTS.flatMap((s) => [s.key, vegKey(s.key)])

/** Un menù dell'utente, salvato sul dispositivo. */
export interface SavedMenu {
  id: string
  name: string
  opts: MenuOptions
  days: MenuDay[]
  /** id del menù modello da cui deriva, se c'è */
  from?: string
  created: string
  updated: string
}

const LIST_KEY = 'cc:miei-menu'
const DAMAGED_KEY = 'cc:miei-menu-danneggiati' // copie dei dati illeggibili (vedi setAside)
const OLD_KEY = 'cc:menu-corrente' // versione precedente: un solo menù

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

// --- controllo dei dati letti (dal dispositivo o da un file) ------------------
// Un menù danneggiato o scritto a mano non deve bloccare l'app: ogni campo viene ricostruito
// con il tipo giusto, e quello che non si può leggere prende il valore predefinito.

const BRANCHE: Branca[] = ['lc', 'eg', 'rs', 'coca']
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x)
const str = (x: unknown, fallback: string, max = 200) => (typeof x === 'string' ? x.slice(0, max) : fallback)
const int = (x: unknown, min: number, max: number, fallback: number) => {
  const n = Math.round(Number(x))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}
const isDate = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) && !isNaN(dayDate(x, 0).getTime())

function cleanGroup(raw: unknown): Group {
  const g = normalizeGroup(isObj(raw) ? raw : {})
  const persone = int(g.persone, 0, 9999, 0)
  const out: Group = {
    branca: BRANCHE.includes(g.branca) ? g.branca : 'eg',
    // un numero si tiene com'è (così le dosi dei menù già salvati non cambiano), il resto diventa "campo"
    activity: (typeof g.activity === 'number' && Number.isFinite(g.activity) ? g.activity : 1) as Group['activity'],
    persone,
  }
  if (g.vegetariani !== undefined) out.vegetariani = int(g.vegetariani, 0, persone, 0)
  if (g.celiaci !== undefined) out.celiaci = int(g.celiaci, 0, persone, 0)
  return out
}

function cleanOpts(raw: unknown, days: number): MenuOptions {
  const o = isObj(raw) ? raw : {}
  const slots = isObj(o.slots)
    ? Object.fromEntries(Object.keys(DEFAULT_SLOTS).map((k) => [k, typeof (o.slots as Record<string, unknown>)[k] === 'boolean'
      ? (o.slots as Record<string, boolean>)[k] : DEFAULT_SLOTS[k]]))
    : { ...DEFAULT_SLOTS }
  const bool = (x: unknown, fallback: boolean) => (typeof x === 'boolean' ? x : fallback)
  return {
    ...o, // eventuali opzioni di versioni future restano dove sono
    group: cleanGroup(o.group),
    start: isDate(o.start) ? o.start : todayISO(),
    days,
    ele: bool(o.ele, true),
    frigo: bool(o.frigo, true), // i menù fino alla 4.0.1 non lo indicavano
    fresco: bool(o.fresco, true),
    integrale: bool(o.integrale, false),
    ...('pane' in o && { pane: o.pane === 'sempre' ? 'sempre' as const : 'cena' as const }),
    ...('pasta' in o && { pasta: o.pasta === 'alterni' || o.pasta === 'sempre' ? o.pasta : 'no' as const }),
    trapper: bool(o.trapper, false),
    slots,
  }
}

/** Id attuale di una ricetta rinominata (anche nella forma "piatto>alternativa" delle alternative fissate). */
const currentId = (v: string) => v.split('>').map((id) => RECIPE_ALIASES[id] ?? id).join('>')

const WHOLE_KEYS = PASTA_SLOTS.map(wholeKey)
const AUTO_KEYS = SLOTS.map((s) => vegAutoKey(s.key))
const KEEP_KEYS = new Set([...DAY_KEYS, ...WHOLE_KEYS, ...AUTO_KEYS])
function cleanDays(raw: unknown[]): MenuDay[] {
  return raw.map((d) => (isObj(d)
    ? Object.fromEntries(Object.entries(d).filter(([k, v]) => KEEP_KEYS.has(k) && (v === null || typeof v === 'string'))
      .map(([k, v]) => [k, typeof v === 'string' ? currentId(v) : v]))
    : {})) as MenuDay[]
}

/** Un menù letto dal dispositivo, con i campi controllati; null se non è riconoscibile come menù. */
function cleanMenu(raw: unknown): SavedMenu | null {
  if (!isObj(raw) || !Array.isArray(raw.days)) return null
  const days = cleanDays(raw.days)
  const now = new Date().toISOString()
  return {
    ...raw,
    id: str(raw.id, '', 100) || newId(),
    name: str(raw.name, 'Menù'),
    opts: cleanOpts(raw.opts, days.length),
    days,
    from: typeof raw.from === 'string' ? raw.from : undefined,
    created: str(raw.created, now, 40),
    updated: str(raw.updated, now, 40),
  }
}

/** Fissa le alternative vegetariane scelte in automatico, con i criteri del menù (forno, stagione, route). */
function freezeMenu(m: SavedMenu): SavedMenu {
  const days = freezeVeg(m.days, (r, d) => eligible(r, m.opts, dayDate(m.opts.start, d).getMonth() + 1))
  return days === m.days ? m : { ...m, days }
}

/** Mette da parte i dati che non si riescono a leggere, prima che un salvataggio li sostituisca. */
function setAside(text: string, readable: SavedMenu[]) {
  localStorage.setItem(LIST_KEY, JSON.stringify(readable))
  try { localStorage.setItem(`${DAMAGED_KEY}-${newId()}`, text) } catch { /* memoria piena */ }
}

export function loadMenus(): SavedMenu[] {
  let list: SavedMenu[] = []
  const text = localStorage.getItem(LIST_KEY) ?? '[]'
  try {
    const raw: unknown = JSON.parse(text)
    if (!Array.isArray(raw)) throw new Error('non è un elenco')
    list = raw as SavedMenu[]
    const readable = list.filter((m) => cleanMenu(m) !== null)
    if (readable.length < list.length) setAside(text, list = readable)
  } catch { setAside(text, []) }
  const old = localStorage.getItem(OLD_KEY)
  if (old) {
    try {
      const m = JSON.parse(old)
      list.unshift({ ...m, id: newId(), created: m.updated ?? new Date().toISOString() })
      localStorage.setItem(LIST_KEY, JSON.stringify(list))
    } catch { /* ignorato */ }
    localStorage.removeItem(OLD_KEY)
  }
  const clean = list.map(cleanMenu).filter((m): m is SavedMenu => m !== null)
  const frozen = clean.map(freezeMenu)
  if (frozen.some((m, i) => m !== clean[i])) localStorage.setItem(LIST_KEY, JSON.stringify(frozen))
  return frozen
}

/** Evento della finestra: l'elenco dei menù salvati è cambiato (es. dopo l'importazione dalla 3.1). */
export const MENUS_CHANGED = 'cc:menus-changed'

/** Salva l'elenco e restituisce i menù come sono stati salvati (con le alternative vegetariane fissate). */
export function saveMenus(list: SavedMenu[]): SavedMenu[] {
  const frozen = list.map(freezeMenu)
  localStorage.setItem(LIST_KEY, JSON.stringify(frozen))
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(MENUS_CHANGED))
  return frozen
}

/** Cambia l'elenco partendo sempre da quello salvato in questo momento, non da una copia letta prima. */
export function updateMenus(change: (list: SavedMenu[]) => SavedMenu[]) {
  saveMenus(change(loadMenus()))
}

/** Avvisa quando l'elenco dei menù cambia, da questa scheda o da un'altra; restituisce la funzione per smettere. */
export function onMenusChange(f: () => void): () => void {
  const onStorage = (e: StorageEvent) => { if (e.key === LIST_KEY || e.key === null) f() }
  window.addEventListener(MENUS_CHANGED, f)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(MENUS_CHANGED, f)
    window.removeEventListener('storage', onStorage)
  }
}

/** Chiave in cui si ricorda com'era il menù quando si è entrati in modifica (null: non in modifica). */
export const editKey = (id: string) => `modifica-${id}`

/** Aggiunge un menù all'elenco e ne restituisce l'id. Con `edit` il menù si apre già in modifica. */
export function addMenu(m: Omit<SavedMenu, 'id' | 'created' | 'updated'>, { edit = false } = {}): string {
  const now = new Date().toISOString()
  const id = newId()
  const menu = { ...m, id, created: now, updated: now }
  saveMenus([menu, ...loadMenus()])
  if (edit) localStorage.setItem(`cc:${editKey(id)}`, JSON.stringify(menu))
  return id
}

export function todayISO(offsetDays = 0): string {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/**
 * Data di inizio proposta per un menù modello: tra una settimana se siamo nella sua stagione,
 * altrimenti il primo giorno della sua prossima stagione. mese_max > 12 indica una stagione a cavallo d'anno.
 */
export function seasonStart(meseMin?: number, meseMax?: number): string {
  if (!meseMin || !meseMax) return todayISO(7)
  const now = new Date()
  const m = now.getMonth() + 1
  const inSeason = (m >= meseMin && m <= meseMax) || (meseMax > 12 && m + 12 <= meseMax)
  if (inSeason) return todayISO(7)
  const month = ((meseMin - 1) % 12) + 1
  const year = month > m ? now.getFullYear() : now.getFullYear() + 1
  return `${year}-${String(month).padStart(2, '0')}-01`
}

// --- esportazione / importazione ------------------------------------------

const FORMAT = 'cambusa-critica/menu'
/** Durata massima di un menù importato (in app si creano campi fino a 30 giorni). */
const MAX_DAYS = 60

interface ExportedDish { category: string; name: string; /** id di una ricetta personale, che è in `ricette` */ mia?: string }
interface ExportFile {
  format: typeof FORMAT
  version: 1
  name: string
  opts: MenuOptions
  /**
   * per ogni giorno, i piatti per nome: così il file resta leggibile anche se gli id cambiano. Le chiavi `…~vegauto` (dalla
   * 4.1.0) sono le alternative vegetariane già scelte in automatico: chi importa vede le stesse; le versioni precedenti
   * le ignorano e le ricalcolano.
   */
  days: Record<string, ExportedDish | 'si' | null>[]
  /** le ricette personali usate nel menù (dalla 4.1.0); le versioni precedenti le ignorano e segnalano quei piatti come mancanti */
  ricette?: Personal[]
}

export function exportMenu(m: SavedMenu): string {
  const mine = [...new Set(m.days.flatMap((d) => DAY_KEYS.map((k) => d[k])))]
    .map((id) => personalById(id ?? undefined)).filter((p): p is Personal => p !== undefined)
    .map(({ eliminata: _, ...p }) => p)
  const file: ExportFile = {
    format: FORMAT, version: 1, name: m.name, opts: m.opts,
    days: m.days.map((d) => Object.fromEntries([...DAY_KEYS, ...WHOLE_KEYS, ...AUTO_KEYS].filter((k) => k in d).map((k) => {
      if (WHOLE_KEYS.includes(k)) return [k, d[k] === 'si' ? 'si' : null]
      const r = recipeById(AUTO_KEYS.includes(k) ? d[k]?.split('>')[1] : d[k])
      return [k, r ? { category: r.category, name: r.name, ...(r.mia && { mia: r.id }) } : null]
    }))),
    ...(mine.length > 0 && { ricette: mine }),
  }
  return JSON.stringify(file, null, 1)
}

export interface ImportResult { menu: Omit<SavedMenu, 'id' | 'created' | 'updated'>; missing: string[]
  /** ricette personali arrivate con il menù: vanno salvate prima del menù (addPersonals) */
  ricette: Personal[] }

/** Legge un file esportato. Lancia un errore con un messaggio leggibile se il file non è valido. */
export function importMenu(text: string): ImportResult {
  let f: ExportFile
  const notMenu = () => new Error('Il file non è un menù di Cambusa Critica.')
  if (text.length > 2_000_000) throw notMenu()
  try { f = JSON.parse(text) } catch { throw notMenu() }
  if (!isObj(f) || f.format !== FORMAT || !Array.isArray(f.days) || !isObj(f.opts)) throw notMenu()
  if (typeof f.version !== 'number' || f.version > 1) throw new Error("Il menù è stato creato con una versione più recente dell'app: aggiornala e riprova.")
  if (f.days.length < 1 || f.days.length > MAX_DAYS) throw new Error(`Il menù deve durare da 1 a ${MAX_DAYS} giorni.`)
  const byName = new Map(RECIPES.map((r) => [`${r.category}|${r.name.toLowerCase()}`, r]))
  const missing: string[] = []
  const { add, ids } = mergePersonals(f.ricette)
  const days: MenuDay[] = f.days.map((raw) => {
    const d = isObj(raw) ? raw as Record<string, unknown> : {}
    const whole = WHOLE_KEYS.filter((k) => d[k] === 'si').map((k) => [k, 'si'])
    const idOf = (dish: unknown, lost?: string[]): string | null => {
      if (!isObj(dish) || typeof dish.name !== 'string' || typeof dish.category !== 'string') return null
      const mia = typeof dish.mia === 'string' ? ids.get(dish.mia) : undefined
      if (mia) return mia
      // per nome; se la ricetta è stata rinominata, tramite il suo vecchio id
      const r = byName.get(`${dish.category}|${dish.name.toLowerCase()}`) ?? recipeById(`${dish.category}--${slug(dish.name)}`)
      if (!r) lost?.push(dish.name)
      return r?.id ?? null
    }
    const dishes = Object.fromEntries(DAY_KEYS.filter((k) => k in d || !k.includes('~')).map((k) => [k, idOf(d[k], missing)]))
    // un'alternativa automatica che qui non esiste si ricalcola, senza avvisi
    const auto = SLOTS.flatMap((s) => {
      const alt = idOf(d[vegAutoKey(s.key)])
      return alt && dishes[s.key] ? [[vegAutoKey(s.key), `${dishes[s.key]}>${alt}`]] : []
    })
    return Object.fromEntries([...whole, ...Object.entries(dishes), ...auto])
  })
  const opts = cleanOpts(f.opts, days.length)
  return { menu: { name: str(f.name, '').trim() || 'Menù importato', opts, days }, missing: [...new Set(missing)], ricette: add }
}

export function fileName(m: Pick<SavedMenu, 'name'>): string {
  // solo lettere senza accenti e cifre: Android riconosce l'estensione (e quindi il tipo di file) solo così
  const base = m.name.normalize('NFD').replace(/\p{M}/gu, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/(^-|-$)/g, '').toLowerCase()
  return `${base || 'menu'}.cambusa.json`
}

/** Condivide il file (telefono) o lo scarica (computer). */
export async function shareOrDownload(m: SavedMenu) {
  if (isNative) {
    try { await nativeShareFile(fileName(m), exportMenu(m), m.name) } catch { /* annullato */ }
    return
  }
  const blob = new Blob([exportMenu(m)], { type: 'application/json' })
  const file = new File([blob], fileName(m), { type: 'application/json' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      // solo il file: con un testo accanto alcune app (es. Telegram) mandano il testo e perdono il file
      await navigator.share({ files: [file] })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(blob)
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name })
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
