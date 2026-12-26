import jsQR from 'jsqr'
import { beforeEach, describe, expect, it } from 'vitest'
import { RECIPES } from './data'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from './genera'
import { isVegetarian, vegAutoKey } from './dieta'
import { exportMenu, importMenu, saveMenus, type SavedMenu } from './mioMenu'
import { androidLink, decodeMenu, encodeMenu, menuLink, pageOf, qrPath } from './passaggio'
import { addPersonals } from './personali'
import personalV41 from './fixtures/mie-ricette-4.1.json?raw'

const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k), clear: () => store.clear(), key: () => null, length: 0,
  } as Storage
})

const opts: MenuOptions = {
  group: { branca: 'eg', activity: 1, persone: 30, vegetariani: 3, celiaci: 1 }, start: '2027-07-20', days: 14,
  ele: true, frigo: true, fresco: true, integrale: true, pasta: 'alterni', trapper: true, slots: DEFAULT_SLOTS,
}
const menu = (days = 14): SavedMenu => ({
  id: 'x', name: 'Campo «Però» 🏕️', opts: { ...opts, days }, days: generateMenu({ ...opts, days }), created: '', updated: '',
})
/** Legge il codice come farebbe una fotocamera, dai suoi quadratini. */
function read(qr: { size: number; path: string }): string | undefined {
  const px = 4, w = qr.size * px, img = new Uint8ClampedArray(w * w * 4).fill(255)
  for (const [, x, y] of qr.path.matchAll(/M(\d+) (\d+)h/g)) {
    for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) img.fill(0, ((+y * px + j) * w + +x * px + i) * 4, ((+y * px + j) * w + +x * px + i) * 4 + 3)
  }
  return jsQR(img, w, w)?.data
}

describe('menù in un link e nel codice QR', () => {
  it('chi apre il link ottiene lo stesso menù del file esportato', async () => {
    const m = menu()
    expect(await decodeMenu(await encodeMenu(m))).toEqual(importMenu(exportMenu(m)))
  })

  it('ogni ricetta passa nel link', async () => {
    const m = { ...menu(1), days: Array.from({ length: Math.ceil(RECIPES.length / 14) }, (_, d) => Object.fromEntries(
      Object.keys(DEFAULT_SLOTS).map((k, i) => [k, RECIPES[d * 14 + i]?.id ?? null]))) }
    const r = await decodeMenu(await encodeMenu(m))
    expect(r.missing).toEqual([])
    expect(r.menu.days).toEqual(m.days)
  })

  it('il codice QR di un campo di 14 giorni si legge e contiene il link', async () => {
    const link = menuLink(await encodeMenu(menu()))
    const qr = qrPath(link)!
    expect(qr.size).toBeLessThanOrEqual(17 + 4 * 22 + 8) // più è fitto, più è difficile da inquadrare
    expect(read(qr)).toBe(link)
  })

  it('le ricette personali viaggiano con il menù', async () => {
    addPersonals(JSON.parse(personalV41))
    const m = menu(3)
    m.days[1] = { ...m.days[1], pr1: 'mia-esempio410' }
    const data = await encodeMenu(m)
    expect(read(qrPath(menuLink(data))!)).toBe(menuLink(data))
    store.clear()
    const r = await decodeMenu(data)
    expect(r.missing).toEqual([])
    expect(r.ricette.map((p) => p.name)).toEqual(['Pizzoccheri del campo'])
    expect(r.menu.days[1].pr1).toBe('mia-esempio410')
  })

  it('un link rovinato o più recente dà un messaggio chiaro', async () => {
    const data = await encodeMenu(menu(3))
    for (const bad of ['', '1', 'x', data.slice(0, -20), `${data.slice(0, 40)}AAAA${data.slice(44)}`]) await expect(decodeMenu(bad)).rejects.toThrow(/incompleto o rovinato/)
    await expect(decodeMenu(`2${data.slice(1)}`)).rejects.toThrow(/versione più recente/)
  })

  it('un link troppo lungo non diventa un codice illeggibile', () => expect(qrPath('x'.repeat(2500))).toBeNull())

  it("l'app Android riconosce solo i link dei menù", () => {
    expect(androidLink('1abc')).toContain('intent://importa/1abc#Intent;scheme=cambusacritica;')
    expect(pageOf('cambusacritica://importa/1aB-_9')).toBe('/importa/1aB-_9')
    for (const u of ['https://example.org/importa/1abc', 'cambusacritica://altro/1abc', 'cambusacritica://importa/1abc?x=1', 'cambusacritica://importa/']) expect(pageOf(u)).toBeNull()
  })

  it('le alternative vegetariane restano quelle dell\'originale, anche se scelte prima di cambiare altri piatti', async () => {
    let m = saveMenus([menu(7)])[0]
    const secondi = RECIPES.filter((r) => r.category === 'secondo')
    // si cambia un piatto al giorno: le altre alternative restano fissate, ma ricalcolandole ne uscirebbero di diverse
    m = saveMenus([{ ...m, days: m.days.map((d, i) => ({ ...d, cec: secondi[i * 5].id })) }])[0]
    const fissate = m.days.flatMap((d) => Object.keys(d).filter((k) => k.endsWith('~vegauto')))
    expect(fissate.length).toBeGreaterThan(0)
    // un'alternativa che di sicuro non è quella che si calcolerebbe
    const [slot, day] = ['cec', m.days.findIndex((d) => d[vegAutoKey('cec')])]
    const [main, alt] = m.days[day][vegAutoKey(slot)]!.split('>')
    const altra = secondi.find((r) => isVegetarian(r) && r.id !== alt)!
    m = saveMenus([{ ...m, days: m.days.map((d, i) => (i === day ? { ...d, [vegAutoKey(slot)]: `${main}>${altra.id}` } : d)) }])[0]
    for (const r of [importMenu(exportMenu(m)), await decodeMenu(await encodeMenu(m))]) {
      expect(saveMenus([{ ...m, ...r.menu }])[0].days).toEqual(m.days)
    }
  })
})
