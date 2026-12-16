import { describe, expect, it } from 'vitest'
import conf from './fixtures/libCambusaCritica.so.conf?raw'
import { convertLegacy, legacyRecipeId, parseQtIni, qtUnescape } from './legacy31'
import { recipeById } from './menu'
import legacyJson from '@data/legacy-3.1.json'

const name = (id: string | null | undefined) => recipeById(id)?.name

describe('menù della versione 3.1', () => {
  it('toglie gli escape di Qt', () => {
    expect(qtUnescape('[nuovo men\\xf9]')).toBe('[nuovo menù]')
    expect(qtUnescape('"Campo estivo, branco"')).toBe('Campo estivo, branco')
    expect(qtUnescape('@@prova')).toBe('@prova')
  })

  it("ogni piatto dell'elenco della 3.1 corrisponde a una ricetta attuale", () => {
    const missing = Object.entries(legacyJson as unknown as Record<string, (string | null)[]>)
      .filter(([k]) => !k.startsWith('_'))
      .flatMap(([model, voci]) => voci.map((v, i) => (v && !legacyRecipeId(model, i) ? `${model} ${i}: ${v}` : null)))
      .filter(Boolean)
    expect(missing).toEqual([])
  })

  it('converte i salvataggi con il loro nome e non duplica il menù in lavorazione', () => {
    const { menus } = convertLegacy(parseQtIni(conf), new Date(2026, 11, 16))
    expect(menus.map((m) => m.name)).toEqual(['Campo estivo, branco (versione 3.1)', 'Uscita invernale a Pian del Re (versione 3.1)'])
  })

  it('legge giorni, gruppo e opzioni', () => {
    const [campo, uscita] = convertLegacy(parseQtIni(conf), new Date(2026, 11, 16)).menus
    expect(campo.days).toHaveLength(3) // il 4° giorno è un avanzo oltre n_days
    expect(campo.opts).toMatchObject({ start: '2026-07-20', days: 3, ele: true, fresco: true })
    expect(campo.opts.group).toEqual({ branca: 'lc', persone: 17, activity: 1 })
    expect(uscita.opts).toMatchObject({ start: '2026-01-01', ele: false, fresco: false })
    expect(uscita.opts.group).toMatchObject({ persone: 10, activity: 2 })
  })

  it('colloca i piatti nei posti giusti, anche quelli cambiati di categoria', () => {
    const [campo] = convertLegacy(parseQtIni(conf), new Date(2026, 11, 16)).menus
    const [d1, d2] = campo.days
    expect(name(d1.br)).toBeTruthy()
    expect(name(d1.ce1)).toBeTruthy() // primo e secondo della cena
    expect(name(d1.ce2)).toBeTruthy()
    expect(name(d2.pr3)).toBe('Purè di patate') // era tra i secondi, ora è un contorno
    expect(d2.pr2).toBeNull()
    expect(name(d2.cec)).toBe('Minestra di pasta e legumi') // rinominata
    expect(Object.values(d1).every((id) => id === null || recipeById(id))).toBe(true)
  })

  it('un file senza menù non produce niente', () => {
    expect(convertLegacy(parseQtIni('[General]\npeso=60\n')).menus).toEqual([])
  })
})
