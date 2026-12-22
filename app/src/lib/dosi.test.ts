import { describe, expect, it } from 'vitest'
import { formatDose, normalizeGroup, totalDose } from './dosi'
import type { Group } from './types'

const g = (over: Partial<Group>): Group => ({ branca: 'lc', persone: 1, activity: 0, ...over })

describe('totalDose (coefficienti LARN 2024, dicembre 2026)', () => {
  it('la dose di base è per una bambina di 10 anni: un L/C sedentario ne mangia 1,05', () => {
    expect(totalDose(80, 'gr', 'pasta', g({}))).toBeCloseTo(84)
  })
  it('un coefficiente per branca, senza distinzione maschi/femmine', () => {
    expect(totalDose(100, 'gr', 'pasta', g({ persone: 20 }))).toBeCloseTo(2100)
    expect(totalDose(100, 'gr', 'pasta', g({ branca: 'eg', persone: 20 }))).toBeCloseTo(100 * 1.3 * 20)
    expect(totalDose(100, 'gr', 'pasta', g({ branca: 'rs', persone: 10 }))).toBeCloseTo(100 * 1.4 * 10)
    expect(totalDose(100, 'gr', 'pasta', g({ branca: 'coca', persone: 10 }))).toBeCloseTo(100 * 1.3 * 10)
  })
  it('campo +10%, route +20%', () => {
    expect(totalDose(100, 'gr', 'pasta', g({ activity: 1 }))).toBeCloseTo(100 * 1.05 * 1.1)
    expect(totalDose(100, 'gr', 'pasta', g({ branca: 'rs', activity: 2 }))).toBeCloseTo(100 * 1.4 * 1.2)
  })
  it('ingredienti a unità: uno a testa, senza coefficienti', () => {
    expect(totalDose(1, 'unità', 'uovo', g({ branca: 'rs', persone: 10, activity: 2 }))).toBe(10)
  })
  it('olio e aglio crescono meno che linearmente', () => {
    const p = 51
    expect(totalDose(10, 'ml', 'olio EVO', g({ persone: p }))).toBeCloseTo(10 * p * Math.exp(-50 / 150))
    expect(totalDose(5, 'gr', 'aglio', g({ persone: 21 }))).toBeCloseTo(5 * 21 * Math.exp(-20 / 30))
  })
  it('olio e aglio non diminuiscono se aumentano le persone', () => {
    for (const [name, unit, dose] of [['olio EVO', 'ml', 5], ['aglio', 'spicchio', 0.2], ['aglio', 'gr', 1]] as const) {
      for (let p = 1; p < 400; p++) {
        expect(totalDose(dose, unit, name, g({ persone: p + 1 }))).toBeGreaterThanOrEqual(totalDose(dose, unit, name, g({ persone: p })) - 1e-9)
      }
    }
  })
  it('aglio: al massimo 1 spicchio ogni 10 persone per piatto', () => {
    for (const p of [10, 20, 30, 60, 100]) for (const dose of [0.1, 0.2, 0.3]) {
      expect(totalDose(dose, 'spicchio', 'Aglio', g({ persone: p }))).toBeLessThanOrEqual(p / 10)
    }
  })
})

describe('normalizeGroup', () => {
  it('i gruppi salvati con maschi e femmine diventano partecipanti', () => {
    expect(normalizeGroup({ branca: 'lc', male: 8, female: 9, activity: 1, vegetariani: 2 } as never))
      .toEqual({ branca: 'lc', persone: 17, activity: 1, vegetariani: 2 })
  })
  it('i campi vecchi prevalgono sul valore iniziale unito da useStored', () => {
    expect(normalizeGroup({ branca: 'eg', persone: 20, male: 3, female: 4, activity: 1 } as never).persone).toBe(7)
  })
  it('un gruppo nuovo resta com\'è', () => {
    const n: Group = { branca: 'rs', persone: 12, activity: 2 }
    expect(normalizeGroup(n)).toEqual(n)
  })
})

describe('formatDose', () => {
  it('arrotonda come la 3.1', () => {
    expect(formatDose(87.9, 'gr')).toBe('87 gr')
    expect(formatDose(456, 'gr')).toBe('450 gr')
    expect(formatDose(2160, 'gr')).toBe('2,1 kg')
    expect(formatDose(1500, 'ml')).toBe('1,5 l')
    expect(formatDose(0, 'qb')).toBe('q.b.')
  })
  it('ingredienti a pezzi: per eccesso e al plurale', () => {
    expect(formatDose(0.5, 'bustina')).toBe('1 bustina')
    expect(formatDose(7.5, 'bustina')).toBe('8 bustine')
    expect(formatDose(3, 'spicchio')).toBe('3 spicchi')
    expect(formatDose(12, 'unità')).toBe('12 unità')
  })
})
