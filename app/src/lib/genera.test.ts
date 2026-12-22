import { describe, expect, it } from 'vitest'
import { fridgeIngredients, RECIPES } from './data'
import { DEFAULT_SLOTS, eligible, generateMenu, type MenuOptions } from './genera'
import { recipeById, SLOTS, TEMPLATES } from './menu'
import { evaluate, explain, pointsFor, WEEKLY_LIMITS } from './valuta'

const base: MenuOptions = {
  group: { branca: 'eg', persone: 22, activity: 1 },
  start: '2026-07-20', days: 10, ele: true, frigo: true, fresco: true, integrale: true, trapper: true,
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

  it('senza forno non propone ricette che lo richiedono', () => {
    const days = generateMenu({ ...base, ele: false }, 7)
    for (const d of days) for (const id of Object.values(d)) expect(recipeById(id)?.ele ?? 0).toBe(0)
  })

  it('senza frigo non propone ricette con ingredienti da frigo, nemmeno il pranzo trapper', () => {
    for (const seed of [1, 2, 3, 42, 1234]) {
      const days = generateMenu({ ...base, frigo: false }, seed)
      for (const d of days) for (const id of Object.values(d)) expect(id ? fridgeIngredients(recipeById(id)!) : []).toEqual([])
      expect(name(days[4].pr1)).toBe('Pranzo Trapper vegetariano')
      expect(evaluate(days)!.score).toBeGreaterThanOrEqual(90)
    }
  })

  it('in route niente ricette da frigo tra quelle proposte', () => {
    expect(RECIPES.filter((r) => r.auto && r.route === 1 && fridgeIngredients(r).length > 0).map((r) => r.name)).toEqual([])
  })

  it('le ricette pensate per la route si propongono solo in route', () => {
    const solo = RECIPES.filter((r) => r.solo_route)
    expect(solo.length).toBeGreaterThan(0)
    const rs: MenuOptions = { ...base, group: { ...base.group, branca: 'rs', activity: 2 } }
    for (const r of solo) {
      expect(eligible(r, base, 7)).toBe(false)
      expect(eligible(r, rs, 7)).toBe(true)
    }
    const ids = new Set(solo.map((r) => r.id))
    expect(generateMenu(rs, 3).some((d) => Object.values(d).some((id) => id && ids.has(id)))).toBe(true)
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

describe('criteri "al massimo" nei campi brevi', () => {
  const rossa = RECIPES.find((r) => r.category === 'secondo' && r.flags.includes('CARNEROSSA') && r.ingredients.length > 0)!.id
  const pasta = RECIPES.find((r) => r.category === 'primo' && !r.flags.includes('CARNEROSSA') && r.ingredients.length > 0)!.id
  const kPrimo = SLOTS.find((s) => s.category === 'primo')!.key
  const kSecondo = SLOTS.find((s) => s.category === 'secondo')!.key
  const camp = (n: number, red: number) =>
    Array.from({ length: n }, (_, i) => ({ [kPrimo]: pasta, [kSecondo]: i < red ? rossa : null }))
  const cr = (n: number, red: number) => evaluate(camp(n, red) as never)!.criteria.find((c) => c.flag === 'CARNEROSSA')!
  it('1 carne rossa in 4 o 7 giorni ha il massimo', () => {
    expect(cr(4, 1).score).toBe(10)
    expect(cr(7, 1).score).toBe(10)
  })
  it('2 in una settimana tolgono metà punti, non tutti', () => {
    expect(cr(7, 2).score).toBe(5)
    expect(cr(4, 2).score).toBe(5)
  })
  it('nei campi lunghi conta la media settimanale', () => {
    expect(cr(14, 2).score).toBe(10)
    expect(cr(14, 3).score).toBe(5)
  })
  it('la spiegazione non ripete la media quando coincide col totale', () => {
    expect(explain(cr(4, 3), 4)).toMatch(/^3 volte in 4 giorni\. Consigliato/)
    expect(explain(cr(14, 6), 14)).toMatch(/circa 3 a settimana/)
  })
})

describe('soglie CREA 2018 verificate (20/12/2026)', () => {
  it('patate: il massimo fino a 2 a settimana', () => {
    expect(pointsFor('PATATE', 2)).toBe(5)
    expect(pointsFor('PATATE', 3)).toBe(0)
  })
  it('uova: il massimo fino a 3, metà punti con 4', () => {
    expect(pointsFor('UOVA', 3)).toBe(10)
    expect(pointsFor('UOVA', 4)).toBe(5)
    expect(pointsFor('UOVA', 5)).toBe(0)
  })
  it('pesce: il massimo da 2 a settimana', () => {
    expect(pointsFor('PESCE', 2)).toBe(5)
    expect(pointsFor('PESCE', 1)).toBe(3)
  })
  it('ogni limite del generatore dà il massimo, una volta in più no', () => {
    for (const [flag, limit] of Object.entries(WEEKLY_LIMITS)) {
      expect(pointsFor(flag, limit)).toBeGreaterThan(pointsFor(flag, limit + 1))
      expect(pointsFor(flag, limit)).toBe(pointsFor(flag, 0))
    }
  })
  it('i menù generati restano nei limiti di carne, dolci, uova, formaggio e patate', () => {
    for (const seed of [1, 2, 3, 42, 1234]) {
      const e = evaluate(generateMenu(base, seed))!
      for (const c of e.criteria) if (c.flag in WEEKLY_LIMITS) expect(c.score, `${c.flag} (seed ${seed})`).toBe(c.max)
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

describe('affettati e stagionalità nel voto', () => {
  const sacco = RECIPES.find((r) => r.name === 'Pranzo al sacco')!.id
  const daCasa = RECIPES.find((r) => r.name === 'Pranzo al sacco da casa')!.id
  const pasta = RECIPES.find((r) => r.category === 'primo' && !r.flags.includes('AFFETTATO') && r.ingredients.length > 0 && (r.months_fresh.length === 0 || r.months_fresh.length === 12))!.id
  const aff = (days: Record<string, string>[]) => evaluate(days as never)!.criteria.find((c) => c.flag === 'AFFETTATO')!
  const week = (n: number) => Array.from({ length: 8 }, (_, i) => ({ pr1: i < n ? sacco : pasta, ce1: pasta }))

  it('si contano i giorni con affettato, non le porzioni', () => {
    const one = week(1)
    const twice = one.map((d, i) => (i === 0 ? { ...d, ce1: sacco } : d))
    expect(aff(twice).weekly).toBe(aff(one).weekly)
    expect(aff(one).score).toBe(10)
  })
  it('tolleranza: 2 giorni su una settimana tolgono pochi punti, 4 tutti', () => {
    expect(aff(week(2)).score).toBe(7)
    expect(aff(week(3)).score).toBe(3)
    expect(aff(week(4)).score).toBe(0)
  })
  it('il pranzo al sacco portato da casa non conta', () => {
    const days = week(1).map((d, i) => (i === 0 ? { ...d, pr1: daCasa } : i === 1 ? { ...d, pr1: sacco } : d))
    expect(aff(days).score).toBe(10)
    expect(aff(days).weekly).toBe(aff(week(1)).weekly)
  })
  it('la stagionalità toglie punti solo con le date, con un mese di tolleranza e al massimo 5', () => {
    const t = TEMPLATES.find((x) => x.id === 'campo-estivo-eg')!
    const senza = evaluate(t.days)!
    expect(senza.season).toBeUndefined()
    const inverno = TEMPLATES.find((x) => x.id === 'campo-invernale-eg')!
    expect(evaluate(inverno.days, () => 1)!.season!.points).toBe(0)
    const dic = evaluate(t.days, () => 12)!
    expect(dic.season!.points).toBe(5)
    expect(dic.score).toBe(Math.max(0, senza.score - 5))
    const anguria = RECIPES.find((r) => r.name === 'Anguria')! // giugno-agosto
    const d = [{ cef: anguria.id, ce1: pasta }, { cef: anguria.id, ce1: pasta }]
    expect(evaluate(d as never, () => 9)!.season!.points).toBe(0) // settembre: un mese dopo agosto
    expect(evaluate(d as never, () => 10)!.season!.points).toBe(2)
  })
})

describe('spiegazione dei criteri senza punteggio pieno', () => {
  const caprese = RECIPES.find((r) => r.name === 'Caprese')!.id
  const aromi = RECIPES.find((r) => r.name === 'Pasta agli aromi')!.id
  const days = Array.from({ length: 5 }, () => ({ pr1: aromi, pr2: caprese }))
  const e = evaluate(days as never)!
  const crit = (flag: string) => e.criteria.find((c) => c.flag === flag)!

  it('troppo formaggio: dice quante volte, il consiglio e in quali piatti', () => {
    const f = crit('FORMAGGIO')
    expect(f.score).toBe(0)
    expect(f.problem).toBe('troppo')
    expect(explain(f, 5)).toBe('10 volte in 5 giorni. Consigliato: al massimo 3 a settimana. '
      + 'Lo trovi in: Pasta agli aromi (g. 1, 2, 3, 4, 5), Caprese (g. 1, 2, 3, 4, 5).')
  })
  it('troppo poco: dice quante volte e quante ne servono, senza elenco di piatti', () => {
    expect(crit('LEGUMI').problem).toBe('poco')
    expect(explain(crit('LEGUMI'), 5)).toBe('Mai nel menù. Consigliato: più di 2 a settimana.')
  })
  it('nessuna spiegazione con il punteggio pieno', () => {
    expect(crit('CARNEROSSA').problem).toBeUndefined()
    expect(explain(crit('CARNEROSSA'), 5)).toBeNull()
  })
})
