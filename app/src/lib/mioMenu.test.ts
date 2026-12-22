import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from './genera'
import { RECIPE_ALIASES } from './menu'
import { addMenu, exportMenu, importMenu, loadMenus, updateMenus, type SavedMenu } from './mioMenu'

const opts: MenuOptions = {
  group: { branca: 'lc', persone: 17, activity: 1 }, start: '2027-07-01', days: 6,
  ele: true, frigo: true, fresco: true, integrale: true, trapper: false, slots: DEFAULT_SLOTS,
}
const menu: SavedMenu = { id: 'x', name: 'Prova', opts, days: generateMenu(opts, 3), created: '', updated: '' }

describe('esporta / importa', () => {
  it('andata e ritorno senza perdite', () => {
    const r = importMenu(exportMenu(menu))
    expect(r.missing).toEqual([])
    expect(r.menu.days).toEqual(menu.days)
    expect(r.menu.opts).toEqual(opts)
    expect(r.menu.name).toBe('Prova')
  })
  it('segnala i piatti che non esistono più', () => {
    const f = JSON.parse(exportMenu(menu))
    f.days[1].pr1 = { category: 'primo', name: 'Piatto inventato' }
    const r = importMenu(JSON.stringify(f))
    expect(r.missing).toEqual(['Piatto inventato'])
    expect(r.menu.days[1].pr1).toBeNull()
  })
  it('rifiuta file non validi', () => {
    expect(() => importMenu('ciao')).toThrow(/non è un menù/)
    expect(() => importMenu('{"format":"altro"}')).toThrow(/non è un menù/)
  })
})

describe('file e dati danneggiati non bloccano l\'app', () => {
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
  const file = (patch: object) => JSON.stringify({ ...JSON.parse(exportMenu(menu)), ...patch })

  it('nome, date e opzioni sbagliati prendono valori validi', () => {
    const r = importMenu(file({ name: { x: 1 }, opts: { start: 5, ele: 'sì', slots: 3, group: { branca: 'xx', persone: 'tanti', activity: 'molta' } } }))
    expect(r.menu.name).toBe('Menù importato')
    expect(r.menu.opts.start).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(r.menu.opts.ele).toBe(true)
    expect(r.menu.opts.slots).toEqual(DEFAULT_SLOTS)
    expect(r.menu.opts.group).toEqual({ branca: 'eg', activity: 1, persone: 0 })
  })
  it('giorni e piatti malformati diventano pasti vuoti', () => {
    const r = importMenu(file({ days: [null, 7, { pr1: 'testo', se1: { name: 3 } }] }))
    expect(r.menu.days).toHaveLength(3)
    expect(r.menu.days[2].pr1).toBeNull()
  })
  it('rifiuta menù troppo lunghi o senza giorni', () => {
    expect(() => importMenu(file({ days: Array(61).fill({}) }))).toThrow(/da 1 a 60/)
    expect(() => importMenu(file({ days: [] }))).toThrow(/da 1 a 60/)
    expect(() => importMenu(file({ version: '2' }))).toThrow(/più recente/)
  })
  it('i menù salvati danneggiati vengono letti o scartati, senza errori', () => {
    store.set('cc:miei-menu', JSON.stringify([null, 'x', { days: 3 }, { name: 5, opts: { start: 5 }, days: [{ pr1: 7 }] }, { ...menu }]))
    const list = loadMenus()
    expect(list).toHaveLength(2)
    expect(list[0].name).toBe('Menù')
    expect(list[0].opts.start).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(list[0].days[0]).toEqual({})
    expect(list[1].name).toBe('Prova')
    store.set('cc:miei-menu', '{"non":"una lista"}')
    expect(loadMenus()).toEqual([])
  })
})


describe('nessun menù va perso', () => {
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
  it('una modifica parte dai menù salvati in quel momento (altra scheda aperta)', () => {
    const a = addMenu({ name: 'A', opts, days: menu.days })
    addMenu({ name: 'B, da un\'altra scheda', opts, days: menu.days })
    updateMenus((all) => all.map((m) => (m.id === a ? { ...m, name: 'A modificato' } : m)))
    expect(loadMenus().map((m) => m.name)).toEqual(['B, da un\'altra scheda', 'A modificato'])
  })
  it('un elenco illeggibile si mette da parte prima di salvarne uno nuovo', () => {
    const rotto = '[{"id":"a","name":"Campo 2026"'
    store.set('cc:miei-menu', rotto)
    expect(loadMenus()).toEqual([])
    addMenu({ name: 'Nuovo', opts, days: menu.days })
    loadMenus()
    expect([...store].filter(([k]) => k.startsWith('cc:miei-menu-danneggiati')).map(([, v]) => v)).toEqual([rotto])
  })
  it('una ricetta rinominata resta nel menù e nel file esportato', () => {
    const nuovo = menu.days[1].pr1!
    RECIPE_ALIASES['primo--vecchio-nome'] = nuovo
    try {
      const vecchio = { ...menu, days: menu.days.map((d, i) => (i === 1 ? { ...d, pr1: 'primo--vecchio-nome' } : d)) }
      expect(importMenu(exportMenu(vecchio)).menu.days[1].pr1).toBe(nuovo)
      store.set('cc:miei-menu', JSON.stringify([vecchio]))
      expect(loadMenus()[0].days[1].pr1).toBe(nuovo)
    } finally { delete RECIPE_ALIASES['primo--vecchio-nome'] }
  })
})

it('i menù salvati fino alla 4.0.1, senza l\'opzione del frigo, valgono come con il frigo', () => {
  const { frigo: _frigo, ...vecchie } = opts
  void _frigo
  expect(importMenu(exportMenu({ ...menu, opts: vecchie as MenuOptions })).menu.opts.frigo).toBe(true)
  expect(importMenu(exportMenu({ ...menu, opts: { ...opts, frigo: false } })).menu.opts.frigo).toBe(false)
})
