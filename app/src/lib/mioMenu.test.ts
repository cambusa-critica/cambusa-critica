import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from './genera'
import { exportMenu, importMenu, loadMenus, type SavedMenu } from './mioMenu'

const opts: MenuOptions = {
  group: { branca: 'lc', persone: 17, activity: 1 }, start: '2027-07-01', days: 6,
  ele: true, fresco: true, integrale: true, trapper: false, slots: DEFAULT_SLOTS,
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

