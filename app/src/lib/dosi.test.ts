import { describe, expect, it } from 'vitest'
import { formatDose, totalDose } from './dosi'
import type { Group } from './types'

const g = (over: Partial<Group>): Group => ({ branca: 'lc', male: 0, female: 1, activity: 0, ...over })

describe('totalDose (stessi risultati della versione 3.1)', () => {
  it('una bambina L/C sedentaria = dose di base', () => {
    expect(totalDose(80, 'gr', 'pasta', g({}))).toBe(80)
  })
  it('maschi pesano 1.1 in L/C, 1.2 nelle altre branche', () => {
    expect(totalDose(100, 'gr', 'pasta', g({ male: 10, female: 10 }))).toBeCloseTo(2100)
    expect(totalDose(100, 'gr', 'pasta', g({ branca: 'eg', male: 10, female: 10 }))).toBeCloseTo(100 * 1.19 * 22)
  })
  it('campo e route aumentano del 10%', () => {
    expect(totalDose(100, 'gr', 'pasta', g({ activity: 1 }))).toBeCloseTo(110)
    expect(totalDose(100, 'gr', 'pasta', g({ branca: 'rs', activity: 2 }))).toBeCloseTo(100 * 1.1 * 1.22)
  })
  it('ingredienti a unità: uno a testa, senza coefficienti', () => {
    expect(totalDose(1, 'unità', 'uovo', g({ branca: 'rs', male: 5, female: 5, activity: 2 }))).toBe(10)
  })
  it('olio e aglio crescono meno che linearmente', () => {
    const p = 51
    expect(totalDose(10, 'ml', 'olio EVO', g({ male: 0, female: p }))).toBeCloseTo(10 * p * Math.exp(-50 / 150))
    expect(totalDose(5, 'gr', 'aglio', g({ male: 0, female: p }))).toBeCloseTo(5 * p * Math.exp(-50 / 30))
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
