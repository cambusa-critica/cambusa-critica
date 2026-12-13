import { describe, expect, it } from 'vitest'
import { recipeById, SLOTS, TEMPLATES } from './menu'
import { formatShopping, shoppingList } from './spesa'
import type { Group } from './types'

const group: Group = { branca: 'lc', male: 10, female: 10, activity: 1 }

describe('menu modello', () => {
  it('ogni piatto dei modelli corrisponde a una ricetta della categoria giusta', () => {
    for (const t of TEMPLATES) {
      expect(t.days.length).toBe(t.durata)
      for (const day of t.days) {
        for (const s of SLOTS) {
          const id = day[s.key]
          if (id) expect(recipeById(id)?.category).toBe(s.category)
        }
      }
    }
  })
  it('almeno un piatto al giorno', () => {
    for (const t of TEMPLATES) for (const d of t.days) expect(Object.values(d).some(Boolean)).toBe(true)
  })
})

describe('lista della spesa', () => {
  const t = TEMPLATES[0]
  it('la lista totale è la somma delle liste giornaliere', () => {
    const total = shoppingList(t.days, group)
    const sum = new Map<string, number>()
    t.days.forEach((_, i) => shoppingList(t.days, group, i).forEach((x) => sum.set(x.key, (sum.get(x.key) ?? 0) + x.dose)))
    for (const x of total) expect(x.dose).toBeCloseTo(sum.get(x.key)!)
  })
  it("l'acqua non va in lista", () => {
    expect(shoppingList(t.days, group).some((x) => x.name.toLowerCase() === 'acqua')).toBe(false)
  })
  it('formatta le quantità', () => {
    expect(formatShopping({ dose: 2160, unit: 'gr' })).toBe('2,2 kg')
    expect(formatShopping({ dose: 850, unit: 'ml' })).toBe('850 ml')
    expect(formatShopping({ dose: 0, unit: 'qb' })).toBe('q.b.')
    expect(formatShopping({ dose: 3, unit: 'spicchio' })).toBe('3 spicchi')
  })
})
