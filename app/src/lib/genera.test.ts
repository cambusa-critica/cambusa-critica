import { describe, expect, it } from 'vitest'
import { RECIPES } from './data'
import { DEFAULT_SLOTS, eligible, generateMenu, type MenuOptions } from './genera'
import { recipeById, SLOTS, TEMPLATES } from './menu'
import { evaluate } from './valuta'

const base: MenuOptions = {
  group: { branca: 'eg', male: 12, female: 10, activity: 1 },
  start: '2026-07-20', days: 10, ele: true, fresco: true, integrale: true, trapper: true,
  slots: DEFAULT_SLOTS,
}
const name = (id: string | null) => recipeById(id)?.name

describe('generateMenu', () => {
  for (const seed of [1, 2, 3, 42, 1234]) {
    const days = generateMenu(base, seed)
    it(`regole fisse (seed ${seed})`, () => {
      expect(days).toHaveLength(10)
      expect(days[0].br).toBeNull()
      expect(name(days[0].pr1)).toBe('Pranzo al sacco da casa')
      expect(days[0].pr2).toBeNull()
      expect(name(days[4].pr1)).toBe('Pranzo Trapper')
      for (const s of SLOTS.filter((s) => s.meal === 'cena')) expect(days[9][s.key]).toBeNull()
      expect(name(days[1].cep)).toBe('Pane integrale')
      expect(name(days[1].prp)).toBe('Pane bianco')
    })
    it(`rispetta struttura e categorie (seed ${seed})`, () => {
      for (const d of days)
        for (const s of SLOTS) {
          if (!base.slots[s.key]) expect(d[s.key]).toBeNull()
          const r = recipeById(d[s.key])
          if (r) expect(r.category).toBe(s.category)
        }
    })
    it(`nessun piatto ripetuto nella stessa giornata (seed ${seed})`, () => {
      for (const d of days) {
        const ids = SLOTS.filter((s) => s.category !== 'pane').map((s) => d[s.key]).filter(Boolean)
        expect(new Set(ids).size).toBe(ids.length)
      }
    })
  }

  it('senza elettricità non propone ricette che la richiedono', () => {
    const days = generateMenu({ ...base, ele: false }, 7)
    for (const d of days) for (const id of Object.values(d)) expect(recipeById(id)?.ele ?? 0).toBe(0)
  })

  it('in route solo ricette adatte alla route', () => {
    const o: MenuOptions = { ...base, group: { ...base.group, branca: 'rs', activity: 2 }, fresco: false }
    const days = generateMenu(o, 9)
    for (const d of days)
      for (const s of SLOTS) {
        const r = recipeById(d[s.key])
        if (r && r.auto) expect(r.route).toBe(1)
      }
  })

  it('stesso seed, stesso menù', () => {
    expect(generateMenu(base, 5)).toEqual(generateMenu(base, 5))
  })

  it('ogni categoria ha ricette disponibili in estate', () => {
    for (const c of ['colazione', 'primo', 'secondo', 'contorno', 'frutta', 'merenda'] as const)
      expect(RECIPES.some((r) => r.category === c && eligible(r, base, 7))).toBe(true)
  })
})

describe('evaluate', () => {
  it('un giorno solo non si valuta', () => {
    expect(evaluate(generateMenu({ ...base, days: 1 }, 1))).toBeNull()
  })
  it('un menù vuoto non si valuta', () => {
    expect(evaluate([{}, {}, {}] as never)).toBeNull()
  })
  it('punteggio tra 0 e 100, massimo 100', () => {
    for (const t of TEMPLATES) {
      const e = evaluate(t.days)!
      expect(e.score).toBeGreaterThanOrEqual(0)
      expect(e.score).toBeLessThanOrEqual(100)
      expect(e.criteria.reduce((s, c) => s + c.max, 0)).toBe(100)
    }
  })
})

describe('controlli di stagione e pane integrale', () => {
  it('un menù generato con "solo di stagione" non ha piatti fuori stagione', async () => {
    const { outOfSeason, daysWithoutWholegrain } = await import('./valuta')
    const { dayDate } = await import('./genera')
    for (const seed of [1, 2, 3]) {
      const days = generateMenu(base, seed)
      const month = (i: number) => dayDate(base.start, i).getMonth() + 1
      expect(outOfSeason(days, month)).toEqual([])
      expect(daysWithoutWholegrain(days)).toEqual([])
    }
  })
  it('il menù estivo spostato a dicembre risulta fuori stagione', async () => {
    const { outOfSeason } = await import('./valuta')
    const t = TEMPLATES.find((x) => x.id === 'campo-estivo-eg')!
    expect(outOfSeason(t.days, () => 12).length).toBeGreaterThan(0)
  })
})
