import { describe, expect, it } from 'vitest'
import { recipeById, SLOTS, TEMPLATES } from './menu'
import { ingredientOf as info } from './data'
import { checkedItems, formatShopping, shoppingList, totalCost } from './spesa'
import type { Group } from './types'

const group: Group = { branca: 'lc', persone: 20, activity: 1 }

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

describe('vegetariani, celiaci e costi', () => {
  const t = TEMPLATES[0]
  const kg = (items: ReturnType<typeof shoppingList>, re: RegExp) =>
    items.filter((x) => re.test(x.name)).reduce((s, x) => s + x.dose, 0)

  it('con dei vegetariani si compra meno carne e pesce', () => {
    const base = shoppingList(t.days, group)
    const veg = shoppingList(t.days, { ...group, vegetariani: 5 })
    const meat = /pollo|tacchino|vitellone|manzo|salsiccia|merluzzo|nasello|orata|palombo|sogliola|affettato/i
    expect(kg(veg, meat)).toBeLessThan(kg(base, meat) * 0.8)
  })
  it('tutti vegetariani: niente carne né pesce in lista', () => {
    const veg = shoppingList(t.days, { ...group, vegetariani: 20 })
    for (const x of veg) expect(info(x.name)?.vegetariano).not.toBe(false)
  })
  it('per i celiaci la loro parte di pasta diventa senza glutine', () => {
    const base = shoppingList(t.days, group)
    const cel = shoppingList(t.days, { ...group, celiaci: 2 })
    const pasta = kg(base, /^Pasta$/)
    const sg = kg(cel, /^Pasta senza glutine$/)
    expect(sg).toBeGreaterThan(pasta * 0.05)
    expect(sg + kg(cel, /^Pasta$/)).toBeGreaterThan(pasta * 0.95)
  })
  it('stima un costo plausibile', () => {
    const items = shoppingList(t.days, group)
    const perPersonDay = totalCost(items) / 20 / t.days.length
    expect(perPersonDay).toBeGreaterThan(2)
    expect(perPersonDay).toBeLessThan(15)
  })
})

describe('spunte della spesa', () => {
  const item = (dose: number, unit = 'gr') => ({ key: 'x', name: 'x', unit, dose, section: 'Altro' as const })
  it('una voce presa torna da prendere se la quantità aumenta', () => {
    expect(checkedItems([item(500)], { x: 500 }).x).toBe(true)
    expect(checkedItems([item(400)], { x: 500 }).x).toBe(true)
    expect(checkedItems([item(600)], { x: 500 }).x).toBe(false)
  })
  it('valgono ancora le spunte salvate fino alla 4.0.1 (true) e quelle dei q.b.', () => {
    expect(checkedItems([item(600)], { x: true }).x).toBe(true)
    expect(checkedItems([item(0, 'qb')], { x: true }).x).toBe(true)
    expect(checkedItems([item(600)], { x: false }).x).toBe(false)
    expect(checkedItems([item(600)], {}).x).toBe(false)
  })
})
