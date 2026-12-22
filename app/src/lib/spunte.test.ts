import { describe, expect, it } from 'vitest'
import { TEMPLATES } from './menu'
import { shoppingList } from './spesa'
import { dayLists, importOldChecks, itemStatus, needsOf, toggleItem, type TakenItem } from './spunte'

const need = { 0: 1000, 2: 2000, 5: 1200 }

describe('spunte della spesa collegate', () => {
  it('quello che si prende in un giorno si toglie dalla spesa totale, non dagli altri giorni', () => {
    const it0 = toggleItem(need, undefined, 0)
    expect(itemStatus(need, it0, 0).done).toBe(true)
    expect(itemStatus(need, it0, 2)).toMatchObject({ done: false, taken: 0, left: 2000 })
    expect(itemStatus(need, it0)).toMatchObject({ done: false, taken: 1000, left: 3200 })
  })
  it('presa in tutti i giorni: presa anche nel totale; tolta in uno: torna quella quantità', () => {
    let t: TakenItem | undefined
    for (const d of [0, 2, 5]) t = toggleItem(need, t, d)
    expect(itemStatus(need, t)).toMatchObject({ done: true, left: 0 })
    t = toggleItem(need, t, 2)
    expect(itemStatus(need, t)).toMatchObject({ done: false, left: 2000 })
    expect(itemStatus(need, t, 5).done).toBe(true)
  })
  it('spuntare o togliere la spunta nel totale vale per tutti i giorni', () => {
    const all = toggleItem(need, toggleItem(need, undefined, 0))
    for (const d of [0, 2, 5]) expect(itemStatus(need, all, d).done).toBe(true)
    const none = toggleItem(need, all)
    for (const d of [0, 2, 5]) expect(itemStatus(need, none, d)).toMatchObject({ done: false, taken: 0 })
  })
  it('se poi servono più persone, manca solo la differenza', () => {
    const all = toggleItem(need)
    const more = { 0: 1100, 2: 2200, 5: 1320 }
    expect(itemStatus(more, all)).toMatchObject({ done: false, taken: 4200, left: 420 })
    expect(itemStatus(more, all, 2)).toMatchObject({ done: false, left: 200 })
  })
  it('spostando un piatto in un altro giorno la spesa fatta resta valida', () => {
    const all = toggleItem(need)
    const moved = { 0: 1000, 3: 2000, 5: 1200 }
    expect(itemStatus(moved, all).done).toBe(true)
    expect(itemStatus(moved, all, 3).done).toBe(true)
    // e togliendo la spunta non torna da sola
    expect(itemStatus(moved, toggleItem(moved, all, 3), 3)).toMatchObject({ done: false, taken: 0 })
  })
  it('q.b.: nel totale è preso quando lo è in ogni giorno', () => {
    const qb = { 0: 0, 1: 0 }
    const t = toggleItem(qb, undefined, 0)
    expect(itemStatus(qb, t, 0).done).toBe(true)
    expect(itemStatus(qb, t)).toMatchObject({ done: false, days: 2, daysDone: 1 })
    expect(itemStatus(qb, toggleItem(qb, t, 1)).done).toBe(true)
    expect(itemStatus(qb, toggleItem(qb, toggleItem(qb))).daysDone).toBe(0)
  })
  it('con tutti i menù modello, spuntando giorno per giorno si completa la spesa totale', () => {
    for (const m of TEMPLATES) {
      const g = { branca: m.branca, persone: 23, activity: m.activity, vegetariani: 3, celiaci: 1 }
      const needs = needsOf(dayLists(m.days, g))
      for (const x of shoppingList(m.days, g)) {
        let t: TakenItem | undefined
        for (const d of Object.keys(needs[x.key])) {
          expect(itemStatus(needs[x.key], t).done).toBe(false)
          t = toggleItem(needs[x.key], t, Number(d))
        }
        expect(itemStatus(needs[x.key], t)).toMatchObject({ done: true, left: 0 })
        expect(itemStatus(needs[x.key], t).taken).toBeCloseTo(x.dose, 2)
      }
    }
  })
})

describe('spunte salvate dalle versioni precedenti', () => {
  const needs = { pasta: need, sale: { 0: 0, 2: 0 } }
  const old = (lists: Record<string, Record<string, boolean | number>>) => importOldChecks((k) => lists[k], needs, 6)
  it('un giorno spuntato resta spuntato', () => {
    for (const v of [true, 1000]) {
      const t = old({ 0: { pasta: v } })
      expect(itemStatus(need, t.pasta, 0).done).toBe(true)
      expect(itemStatus(need, t.pasta)).toMatchObject({ done: false, left: 3200 })
    }
  })
  it('la spesa totale spuntata resta spuntata e vale per tutti i giorni', () => {
    for (const v of [true, 4200]) {
      const t = old({ tot: { pasta: v, sale: true }, 0: { pasta: v === true ? true : 1000 } })
      expect(itemStatus(need, t.pasta).done).toBe(true)
      expect(itemStatus(need, t.pasta, 5).done).toBe(true)
      expect(itemStatus(needs.sale, t.sale).done).toBe(true)
      // togliere la spunta a un giorno funziona anche con le spunte vecchie
      expect(itemStatus(need, toggleItem(need, t.pasta, 0))).toMatchObject({ done: false, left: 1000 })
    }
  })
  it('le spunte tolte non contano e la stessa spesa non si conta due volte', () => {
    expect(old({ tot: { pasta: false }, 0: { pasta: false } })).toEqual({})
    expect(itemStatus(need, old({ tot: { pasta: 3000 }, 0: { pasta: 1000 } }).pasta)).toMatchObject({ taken: 3000, left: 1200 })
  })
})
