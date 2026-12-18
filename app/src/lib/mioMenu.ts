import { isNative, nativeShareFile } from './native'
import { normalizeGroup } from './dosi'
import { RECIPES, slug } from './data'
import type { MenuOptions } from './genera'
import { vegKey } from './dieta'
import { recipeById, SLOTS, type MenuDay } from './menu'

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
const OLD_KEY = 'cc:menu-corrente' // versione precedente: un solo menù

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export function loadMenus(): SavedMenu[] {
  let list: SavedMenu[] = []
  try {
    list = JSON.parse(localStorage.getItem(LIST_KEY) ?? '[]')
  } catch { /* dati illeggibili: si riparte da zero */ }
  const old = localStorage.getItem(OLD_KEY)
  if (old) {
    try {
      const m = JSON.parse(old)
      list.unshift({ ...m, id: newId(), created: m.updated ?? new Date().toISOString() })
      localStorage.setItem(LIST_KEY, JSON.stringify(list))
    } catch { /* ignorato */ }
    localStorage.removeItem(OLD_KEY)
  }
  return list.map((m) => ({ ...m, opts: { ...m.opts, group: normalizeGroup(m.opts.group) } }))
}

/** Evento della finestra: l'elenco dei menù salvati è cambiato (es. dopo l'importazione dalla 3.1). */
export const MENUS_CHANGED = 'cc:menus-changed'

export function saveMenus(list: SavedMenu[]) {
  localStorage.setItem(LIST_KEY, JSON.stringify(list))
  window.dispatchEvent(new Event(MENUS_CHANGED))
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

interface ExportedDish { category: string; name: string }
interface ExportFile {
  format: typeof FORMAT
  version: 1
  name: string
  opts: MenuOptions
  /** per ogni giorno, i piatti per nome: così il file resta leggibile anche se gli id cambiano */
  days: Record<string, ExportedDish | null>[]
}

export function exportMenu(m: SavedMenu): string {
  const byId = new Map(RECIPES.map((r) => [r.id, r]))
  const file: ExportFile = {
    format: FORMAT, version: 1, name: m.name, opts: m.opts,
    days: m.days.map((d) => Object.fromEntries(DAY_KEYS.filter((k) => k in d).map((k) => {
      const r = d[k] ? byId.get(d[k]!) : undefined
      return [k, r ? { category: r.category, name: r.name } : null]
    }))),
  }
  return JSON.stringify(file, null, 1)
}

export interface ImportResult { menu: Omit<SavedMenu, 'id' | 'created' | 'updated'>; missing: string[] }

/** Legge un file esportato. Lancia un errore con un messaggio leggibile se il file non è valido. */
export function importMenu(text: string): ImportResult {
  let f: ExportFile
  try { f = JSON.parse(text) } catch { throw new Error('Il file non è un menù di Cambusa Critica.') }
  if (f?.format !== FORMAT || !Array.isArray(f.days) || !f.opts) throw new Error('Il file non è un menù di Cambusa Critica.')
  if (f.version > 1) throw new Error("Il menù è stato creato con una versione più recente dell'app: aggiornala e riprova.")
  const byName = new Map(RECIPES.map((r) => [`${r.category}|${r.name.toLowerCase()}`, r]))
  const missing: string[] = []
  const days: MenuDay[] = f.days.map((d) => Object.fromEntries(DAY_KEYS.filter((k) => k in d || !k.includes('~')).map((k) => {
    const dish = d[k]
    if (!dish) return [k, null]
    // per nome; se la ricetta è stata rinominata, tramite il suo vecchio id
    const r = byName.get(`${dish.category}|${dish.name.toLowerCase()}`) ?? recipeById(`${dish.category}--${slug(dish.name)}`)
    if (!r) missing.push(dish.name)
    return [k, r?.id ?? null]
  })))
  const opts = { ...f.opts, days: days.length, group: normalizeGroup(f.opts.group ?? {}) }
  return { menu: { name: f.name || 'Menù importato', opts, days }, missing: [...new Set(missing)] }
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
