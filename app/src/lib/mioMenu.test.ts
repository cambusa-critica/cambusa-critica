import { describe, expect, it } from 'vitest'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from './genera'
import { exportMenu, importMenu, type SavedMenu } from './mioMenu'

const opts: MenuOptions = {
  group: { branca: 'lc', male: 8, female: 9, activity: 1 }, start: '2027-07-01', days: 6,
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
