import { describe, expect, it } from 'vitest'
import { ingredientOf, RECIPES, recipeKcal } from './data'

const byName = (n: string) => RECIPES.find((r) => r.name === n)!

describe('recipeKcal', () => {
  it('conta gli ingredienti a pezzi con il loro peso medio', () => {
    // la frittata ha un uovo a testa: senza il peso per unità risultava ~60 kcal
    expect(recipeKcal(byName('Frittata'))).toBeGreaterThan(100)
  })
  it('dà valori plausibili per un primo', () => {
    const k = recipeKcal(byName('Pasta al pomodoro'))
    expect(k).toBeGreaterThan(250)
    expect(k).toBeLessThan(500)
  })
})

describe('coerenza tra testo e ingredienti', () => {
  it('se il procedimento usa il brodo, il brodo è tra gli ingredienti', () => {
    const senza = RECIPES.filter((r) => /\bbrodo\b/i.test(r.recipe) && !r.ingredients.some((i) => /\bbrodo\b/i.test(i.name)))
    expect(senza.map((r) => r.name)).toEqual([])
  })
})

describe('prodotti da controllare in etichetta (ABC della dieta del celiaco, AIC)', () => {
  it('farine, fecole, lievito chimico e salumi «a rischio» hanno il segno', () => {
    for (const n of ['farina di mais', 'farina di castagne', 'fecola di patate', 'cacao amaro', 'lievito per dolci', 'vaniglia', 'brodo vegetale', 'affettato', 'salsiccia']) {
      expect(ingredientOf(n)?.etichetta, n).toBe(true)
    }
  })
})
