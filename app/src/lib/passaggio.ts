import publishedIds from '@data/ricette-pubblicate.json'
import { encode } from 'uqr'
import { appUrl } from './condividi'
import { recipeById } from './menu'
import { exportMenu, importMenu, type ImportResult, type SavedMenu } from './mioMenu'

/**
 * Un menù dentro un link (e nel codice QR che lo contiene): `<sito>#/importa/<dati>`. I dati stanno dopo il `#`, quindi
 * non arrivano a nessun server.
 *
 * I dati sono il file di «Esporta» scritto in modo compatto, poi compresso; chi legge lo rimette nella forma del file e lo
 * passa a importMenu, così i controlli sono gli stessi. I link già mandati devono continuare a funzionare: questo formato
 * è protetto da un esempio in compatibilita.test.ts. Per cambiarlo si usa un nuovo FORMAT, continuando a leggere il vecchio.
 */
const FORMAT = '1'
/** Ordine dei piatti di un giorno nel link: non si cambia. Un pasto nuovo va in coda al giorno, con il suo nome. */
const KEYS = ['br', 'pr1', 'pr2', 'prc', 'pr3', 'prf', 'prp', 'sn', 'ce1', 'ce2', 'cec', 'ce3', 'cef', 'cep']
/** Le ricette sono la loro posizione in questo elenco, che si allunga soltanto in coda. */
const IDS: string[] = publishedIds
const POSITION_OF = new Map<string, number>(IDS.flatMap((id, i) => {
  const r = recipeById(id)
  return r?.id === id ? [[`${r.category}|${r.name}`, i] as const] : [] // una ricetta rinominata sta sotto il suo id attuale
}))
const MAX_BYTES = 2_000_000

type ExportedDish = { category: string; name: string; mia?: string } | 'si' | null
interface ExportedFile { name: string; opts: unknown; days: Record<string, ExportedDish>[]; ricette?: { id: string }[] }
/** 0 = vuoto, 1 = integrale, da 2 in su = ricetta (posizione + 2), sotto lo 0 = ricetta personale (-1 la prima) */
type Code = number | [category: string, name: string]
type CompactDay = [...Code[], Record<string, Code>] | Code[]
interface Compact { n: string; o: unknown; d: CompactDay[]; r?: { id: string }[] }

function compact(f: ExportedFile): Compact {
  const code = (x: ExportedDish | undefined): Code => {
    if (!x) return 0
    if (x === 'si') return 1
    if (x.mia) return -1 - (f.ricette ?? []).findIndex((r) => r.id === x.mia)
    const p = POSITION_OF.get(`${x.category}|${x.name}`)
    return p === undefined ? [x.category, x.name] : p + 2
  }
  return {
    n: f.name, o: f.opts,
    d: f.days.map((d) => {
      const extra = Object.entries(d).filter(([k]) => !KEYS.includes(k)).map(([k, x]) => [k, code(x)] as const)
      return [...KEYS.map((k) => code(d[k])), ...(extra.length ? [Object.fromEntries(extra)] : [])] as CompactDay
    }),
    ...(f.ricette && { r: f.ricette }),
  }
}

function expand(c: Compact): unknown {
  const dish = (x: unknown): unknown => {
    if (Array.isArray(x)) return { category: x[0], name: x[1] }
    if (typeof x !== 'number' || x === 0) return null
    if (x === 1) return 'si'
    if (x < 0) return { category: '', name: 'una ricetta personale', mia: c.r?.[-1 - x]?.id }
    const r = recipeById(IDS[x - 2])
    return r ? { category: r.category, name: r.name } : { category: '', name: "un piatto di una versione più recente dell'app" }
  }
  return {
    format: 'cambusa-critica/menu', version: 1, name: c.n, opts: c.o, ricette: c.r,
    days: Array.isArray(c.d) ? c.d.map((d) => {
      const list: unknown[] = Array.isArray(d) ? d : []
      const extra = list[KEYS.length]
      return Object.fromEntries([...KEYS.map((k, i) => [k, dish(list[i])]),
        ...Object.entries(typeof extra === 'object' && extra ? extra : {}).map(([k, x]) => [k, dish(x)])])
    }) : null,
  }
}

// --- compressione e testo adatto a un indirizzo ---------------------------------

async function pipe(bytes: Uint8Array<ArrayBuffer>, t: CompressionStream | DecompressionStream, max = Infinity): Promise<Uint8Array<ArrayBuffer>> {
  const reader = new Blob([bytes]).stream().pipeThrough(t).getReader()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > max) { await reader.cancel(); throw new Error('troppo grande') } // un link malevolo non deve riempire la memoria
    parts.push(value as Uint8Array<ArrayBuffer>)
  }
  return new Uint8Array(await new Blob(parts).arrayBuffer())
}

const toText = (b: Uint8Array) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join(''))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const toBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))

/** I dati del menù da mettere nel link. */
export async function encodeMenu(m: SavedMenu): Promise<string> {
  const json = JSON.stringify(compact(JSON.parse(exportMenu(m))))
  return FORMAT + toText(await pipe(new TextEncoder().encode(json), new CompressionStream('deflate')))
}

/** Legge i dati di un link. Lancia un errore con un messaggio leggibile se non vanno bene. */
export async function decodeMenu(data: string): Promise<ImportResult> {
  if (/^[2-9]/.test(data)) throw new Error("Il link è stato creato con una versione più recente dell'app: aggiornala e riprova.")
  if (typeof DecompressionStream === 'undefined') throw new Error('Questo browser è troppo vecchio per aprire il link: aggiornalo, o fatti mandare il file del menù.')
  let file: string
  try {
    if (data[0] !== FORMAT) throw new Error('formato')
    const c: unknown = JSON.parse(new TextDecoder().decode(await pipe(toBytes(data.slice(1)), new DecompressionStream('deflate'), MAX_BYTES)))
    file = JSON.stringify(expand(c as Compact))
  } catch { throw new Error('Il link è incompleto o rovinato: inquadra di nuovo il codice o fatti rimandare il link.') }
  return importMenu(file)
}

// --- link, codice QR e app Android ------------------------------------------------

export const menuLink = (data: string) => `${appUrl()}#/importa/${data}`

/**
 * Oltre questa dimensione i quadratini diventano troppo piccoli per la fotocamera di un telefono: resta il link.
 * Un campo di 14 giorni sta ben sotto; ci arriva solo un menù con molte ricette personali.
 */
const MAX_VERSION = 28

/** Il codice QR come tracciato SVG (un'unità per quadratino, bordo bianco compreso); null se il link è troppo lungo. */
export function qrPath(text: string): { size: number; path: string } | null {
  try {
    const { data, size } = encode(text, { ecc: 'L', border: 4, maxVersion: MAX_VERSION })
    return { size, path: data.map((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : '')).join('')).join('') }
  } catch { return null }
}

/** Apre l'app Android su questo menù; se non è installata (o è precedente alla 4.1) Chrome apre Google Play. */
export const androidLink = (data: string) =>
  `intent://importa/${data}#Intent;scheme=cambusacritica;package=org.qtproject.example.CambusaCritica;end`

/** La pagina da mostrare quando l'app Android viene aperta da un link; null se il link non è di un menù. */
export function pageOf(url: string): string | null {
  const m = /^cambusacritica:\/\/importa\/([A-Za-z0-9_-]+)$/.exec(url)
  return m ? `/importa/${m[1]}` : null
}
