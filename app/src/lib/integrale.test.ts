import { describe, expect, it } from 'vitest'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from './genera'
import { dishAt, dishName, isPastaDish, isWhole, PASTA_SLOTS, wholeKey } from './integrale'
import { recipeById, repeatDish, type MenuDay } from './menu'
import { exportMenu, importMenu, type SavedMenu } from './mioMenu'
import { shoppingList } from './spesa'
import { daysWithoutWholegrain, evaluate } from './valuta'

const opts: MenuOptions = {
  group: { branca: 'eg', persone: 20, activity: 1 }, start: '2027-07-10', days: 8,
  ele: true, frigo: true, fresco: true, integrale: false, trapper: false, slots: DEFAULT_SLOTS,
}
const wholes = (days: MenuDay[]) => days.flatMap((d) => PASTA_SLOTS.filter((s) => isPastaDish(recipeById(d[s]))).map((s) => isWhole(d, s)))
const pasta = 'primo--pasta-al-pomodoro'
const names = (days: MenuDay[], g = opts.group) => shoppingList(days, g).map((x) => x.name)

describe('pasta integrale', () => {
  it('no, sempre, un piatto sì e uno no', () => {
    expect(wholes(generateMenu(opts, 4)).some(Boolean)).toBe(false)
    const sempre = wholes(generateMenu({ ...opts, pasta: 'sempre' }, 4))
    expect(sempre.length).toBeGreaterThan(1)
    expect(sempre.every(Boolean)).toBe(true)
    wholes(generateMenu({ ...opts, pasta: 'alterni' }, 4)).forEach((w, i) => expect(w).toBe(i % 2 === 0))
  })
  it('cambia la spesa, il nome e gli ingredienti, non la ricetta', () => {
    const day: MenuDay = { pr1: pasta, [wholeKey('pr1')]: 'si' }
    expect(names([day])).toContain('Pasta integrale')
    expect(names([day])).not.toContain('Pasta')
    expect(names([{ pr1: pasta }])).toContain('Pasta')
    expect(dishName(day, 'pr1')).toBe('Pasta al pomodoro (integrale)')
    expect(dishAt(day, 'pr1')!.id).toBe(pasta)
    expect(recipeById(pasta)!.ingredients.some((i) => i.name === 'Pasta integrale')).toBe(false)
  })
  it('ai celiaci resta la pasta senza glutine', () => {
    expect(names([{ pr1: pasta, [wholeKey('pr1')]: 'si' }], { ...opts.group, celiaci: 2 })).toContain('Pasta senza glutine')
  })
  it('non vale per i piatti che non sono di pasta', () => {
    expect(isWhole({ pr1: 'primo--risotto-giallo', [wholeKey('pr1')]: 'si' }, 'pr1')).toBe(false)
  })
  it('si conserva nel file esportato e quando si ripete il piatto', () => {
    const days = generateMenu({ ...opts, pasta: 'alterni' }, 4)
    const m: SavedMenu = { id: 'x', name: 'P', opts: { ...opts, pasta: 'alterni' }, days, created: '', updated: '' }
    const r = importMenu(exportMenu(m)).menu
    expect(r.days).toEqual(days)
    expect(r.opts.pasta).toBe('alterni')
    const rep = repeatDish([{ pr1: pasta, [wholeKey('pr1')]: 'si' }, { pr1: 'primo--risotto-giallo' }], 0, 'pr1', 'tutti')
    expect(isWhole(rep[1], 'pr1')).toBe(true)
  })
})

describe('pane integrale', () => {
  const pani = (o: Partial<MenuOptions>) => {
    const days = generateMenu({ ...opts, ...o }, 4)
    const of = (k: string) => [...new Set(days.map((d) => d[k]).filter(Boolean))]
    return [of('prp'), of('cep')]
  }
  const B = ['pane--pane-bianco'], I = ['pane--pane-integrale']
  it('mai, solo a cena (anche per i menù che non lo indicano), sempre', () => {
    expect(pani({ integrale: false, pane: 'sempre' })).toEqual([B, B])
    expect(pani({ integrale: true })).toEqual([B, I])
    expect(pani({ integrale: true, pane: 'cena' })).toEqual([B, I])
    expect(pani({ integrale: true, pane: 'sempre' })).toEqual([I, I])
  })
})

describe('cereali integrali nel voto: qualcosa di integrale ogni giorno', () => {
  const cer = (days: MenuDay[]) => evaluate(days)!.criteria.find((c) => c.flag === 'CEREALI')!
  const menu = (d: MenuDay) => Array.from({ length: 7 }, (_, i) => (i === 6 ? { pr1: pasta } : { pr1: pasta, ...d }))
  it('la pasta normale e il pane bianco non contano', () => {
    expect(cer(menu({ cep: 'pane--pane-bianco' })).score).toBe(0)
  })
  it('contano il pane integrale, la pasta integrale e i cereali in chicchi', () => {
    for (const d of [{ cep: 'pane--pane-integrale' }, { [wholeKey('pr1')]: 'si' }, { cec: 'piatto_unico--insalata-di-farro' }] as MenuDay[]) {
      expect(cer(menu(d)).score).toBe(10)
      expect(daysWithoutWholegrain(menu(d))).toEqual([])
    }
  })
  it('più volte nello stesso giorno vale come una', () => {
    expect(cer(menu({ cep: 'pane--pane-integrale', prp: 'pane--pane-integrale' })).count).toBe(6)
  })
  it('un giorno senza su una settimana: 7 punti', () => {
    const days = menu({ cep: 'pane--pane-integrale' }); days[2] = { pr1: pasta }
    expect(cer(days).score).toBe(7)
  })
})
