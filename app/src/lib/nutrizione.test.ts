import { describe, expect, it } from 'vitest'
import { RECIPES } from './data'
import { TEMPLATES } from './menu'
import { dayKcal, formatKg, recipeKcalFor, recipeWeight } from './nutrizione'
import type { Group } from './types'

const r = (name: string) => RECIPES.find((x) => x.name === name)!
const lc: Group = { branca: 'lc', persone: 10, activity: 0 }
const rs: Group = { branca: 'rs', persone: 10, activity: 2 }

describe('kcal e pesi', () => {
  it('le kcal a persona crescono con branca e attività', () => {
    const pasta = r('Pasta al pomodoro')
    expect(recipeKcalFor(pasta, rs)).toBeGreaterThan(recipeKcalFor(pasta, lc) * 1.3)
  })
  it('una giornata di un menù modello sta tra 1.500 e 4.000 kcal a persona', () => {
    const t = TEMPLATES.find((x) => x.id === 'campo-estivo-eg')!
    const k = dayKcal(t.days[2], { branca: 'eg', persone: 25, activity: 1 })
    expect(k).toBeGreaterThan(1500)
    expect(k).toBeLessThan(4000)
  })
  it("nel peso da portare non c'è l'acqua, che è a parte", () => {
    const te = r('Latte/tè con biscotti')
    const w = recipeWeight(te, lc)
    expect(w.acqua).toBeCloseTo((150 * 1.05 * 10) / 1000)
    expect(w.kg).toBeGreaterThan(1)
    expect(recipeWeight(te, lc, 0.5).kg).toBeCloseTo(w.kg / 2)
  })
  it('formatta i pesi', () => {
    expect(formatKg(0.35)).toBe('350 g')
    expect(formatKg(12.34)).toBe('12,3 kg')
  })
})
