import { describe, expect, it } from 'vitest'
import { RECIPES } from './data'
import { repeatDish, type MenuDay } from './menu'

const id = (name: string) => RECIPES.find((r) => r.name === name)!.id
const sacco = id('Pranzo al sacco da casa')
const latte = id('Latte/tè con biscotti')
const yogurt = id('Yogurt/tè e biscotti')

// 5 giorni: niente colazione il primo, pranzo al sacco il primo giorno
const days: MenuDay[] = [
  { br: null, pr1: sacco },
  { br: yogurt, pr1: id('Pasta al pomodoro') },
  { br: yogurt, pr1: id('Gazpacho') },
  { br: yogurt, pr1: id('Risotto verde') },
  { br: yogurt, pr1: id('Pasta e patate') },
]

describe('ripetere un piatto', () => {
  it('in tutti i giorni, saltando quelli senza quel pasto', () => {
    const out = repeatDish([...days.slice(0, 1), { ...days[1], br: latte }, ...days.slice(2)], 1, 'br', 'tutti')
    expect(out.map((d) => d.br)).toEqual([null, latte, latte, latte, latte])
  })
  it('a giorni alterni, a partire dal giorno scelto', () => {
    const start = days.map((d, j) => (j === 2 ? { ...d, br: latte } : d))
    expect(repeatDish(start, 2, 'br', 'alterni').map((d) => d.br)).toEqual([null, yogurt, latte, yogurt, latte])
  })
  it('non tocca il pranzo al sacco', () => {
    const out = repeatDish(days, 3, 'pr1', 'tutti')
    expect(out[0].pr1).toBe(sacco)
    expect(out.slice(1).every((d) => d.pr1 === days[3].pr1)).toBe(true)
  })
  it("copia anche l'alternativa vegetariana scelta", () => {
    const start = days.map((d, j) => (j === 1 ? { ...d, 'pr1~veg': null } : j === 2 ? { ...d, 'pr1~veg': 'x' } : d))
    const out = repeatDish(start, 1, 'pr1', 'tutti')
    expect(out[2]['pr1~veg']).toBeNull()
    expect('pr1~veg' in out[3]).toBe(true)
    expect(repeatDish(days, 1, 'pr1', 'tutti').every((d) => !('pr1~veg' in d))).toBe(true)
  })
})
