import { fridgeIngredients, RECIPES } from './data'
import { setPasta, type PastaMode } from './integrale'
import { recipeById, SLOTS, type MenuDay } from './menu'
import type { Category, Group, Recipe } from './types'
import { evaluate, WEEKLY_LIMITS } from './valuta'

export interface MenuOptions {
  group: Group
  /** data di inizio, formato AAAA-MM-GG */
  start: string
  days: number
  /** in cucina c'è il forno */
  ele: boolean
  /** c'è il frigo, o si fa la spesa ogni giorno: vanno bene anche i piatti con ingredienti da frigo (dalla 4.0.2) */
  frigo: boolean
  /** solo frutta e verdura di stagione */
  fresco: boolean
  /** pane integrale (a cena, o sempre: vedi `pane`) */
  integrale: boolean
  /** con `integrale`: solo a cena (predefinito, come fino alla 4.0.2) o anche a pranzo */
  pane?: 'cena' | 'sempre'
  /** pasta integrale (dopo la 4.0.2); nei singoli piatti è la chiave `~int` del giorno, vedi integrale.ts */
  pasta?: PastaMode
  /** solo E/G: pranzo trapper il 5° giorno */
  trapper: boolean
  /** quali dei 14 pasti includere */
  slots: Record<string, boolean>
}

/** Struttura predefinita della 3.1, con la merenda attiva. */
export const DEFAULT_SLOTS: Record<string, boolean> = Object.fromEntries(
  SLOTS.map((s) => [s.key, !['prc', 'ce1', 'ce2'].includes(s.key)]),
)

export function dayDate(start: string, i: number): Date {
  const [y, m, d] = start.split('-').map(Number)
  return new Date(y, m - 1, d + i)
}

/** Generatore pseudo-casuale riproducibile (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const byName = (category: Category, name: string) =>
  RECIPES.find((r) => r.category === category && r.name === name)
const SACCO = byName('primo', 'Pranzo al sacco da casa')
const TRAPPER = byName('primo', 'Pranzo Trapper')
const TRAPPER_SENZA_FRIGO = byName('primo', 'Pranzo Trapper vegetariano') // niente carne e pesce freschi
const PANE_BIANCO = byName('pane', 'Pane bianco')
const PANE_INTEGRALE = byName('pane', 'Pane integrale')

/** Le esclusioni della 3.1 (forno, stagionalità, route) e il frigo; in route i piatti da frigo sono già esclusi nei dati. */
export function eligible(r: Recipe, o: MenuOptions, month: number, ignoreSeason = false): boolean {
  return (
    r.auto &&
    !(!o.ele && r.ele === 1) &&
    (o.frigo || fridgeIngredients(r).length === 0) &&
    !(o.group.activity === 2 && r.route !== 1) &&
    !(r.solo_route && o.group.activity !== 2) &&
    (ignoreSeason || !o.fresco || r.months_fresh.includes(month))
  )
}

const has = (r: Recipe | undefined, flag: string) => !!r?.flags.includes(flag)

/** Abbinamenti da evitare nella stessa giornata (come nella 3.1). */
function conflicts(day: Record<string, Recipe | undefined>): boolean {
  const legumi = ['pr1', 'pr2', 'prc', 'ce1', 'ce2', 'cec'].filter((k) => has(day[k], 'LEGUMI')).length
  const pesce = ['pr2', 'prc', 'ce2', 'cec'].filter((k) => has(day[k], 'PESCE')).length
  const riso = ['pr1', 'prc', 'ce1', 'cec'].filter((k) => has(day[k], 'RISO')).length
  return legumi > 1 || pesce > 1 || riso > 1
}

/**
 * Genera un menù completo. Regole riprese dalla 3.1:
 * - primo giorno: niente colazione, pranzo al sacco portato da casa;
 * - ultimo giorno: niente cena;
 * - E/G (se richiesto): pranzo trapper il 5° giorno;
 * - lo stesso piatto non si ripete nei due giorni precedenti né nella stessa giornata;
 * - niente legumi, pesce o riso due volte nello stesso giorno (tranne in route);
 * - se si può, non si superano i limiti del voto per carne, dolci, uova, formaggio e patate.
 * Tra `candidates` menù generati restituisce quello con la valutazione più alta.
 */
export function generateMenu(o: MenuOptions, seed = Date.now(), candidates = 30): MenuDay[] {
  // si generano più menù e si tiene quello con il voto migliore
  const random = rng(seed)
  let best: MenuDay[] = []
  let bestScore = -1
  for (let c = 0; c < candidates; c++) {
    const days: MenuDay[] = []
    for (let i = 0; i < o.days; i++) days.push(generateDay(o, i, days, random))
    const score = evaluate(days, (i) => dayDate(o.start, i).getMonth() + 1)?.score ?? 0
    if (score > bestScore) [best, bestScore] = [days, score]
  }
  return best
}

export function generateDay(o: MenuOptions, i: number, previous: MenuDay[], random: () => number): MenuDay {
  const month = dayDate(o.start, i).getMonth() + 1
  const first = i === 0
  const last = i === o.days - 1 && o.days > 1
  const trapper = o.trapper && o.group.branca === 'eg' && i === 4 && !last
  const recent = new Set(previous.slice(Math.max(0, i - 2), i).flatMap((d) => Object.values(d)))

  // quante volte compaiono già, nei giorni precedenti, i gruppi con un limite nel voto (contati come in evaluate)
  const used = new Map<string, number>()
  const count = (r: Recipe | undefined) => {
    if (!r || r.category === 'pane' || r.ingredients.length === 0) return
    for (const f of new Set(r.flags)) if (f in WEEKLY_LIMITS) used.set(f, (used.get(f) ?? 0) + 1)
  }
  for (const d of previous) for (const s of SLOTS) count(recipeById(d[s.key]))
  const usedBefore = new Map(used)
  // un piatto ci sta se non fa superare il limite di nessun gruppo (riportato alla durata del campo, come nel voto)
  const allowed = (f: string) => (WEEKLY_LIMITS[f] * Math.max(o.days, 7)) / 7
  const fits = (r: Recipe) => r.flags.every((f) => !(f in WEEKLY_LIMITS) || (used.get(f) ?? 0) + 1 <= allowed(f))

  const pick = (category: Category, today: Set<string>): Recipe | undefined => {
    const pools = [
      RECIPES.filter((r) => r.category === category && eligible(r, o, month) && !today.has(r.id) && !recent.has(r.id) && fits(r)),
      RECIPES.filter((r) => r.category === category && eligible(r, o, month) && !today.has(r.id) && !recent.has(r.id)),
      RECIPES.filter((r) => r.category === category && eligible(r, o, month) && !today.has(r.id)),
      RECIPES.filter((r) => r.category === category && eligible(r, o, month, true) && !today.has(r.id)),
    ]
    const pool = pools.find((p) => p.length > 0) ?? []
    return pool[Math.floor(random() * pool.length)]
  }

  let best: Record<string, Recipe | undefined> = {}
  for (let attempt = 0; attempt < 40; attempt++) {
    const day: Record<string, Recipe | undefined> = {}
    const today = new Set<string>()
    used.clear()
    usedBefore.forEach((v, k) => used.set(k, v))
    for (const s of SLOTS) {
      if (!o.slots[s.key]) continue
      if (s.meal === 'cena' && last) continue
      if (s.meal === 'colazione' && first) continue
      let r: Recipe | undefined
      if (s.meal === 'pranzo' && (first || trapper)) {
        // pranzo al sacco o trapper: solo il primo, più la frutta
        if (s.key === 'pr1') r = first ? SACCO : o.frigo ? TRAPPER : TRAPPER_SENZA_FRIGO
        else if (s.key === 'prf') r = pick('frutta', today)
      } else if (s.category === 'pane') {
        r = o.integrale && (s.key === 'cep' || o.pane === 'sempre') ? PANE_INTEGRALE : PANE_BIANCO
      } else {
        r = pick(s.category, today)
      }
      if (r) {
        day[s.key] = r
        if (s.category !== 'pane') today.add(r.id)
        count(r)
      }
    }
    best = day
    if (o.group.activity === 2 || !conflicts(day)) break
  }
  return setPasta(Object.fromEntries(SLOTS.map((s) => [s.key, best[s.key]?.id ?? null])), o.pasta ?? 'no', previous.slice(0, i))
}
