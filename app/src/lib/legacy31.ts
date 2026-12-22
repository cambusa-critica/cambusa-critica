/**
 * Importazione dei menù salvati dalla versione 3.1 (app Qt), che sul telefono restano nel file delle
 * impostazioni Qt anche dopo l'aggiornamento: files/.config/Unknown Organization/libCambusaCritica.so.conf.
 *
 * Formato (INI di QSettings, Qt 5.8):
 * - [cat_0] è il menù in lavorazione, [cat_1]…[cat_5] i 5 salvataggi con nome; i nomi dei salvataggi sono in
 *   [General] name_menu_0…name_menu_4 (name_menu_i → cat_{i+1}); vuoto = posto libero;
 * - i piatti sono chiavi <prefisso><giorno> (giorno 1…15) con la POSIZIONE del piatto nell'elenco della 3.1
 *   (0 = nessun piatto): data/legacy-3.1.json traduce la posizione nella ricetta attuale;
 * - dati del menù: n_male, n_female, n_activity (0 sedentaria, 1 campo, 2 route), n_forno e n_verdura
 *   (0 = sì, 1 = no), n_g_in / n_m_in (giorno e mese d'inizio, da 0; l'anno non c'è), n_days, menu_name.
 */
import legacyJson from '@data/legacy-3.1.json'
import { slug } from './data'
import { DEFAULT_SLOTS, type MenuOptions } from './genera'
import { recipeById, SLOTS, type MenuDay } from './menu'
import type { SavedMenu } from './mioMenu'
import type { Activity, Branca } from './types'

type Sections = Record<string, Record<string, string>>

/** Toglie le sequenze di escape di Qt da un valore INI: virgolette, \xHH (anche più cifre), @@. */
export function qtUnescape(raw: string): string {
  let v = raw.trim()
  if (v.startsWith('@@')) v = v.slice(1)
  let out = ''
  for (let i = 0; i < v.length; i++) {
    const ch = v[i]
    if (ch === '"') continue // virgolette di Qt attorno ai valori con , ; = o spazi ai bordi
    if (ch !== '\\') { out += ch; continue }
    const next = v[++i]
    if (next === 'x') {
      let hex = ''
      while (i + 1 < v.length && /[0-9a-fA-F]/.test(v[i + 1])) hex += v[++i]
      if (hex) out += String.fromCodePoint(parseInt(hex, 16))
    } else if (next === 'n') out += '\n'
    else if (next === 't') out += '\t'
    else if (next === 'r') out += '\r'
    else if (next !== undefined) out += next
  }
  return out
}

/** Legge un file INI di Qt: { sezione: { chiave: valore già "pulito" } }. */
export function parseQtIni(text: string): Sections {
  // oggetti senza prototipo: una sezione o chiave chiamata "__proto__" resta un dato qualunque
  const sections: Sections = Object.create(null)
  let current: Record<string, string> = sections.General = Object.create(null)
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim()
    if (!t || t.startsWith(';') || t.startsWith('#')) continue
    const sec = t.match(/^\[(.+)\]$/)
    if (sec) { current = sections[sec[1]] ??= Object.create(null); continue }
    const eq = t.indexOf('=')
    if (eq > 0) current[t.slice(0, eq).trim()] = qtUnescape(t.slice(eq + 1))
  }
  return sections
}

/** Prefisso della 3.1 → elenco dei piatti della 3.1 e posto nel menù attuale. */
const PREFIXES: [prefix: string, model: string, slot: string][] = [
  ['b', 'Breakfast', 'br'], ['p', 'Primo', 'pr1'], ['pp', 'Secondo', 'pr2'], ['ppc', 'FullMeal', 'prc'],
  ['ppp', 'Contorni', 'pr3'], ['fp', 'Frutta', 'prf'], ['pnp', 'Pane', 'prp'], ['m', 'Snacks', 'sn'],
  ['c_p', 'Primo', 'ce1'], ['c_s', 'Secondo', 'ce2'], ['c', 'FullMeal', 'cec'], ['cc', 'Contorni', 'ce3'],
  ['fc', 'Frutta', 'cef'], ['pnc', 'Pane', 'cep'],
]
const LEGACY = legacyJson as unknown as Record<string, (string | null)[]>

/** Ricetta attuale per la posizione `index` dell'elenco `model` della 3.1 (undefined se nessuna). */
export function legacyRecipeId(model: string, index: number): string | undefined {
  const v = LEGACY[model]?.[index]
  if (!v) return undefined
  const [category, name] = v.split('|')
  return recipeById(`${category}--${slug(name)}`)?.id
}

const int = (v: string | undefined) => {
  const n = Number.parseInt(v ?? '', 10)
  return Number.isFinite(n) ? n : undefined
}

/** Data d'inizio: la 3.1 non salvava l'anno; si prende l'ultima volta che quel giorno è già passato. */
function startDate(day0: number | undefined, month0: number | undefined, today: Date): string {
  const d = (day0 ?? 0) + 1
  const m = Math.min(11, Math.max(0, month0 ?? today.getMonth()))
  let y = today.getFullYear()
  if (new Date(y, m, d) > today) y--
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export interface LegacyImport {
  menus: Omit<SavedMenu, 'id' | 'created' | 'updated'>[]
  /** piatti che non è stato possibile collocare */
  skipped: number
}

/** Converte le impostazioni della 3.1 nei menù della versione attuale. Non modifica nulla. */
export function convertLegacy(sections: Sections, today = new Date()): LegacyImport {
  const general = sections.General ?? {}
  const branca: Branca = (['lc', 'eg', 'rs', 'coca'] as const).find((b) => b === general.value_branca) ?? 'eg'
  const menus: LegacyImport['menus'] = []
  let skipped = 0
  let pendingCurrent: LegacyImport['menus'][number] | undefined

  for (let n = 0; n <= 5; n++) {
    const s = sections[`cat_${n}`]
    if (!s) continue
    const savedName = n > 0 ? general[`name_menu_${n - 1}`]?.trim() : ''
    if (n > 0 && !savedName) continue // posto di salvataggio libero
    const nDays = Math.min(15, Math.max(1, int(s.n_days) ?? 1))
    const days: MenuDay[] = []
    let dishes = 0
    for (let d = 1; d <= nDays; d++) {
      const day: MenuDay = Object.fromEntries(SLOTS.map((x) => [x.key, null]))
      for (const [prefix, model, slot] of PREFIXES) {
        const index = int(s[`${prefix}${d}`])
        if (!index) continue
        const id = legacyRecipeId(model, index)
        if (!id) { skipped++; continue }
        // un piatto che oggi è di un'altra categoria (es. il purè, prima tra i secondi) va nel posto giusto
        const category = recipeById(id)!.category
        const meal = SLOTS.find((x) => x.key === slot)!.meal
        const target = SLOTS.find((x) => x.key === slot && x.category === category)
          ?? SLOTS.find((x) => x.meal === meal && x.category === category && day[x.key] === null)
        if (!target || day[target.key] !== null) { skipped++; continue }
        day[target.key] = id
        dishes++
      }
      days.push(day)
    }
    if (dishes === 0) continue // menù vuoto: niente da importare

    const persone = (int(s.n_male) ?? 0) + (int(s.n_female) ?? 0) || (int(general.value_male) ?? 0) + (int(general.value_female) ?? 0) || 20
    const activity = ([0, 1, 2] as const).find((a) => a === int(s.n_activity)) ?? (1 as Activity)
    const used = Object.fromEntries(SLOTS.map((x) => [x.key, days.some((day) => day[x.key] !== null)]))
    const opts: MenuOptions = {
      group: { branca, persone, activity },
      start: startDate(int(s.n_g_in), int(s.n_m_in), today),
      days: nDays,
      ele: int(s.n_forno) !== 1,
      frigo: true,
      fresco: int(s.n_verdura) !== 1,
      integrale: true,
      trapper: false,
      slots: { ...DEFAULT_SLOTS, ...used },
    }
    // il menù in lavorazione è spesso uguale a uno dei salvataggi: in quel caso non si duplica
    if (n === 0 && menus.length === 0 && sections.cat_0 && [1, 2, 3, 4, 5].some((k) => general[`name_menu_${k - 1}`]?.trim())) {
      pendingCurrent = { name: `${s.menu_name?.trim() || 'Ultimo menù'} (versione 3.1)`, opts, days }
      continue
    }
    menus.push({ name: `${savedName || s.menu_name?.trim() || 'Ultimo menù'} (versione 3.1)`, opts, days })
  }
  const same = (a: MenuDay[], b: MenuDay[]) => JSON.stringify(a) === JSON.stringify(b)
  if (pendingCurrent && !menus.some((m) => same(m.days, pendingCurrent!.days))) menus.unshift(pendingCurrent)
  return { menus, skipped }
}
