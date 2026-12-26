import { describe, expect, it } from 'vitest'
import { ingredientOf, RECIPES, recipeKcal } from './data'
import { labelIngredients, noKnownGluten } from './dieta'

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

  it('se nome o procedimento parlano di pane, farina, pasta…, la ricetta non passa per «senza ingredienti con glutine»', () => {
    const parole = /(?<!\p{L})(pane|pan ?grattato|crostini|farina|pasta|biscott\p{L}*|birra|besciamella|orzo|farro|cous ?cous|burgul|grissini|piadin\p{L}*|cracker|muesli|avena|salsa di soia|semolino|focaccia|w[uü]rstel|salsiccia|dado)(?!\p{L})/iu
    const daVedere = RECIPES.filter((r) => noKnownGluten(r) && labelIngredients(r).length === 0 && parole.test(`${r.name} ${r.recipe}`))
    // «buoni con il pane»: un consiglio per servirli, non un ingrediente
    expect(daVedere.map((r) => r.name)).toEqual(['Cannellini al pomodoro e salvia'])
  })
})

describe('prodotti da controllare in etichetta (ABC della dieta del celiaco, AIC)', () => {
  it('farine, fecole, lievito chimico e salumi «a rischio» hanno il segno', () => {
    for (const n of ['farina di mais', 'farina di castagne', 'fecola di patate', 'cacao amaro', 'lievito per dolci', 'vaniglia', 'brodo vegetale', 'affettato', 'salsiccia']) {
      expect(ingredientOf(n)?.etichetta, n).toBe(true)
    }
  })
})
