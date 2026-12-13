import { describe, expect, it } from 'vitest'
import { RECIPES, recipeKcal } from './data'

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
