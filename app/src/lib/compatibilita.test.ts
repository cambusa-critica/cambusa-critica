/**
 * Compatibilità con i menù già salvati dagli utenti: ogni nuova versione dell'app deve continuare a leggerli.
 * I file in fixtures/ sono "fotografie" dei formati usati dalle versioni pubblicate: NON vanno aggiornati
 * per far passare i test. Se un test fallisce, serve una migrazione (in loadMenus/importMenu) o un alias.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import publishedIds from '@data/ricette-pubblicate.json'
import { RECIPES } from './data'
import { RECIPE_ALIASES, recipeById, SLOTS } from './menu'
import { importMenu, loadMenus, saveMenus } from './mioMenu'
import { vegAlternative, vegAutoKey, isVegetarian } from './dieta'
import savedV40 from './fixtures/miei-menu-4.0.json?raw'
import personalV41 from './fixtures/mie-ricette-4.1.json?raw'
import exportedV41 from './fixtures/menu-esportato-4.1.cambusa.json?raw'
import linkV41 from './fixtures/link-4.1.txt?raw'
import linkVegV41 from './fixtures/link-4.1-vegetariani.txt?raw'
import { decodeMenu } from './passaggio'
import { addPersonals, loadPersonals } from './personali'
import exportedV1 from './fixtures/menu-esportato-v1.cambusa.json?raw'

// localStorage finto (i test girano in Node)
const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(), key: () => null, length: 0,
  } as Storage
})

/** Ogni piatto (e alternativa vegetariana) del menù corrisponde a una ricetta esistente. */
const allDishesResolve = (days: Record<string, string | null>[]) =>
  days.every((d) => Object.entries(d).every(([k, v]) => k.endsWith('~vegauto')
    ? v!.split('>').every((id) => recipeById(id) !== undefined)
    : v === null || recipeById(v) !== undefined))

describe('compatibilità con i menù salvati', () => {
  it('le ricette pubblicate esistono ancora (direttamente o tramite alias)', () => {
    const missing = (publishedIds as string[]).filter((id) => !recipeById(id))
    expect(missing, 'ricette sparite: aggiungi un alias in data/alias-ricette.json').toEqual([])
  })

  it("l'elenco delle ricette pubblicate comprende tutte quelle attuali", () => {
    const published = new Set(publishedIds as string[])
    expect(RECIPES.map((r) => r.id).filter((id) => !published.has(id)), 'aggiungile a data/ricette-pubblicate.json').toEqual([])
  })

  it('gli alias puntano a ricette esistenti', () => {
    const ids = new Set(RECIPES.map((r) => r.id))
    expect(Object.values(RECIPE_ALIASES).filter((id) => !ids.has(id))).toEqual([])
  })

  it('le chiavi dei pasti salvate nei menù esistono ancora', () => {
    const keys = SLOTS.map((s) => s.key)
    for (const k of ['br', 'pr1', 'pr2', 'prc', 'pr3', 'prf', 'prp', 'sn', 'ce1', 'ce2', 'cec', 'ce3', 'cef', 'cep'])
      expect(keys).toContain(k)
  })

  it('legge i menù salvati dalla versione 4.0', () => {
    store.set('cc:miei-menu', savedV40)
    const [m] = loadMenus()
    expect(m.name).toBe('Campo estivo reparto')
    expect(m.opts.group).toMatchObject({ branca: 'eg', persone: 24, vegetariani: 3, celiaci: 1 })
    expect(m.days).toHaveLength(5)
    expect(allDishesResolve(m.days)).toBe(true)
  })

  it('legge il menù unico delle prime versioni web, con maschi e femmine', () => {
    const [old] = JSON.parse(savedV40)
    const { id: _id, created: _c, ...rest } = old
    store.set('cc:menu-corrente', JSON.stringify({ ...rest, opts: { ...rest.opts, group: { branca: 'lc', male: 10, female: 8, activity: 1 } } }))
    const list = loadMenus()
    expect(list).toHaveLength(1)
    expect(list[0].opts.group.persone).toBe(18)
    expect(allDishesResolve(list[0].days)).toBe(true)
  })

  it('importa i file esportati dalla versione 4.0', () => {
    const r = importMenu(exportedV1)
    expect(r.missing).toEqual([])
    expect(r.menu.days).toHaveLength(5)
    expect(allDishesResolve(r.menu.days)).toBe(true)
  })

  it("fissa le alternative vegetariane automatiche: un'altra versione con più ricette non le cambia", () => {
    store.set('cc:miei-menu', savedV40)
    const [m] = loadMenus()
    // al primo avvio le alternative vengono scritte nel menù salvato
    const saved = JSON.parse(store.get('cc:miei-menu')!)[0]
    const day = saved.days.findIndex((d: object) => Object.keys(d).some((k) => k.endsWith('~vegauto')))
    expect(day).toBeGreaterThanOrEqual(0)
    const frozen = Object.entries(saved.days[day]).filter(([k]) => k.endsWith('~vegauto'))
    // un'alternativa fissata diversa da quella che si calcolerebbe oggi resta quella fissata
    const [slotKey, value] = frozen[0] as [string, string]
    const slot = slotKey.replace('~vegauto', '')
    const [main, alt] = value.split('>')
    const other = RECIPES.find((r) => r.category === recipeById(alt)!.category && isVegetarian(r) && r.id !== alt)!
    const days = m.days.map((d, i) => (i === day ? { ...d, [vegAutoKey(slot)]: `${main}>${other.id}` } : d))
    expect(vegAlternative(days, day, slot)?.id).toBe(other.id)
    // e resta tale dopo un nuovo salvataggio e una nuova lettura
    saveMenus([{ ...m, days }])
    expect(vegAlternative(loadMenus()[0].days, day, slot)?.id).toBe(other.id)
    // se nello slot si cambia piatto, l'alternativa fissata non vale più
    const changed = days.map((d, i) => (i === day ? { ...d, [slot]: RECIPES.find((r) => r.category === recipeById(main)!.category && !isVegetarian(r) && r.id !== main)!.id } : d))
    const fresh = saveMenus([{ ...m, days: changed }])[0]
    expect(fresh.days[day][vegAutoKey(slot)]!.split('>')[0]).toBe(changed[day][slot])
  })

  it('legge le ricette personali salvate dalla versione 4.1 e i menù esportati che le contengono', () => {
    store.set('cc:mie-ricette', personalV41)
    expect(loadPersonals()).toEqual(JSON.parse(personalV41))
    const r = recipeById('mia-esempio410')!
    expect(r.ingredients.filter((i) => i.fuoriLista).map((i) => i.name)).toEqual(['Pesto di erbe'])
    expect(r.flags).toEqual(['VERDURA', 'FORMAGGIO'])
    store.clear()
    const imported = importMenu(exportedV41)
    expect(imported.missing).toEqual([])
    addPersonals(imported.ricette)
    expect(recipeById(imported.menu.days[1].pr1)?.name).toBe('Pizzoccheri del campo')
  })

  it('apre i link e i codici QR creati dalla versione 4.1', async () => {
    expect(await decodeMenu(linkV41.trim())).toEqual(importMenu(exportedV41))
  })

  it("nell'elenco delle ricette pubblicate si aggiunge solo in coda: i link indicano i piatti con la posizione", async () => {
    const first = (publishedIds as string[]).slice(0, 214).join('\n')
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(first)))
    expect([...hash].map((x) => x.toString(16).padStart(2, '0')).join(''), 'ordine cambiato in data/ricette-pubblicate.json')
      .toBe('3705f20318b2aa09f191c8e777471e10072bc85ed860806ae5a20958e7b61bce')
  })

  it('nei link della versione 4.1 le alternative vegetariane automatiche restano quelle di chi li ha creati', async () => {
    const { menu, missing } = await decodeMenu(linkVegV41.trim())
    expect(missing).toEqual([])
    expect(menu.days.flatMap((d, i) => Object.entries(d).filter(([k]) => k.endsWith('~vegauto')).map(([k, v]) => `${i} ${k} ${v}`)).sort()).toEqual([
      '1 pr2~vegauto secondo--palombo-alla-livornese>secondo--fagioli-e-cipolle',
      '2 pr2~vegauto secondo--scaloppine-al-prezzemolo>secondo--frittata-di-ricotta',
      '3 pr2~vegauto secondo--merluzzo-alla-pizzaiola>secondo--sformato-di-ceci',
      '3 cec~vegauto piatto_unico--pasta-al-ragu>piatto_unico--pasta-zucchine-e-cannellini',
    ].sort())
  })
})
