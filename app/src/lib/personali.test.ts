import { beforeEach, describe, expect, it } from 'vitest'
import { INGREDIENTS, ingredientOf, RECIPES, recipeKcal } from './data'
import { noKnownGluten, isVegetarian, labelIngredients, recipeAllergens, vegAlternative } from './dieta'
import { formatDose, totalDose } from './dosi'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from './genera'
import { groupsOf } from './gruppi'
import { dishAt } from './integrale'
import { recipeById, SLOTS, type MenuDay } from './menu'
import { addMenu, exportMenu, importMenu, loadMenus, updateMenus } from './mioMenu'
import { addPersonals, cleanPersonal, draftErrors, emptyDraft, emptyRow, KCAL_LIMITS, listed, loadPersonals, MY_CATEGORIES, personalRecipes, removePersonal,
  restorePersonal, savePersonal, similar, toDraft, toRecipe, type Draft, type Personal } from './personali'
import { fromPersonal, toRecipeJson, validate } from './proposta'
import { shoppingList } from './spesa'
import { evaluate } from './valuta'
import type { Branca } from './types'

const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  globalThis.localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    clear: () => store.clear(), key: (i: number) => [...store.keys()][i] ?? null, get length() { return store.size },
  } as Storage
})

const row = (name: string, dose: string, unit = 'gr', extra?: { reparto: string; carnePesce: boolean | null }) =>
  ({ ...emptyRow(), name, dose, unit, extra: !!extra, ...extra })
const draft = (patch: Partial<Draft> = {}): Draft => ({
  ...emptyDraft(), name: 'Pasta della nonna', time_min: '30', servings: '20',
  ingredients: [row('Pasta', '2000'), row('zucchine', '1800'), row('olio evo', '100', 'ml'), row('Aglio', '2', 'spicchio'), row('pepe', '', 'qb')],
  recipe: 'Cuocere.', ...patch,
})
const mia = (d: Draft = draft()): Personal => {
  const id = savePersonal(d)
  return loadPersonals().find((p) => p.id === id)!
}
const opts: MenuOptions = {
  group: { branca: 'eg', persone: 20, activity: 1 }, start: '2027-07-01', days: 4,
  ele: true, frigo: true, fresco: true, integrale: true, trapper: false, slots: DEFAULT_SLOTS,
}
const menuWith = (id: string, slot = 'pr1') => {
  const days: MenuDay[] = generateMenu(opts, 5, 2)
  return addMenu({ name: 'Campo', opts, days: days.map((d, i) => (i === 1 ? { ...d, [slot]: id } : d)) })
}

describe('ingredienti', () => {
  it('si riconoscono senza badare a maiuscole, accenti e spazi', () => {
    expect(listed('  ZUCCHINE ')?.name).toBe('Zucchine')
    expect(listed('fiocchi d’avena')?.name).toBe("Fiocchi d'avena")
    expect(similar('zucchina')[0]).toBe('Zucchine')
    expect(similar('cavolo capuccio')[0]).toBe('Cavolo cappuccio')
    expect(similar('unobtanium')).toEqual([])
  })
  it('quelli incompleti della 3.1 non si possono scegliere né riconoscere', () => {
    const incomplete = INGREDIENTS.filter((i) => i.prezzo === undefined && !i.tipo)
    expect(incomplete.length).toBeGreaterThan(50)
    for (const i of incomplete) {
      expect(listed(i.name), i.name).toBeUndefined()
      expect(ingredientOf(i.name), i.name).toBeUndefined()
    }
  })
  it('le ricette ufficiali usano solo ingredienti completi', () => {
    expect(RECIPES.flatMap((r) => r.ingredients.filter((i) => !ingredientOf(i.name)).map((i) => `${r.name}: ${i.name}`))).toEqual([])
  })
})

describe('gruppi alimentari', () => {
  // Le etichette delle ricette ufficiali fanno fede: qui sono elencate le poche che il calcolo non ritrova.
  // Se una ricetta nuova finisce qui, si guarda se è la soglia o l'etichetta a non andare; le etichette pubblicate non si cambiano.
  const NONE = { mancano: [], inPiu: [] }
  const EXPECTED: Record<string, { mancano: string[]; inPiu: string[] }> = {
    VERDURA: { mancano: ['Fresella condita'],
      inPiu: ['Pranzo al sacco', 'Crema di zucca', "Minestra d'orzo", 'Pasta in crema', 'Polpettine di fave', 'Cous cous con verdure',
        'Pasta con cime di rapa e acciughe', 'Pizzoccheri classici', 'Polenta e brasato'] },
    LEGUMI: NONE, CARNEROSSA: NONE, UOVA: NONE, CEREALI: NONE,
    PESCE: { mancano: ['Pasta con cime di rapa e acciughe'], inPiu: ['Pranzo Trapper', 'Pasta al tonno e pomodoro'] },
    CARNEBIANCA: { mancano: [], inPiu: ['Pranzo Trapper'] },
    FORMAGGIO: { mancano: ['Pasta ricotta e zucchine'], inPiu: ['Riso gratinato'] },
    AFFETTATO: { mancano: ['Pranzo al sacco da casa', 'Pranzo Trapper'], inPiu: [] },
    PATATE: { mancano: ['Peperonata con patate'], inPiu: ["Minestra d'orzo", 'Minestrone invernale', 'Passato di verdure', 'Pasta al pesto, fagiolini e patate'] },
    // succhi e spremute contano come frutta solo in alcune ricette ufficiali: qui non contano
    FRUTTA: { mancano: ['Spremuta e tarallini', 'Succo e pop-corn', 'Yogurt e frutti di bosco'],
      inPiu: ['Filetti di pesce impanato', 'Cavoletti di Bruxelles e mele', "Finocchi all'arancia"] },
    DESSERT: { mancano: ['Castagnaccio'], inPiu: ['Tè con pane e marmellata'] },
  }
  it.each(Object.keys(EXPECTED))('%s: il calcolo ritrova le etichette delle ricette ufficiali', (flag) => {
    const got = RECIPES.map((r) => ({ name: r.name, yes: r.flags.includes(flag), calc: groupsOf(r.ingredients, r.category).includes(flag) }))
    expect({ mancano: got.filter((x) => x.yes && !x.calc).map((x) => x.name), inPiu: got.filter((x) => !x.yes && x.calc).map((x) => x.name) }).toEqual(EXPECTED[flag])
  })
})

describe('dalla ricetta scritta alle dosi', () => {
  it.each(['lc', 'eg', 'rs', 'coca'] as Branca[])('per lo stesso gruppo si ritrovano le quantità scritte (%s)', (branca) => {
    const p = mia(draft({ branca }))
    const r = toRecipe(p)
    const shown = r.ingredients.map((i) => formatDose(totalDose(i.dose, i.unit, i.name, { branca, persone: 20, activity: 1 }), i.unit))
    expect(shown).toEqual(['2 kg', '1,8 kg', '100 ml', '2 spicchi', 'q.b.'])
  })
  it('una quantità tonda non perde 10 grammi negli arrotondamenti', () => {
    for (let g = 100; g < 1000; g += 10) for (const n of [3, 7, 12, 23]) {
      const r = toRecipe({ ...mia(), ingredients: [{ name: 'Pasta', dose: g, unit: 'gr' }], servings: n })
      expect(formatDose(totalDose(r.ingredients[0].dose, 'gr', 'Pasta', { branca: 'eg', persone: n, activity: 1 }), 'gr')).toBe(`${g} gr`)
    }
  })
  it('i pezzi restano quelli scritti', () => {
    for (let pezzi = 1; pezzi < 60; pezzi++) for (const n of [3, 7, 20, 23]) {
      const r = toRecipe({ ...mia(), ingredients: [{ name: 'Uova', dose: pezzi, unit: 'unità' }], servings: n })
      expect(formatDose(totalDose(r.ingredients[0].dose, 'unità', 'Uova', { branca: 'eg', persone: n, activity: 1 }), 'unità')).toBe(`${pezzi} unità`)
    }
  })
  it('ricava gruppi, stagione, allergeni e kcal', () => {
    const r = toRecipe(mia())
    expect(r.flags).toEqual(['VERDURA'])
    expect(r.months_fresh.length).toBeLessThan(12)
    expect(recipeAllergens(r)).toEqual(['glutine'])
    expect(recipeKcal(r)).toBeGreaterThan(200)
    expect(toRecipe({ ...mia(), allYear: true }).months_fresh).toHaveLength(12)
  })
  it('la soglia delle kcal lascia passare quasi tutte le ricette ufficiali', () => {
    for (const c of MY_CATEGORIES) {
      const list = RECIPES.filter((r) => r.category === c.id && r.ingredients.length > 0)
      expect(list.filter((r) => recipeKcal(r) > KCAL_LIMITS[c.id]!).length / list.length, c.id).toBeLessThan(0.1)
    }
  })
  it('modifica: dal modulo alla ricetta e ritorno senza perdite', () => {
    const d = draft({ ingredients: [row('Pasta', '1500,5'), row('budino in polvere', '2', 'bustina', { reparto: 'Secco', carnePesce: false })] })
    const p = mia(d)
    savePersonal(toDraft(p), p.id)
    expect(loadPersonals().find((x) => x.id === p.id)).toEqual(p)
  })
})

describe('errori del modulo', () => {
  it('una ricetta completa si può salvare', () => expect(draftErrors(draft())).toEqual([]))
  it('segnala cosa manca', () => {
    expect(draftErrors(emptyDraft()).length).toBeGreaterThan(1)
    expect(draftErrors(draft({ ingredients: [row('Pasta', '')] })).join()).toMatch(/quantità di «Pasta»/)
    expect(draftErrors(draft({ ingredients: [row('Pasta', '100'), row('Unobtanium', '5')] })).join()).toMatch(/non è nell'elenco/)
    expect(draftErrors(draft({ ingredients: [row('Pasta', '100'), row('pasta', '5')] })).join()).toMatch(/due volte/)
    expect(draftErrors(draft({ ingredients: [row('Zucchine', '3', 'unità')] })).join()).toMatch(/indica i grammi/)
    expect(draftErrors(draft({ ingredients: [row('budino', '3', 'bustina', { reparto: 'Secco', carnePesce: null })] })).join()).toMatch(/almeno un ingrediente/)
  })
})

describe('aggiunte alla spesa', () => {
  const con = (carnePesce: boolean | null) => toRecipe(mia(draft({ ingredients: [row('Riso', '1000'), row('Salsa segreta', '300', 'gr', { reparto: 'Conserve', carnePesce })] })))
  it('vanno nella spesa, nel reparto scelto', () => {
    const r = con(false)
    const item = shoppingList([{ pr1: r.id }], { branca: 'eg', persone: 20, activity: 1 }).find((x) => x.name === 'Salsa segreta')
    expect(item).toMatchObject({ dose: 300, unit: 'gr', section: 'Conserve' })
  })
  it('mai senza glutine; vegetariana solo se lo si è dichiarato; sempre da controllare in etichetta', () => {
    expect(noKnownGluten(con(false))).toBe(false)
    expect(isVegetarian(con(false))).toBe(true)
    expect(isVegetarian(con(true))).toBe(false)
    expect(isVegetarian(con(null))).toBe(false)
    expect(labelIngredients(con(false))).toEqual(['salsa segreta'])
  })
  it('un nome uguale a un ingrediente incompleto resta un\'aggiunta', () => {
    const r = toRecipe(mia(draft({ ingredients: [row('Riso', '1000'), row('Mozzarella di bufala', '300', 'gr', { reparto: 'Frigo', carnePesce: false })] })))
    expect(r.ingredients[1].fuoriLista).toBeDefined()
    expect(noKnownGluten(r)).toBe(false)
  })
})

describe('mai proposte dal generatore', () => {
  it('né nei menù generati, né come alternativa vegetariana automatica', () => {
    for (const c of MY_CATEGORIES) for (let k = 0; k < 5; k++) savePersonal(draft({ name: `Mia ${c.id} ${k}`, category: c.id }))
    expect(personalRecipes()).toHaveLength(MY_CATEGORIES.length * 5)
    expect(RECIPES.some((r) => r.mia)).toBe(false)
    for (let seed = 0; seed < 20; seed++) {
      for (const activity of [1, 2] as const) {
        const days = generateMenu({ ...opts, days: 14, group: { ...opts.group, activity }, fresco: seed % 2 === 0 }, seed, 2)
        expect(JSON.stringify(days)).not.toContain('mia-')
        days.forEach((_, i) => SLOTS.forEach((s) => expect(vegAlternative(days, i, s.key)?.mia).toBeUndefined()))
      }
    }
  })
})

describe('nei menù', () => {
  it('si vedono, contano nel voto e nella spesa', () => {
    const p = mia()
    menuWith(p.id)
    const [m] = loadMenus()
    expect(recipeById(m.days[1].pr1)?.name).toBe('Pasta della nonna')
    expect(evaluate(m.days)!.criteria.find((c) => c.flag === 'VERDURA')!.dishes.map((d) => d.name)).toContain('Pasta della nonna')
  })
  it('una ricetta con carne riceve l\'alternativa vegetariana, fissata nel menù e poi stabile', () => {
    const p = mia(draft({ name: 'Ragù', ingredients: [row('Pasta', '1500'), row('Carne trita di manzo', '1000')] }))
    menuWith(p.id)
    const frozen = loadMenus()[0].days[1]['pr1~vegauto']
    expect(frozen?.startsWith(`${p.id}>primo--`)).toBe(true)
    expect(loadMenus()[0].days[1]['pr1~vegauto']).toBe(frozen)
  })
  it('se si modifica cambia nei menù, anche con la pasta integrale', () => {
    const p = mia()
    const day = { pr1: p.id, 'pr1~int': 'si' }
    expect(dishAt(day, 'pr1')!.ingredients.some((i) => i.name === 'Pasta integrale')).toBe(true)
    savePersonal({ ...toDraft(p), name: 'Pasta nuova' }, p.id)
    expect(dishAt(day, 'pr1')!.name).toBe('Pasta nuova')
  })
  it('se si elimina, il menù che la usa continua a mostrarla; se non la usa nessuno sparisce', () => {
    const used = mia(), unused = mia(draft({ name: 'Altra' }))
    menuWith(used.id)
    removePersonal(used.id)
    removePersonal(unused.id)
    expect(personalRecipes()).toEqual([])
    expect(loadPersonals().map((p) => p.id)).toEqual([used.id])
    expect(recipeById(loadMenus()[0].days[1].pr1)?.name).toBe('Pasta della nonna')
    restorePersonal(used.id)
    expect(personalRecipes().map((r) => r.id)).toEqual([used.id])
    removePersonal(used.id)
    updateMenus(() => [])
    removePersonal(used.id)
    expect(loadPersonals()).toEqual([])
  })
})

describe('esporta e importa un menù con ricette personali', () => {
  it('su un altro dispositivo arrivano anche le ricette', () => {
    const p = mia()
    menuWith(p.id)
    const file = exportMenu(loadMenus()[0])
    store.clear()
    const r = importMenu(file)
    expect(r.missing).toEqual([])
    expect(r.ricette).toEqual([p])
    addPersonals(r.ricette)
    expect(recipeById(r.menu.days[1].pr1)?.name).toBe('Pasta della nonna')
    // una seconda volta non si duplica
    expect(importMenu(file).ricette).toEqual([])
  })
  it('se la ricetta qui è stata modificata, quella di chi importa non si tocca', () => {
    const p = mia()
    menuWith(p.id)
    const file = exportMenu(loadMenus()[0])
    savePersonal({ ...toDraft(p), recipe: 'Un altro modo.' }, p.id)
    const r = importMenu(file)
    expect(r.ricette).toHaveLength(1)
    expect(r.ricette[0].id).not.toBe(p.id)
    addPersonals(r.ricette)
    expect(recipeById(r.menu.days[1].pr1)?.recipe).toBe('Cuocere.')
    expect(recipeById(p.id)?.recipe).toBe('Un altro modo.')
  })
  it('una ricetta con il nome di una ufficiale resta quella personale', () => {
    const p = mia(draft({ name: 'Pasta al pomodoro' }))
    menuWith(p.id)
    const file = exportMenu(loadMenus()[0])
    expect(importMenu(file).menu.days[1].pr1).toBe(p.id)
  })
  it('senza ricette personali il file è identico a quello delle versioni precedenti', () => {
    addMenu({ name: 'Campo', opts, days: generateMenu(opts, 5, 2) })
    expect(Object.keys(JSON.parse(exportMenu(loadMenus()[0])))).toEqual(['format', 'version', 'name', 'opts', 'days'])
  })
})

describe('dati rovinati', () => {
  it('quello che non si legge si mette da parte, il resto si salva', () => {
    const p = mia()
    const raw = JSON.stringify([{ boh: 1 }, p, { ...p, id: 'primo--pasta' }])
    store.set('cc:mie-ricette', raw)
    expect(loadPersonals()).toEqual([p])
    expect([...store].filter(([k]) => k.startsWith('cc:mie-ricette-danneggiate')).map(([, v]) => v)).toEqual([raw])
    store.set('cc:mie-ricette', '{{{')
    expect(loadPersonals()).toEqual([])
    expect([...store.values()]).toContain('{{{')
  })
  it('un menù con una ricetta personale perduta si apre lo stesso', () => {
    menuWith('mia-sparita')
    const [m] = loadMenus()
    expect(m.days[1].pr1).toBe('mia-sparita')
    expect(recipeById(m.days[1].pr1)).toBeUndefined()
    expect(m.days).toHaveLength(4)
  })
  it('ogni campo sbagliato prende un valore leggibile', () => {
    const p = cleanPersonal({ id: 'mia-a1', name: 'X', category: 'primo', ingredients: [{ name: 'Cosa nuova', dose: 3, unit: 'gr' }, 7, { name: 'riso', dose: -1, unit: 'gr' }], servings: 'tanti', branca: '?' })!
    expect(p.ingredients).toEqual([{ name: 'Cosa nuova', dose: 3, unit: 'gr', fuoriLista: { reparto: 'Altro', carnePesce: null } }])
    expect(p.servings).toBe(1)
    expect(() => toRecipe(p)).not.toThrow()
    expect(cleanPersonal({ id: 'mia-a>b', name: 'X', category: 'primo', ingredients: [] })).toBeNull()
  })
  it("un'aggiunta entrata poi nell'elenco diventa un ingrediente normale", () => {
    const p = cleanPersonal({ id: 'mia-a1', name: 'X', category: 'primo', servings: 4, ingredients: [{ name: 'speck', dose: 80, unit: 'gr', fuoriLista: { reparto: 'Frigo', carnePesce: null } }] })!
    expect(p.ingredients).toEqual([{ name: 'Speck', dose: 80, unit: 'gr' }])
  })
})

describe('proporla a Cambusa Critica', () => {
  it('riempie il modulo', () => {
    const f = fromPersonal(mia(), 'E/G')
    expect(validate(f)).toEqual([])
    expect(toRecipeJson(f)).toMatchObject({ name: 'Pasta della nonna', flags: ['VERDURA'] })
    expect(f.notes).toMatch(/20 E\/G/)
  })
})
