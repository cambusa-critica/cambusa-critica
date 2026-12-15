import { describe, expect, it } from 'vitest'
import { emptyProposal, mailtoLink, proposalText, toRecipeJson, validate } from './proposta'

const p = {
  ...emptyProposal(), name: 'Minestra con broccoli', category: 'primo' as const, servings: 4,
  ingredients: [
    { name: 'Broccoli', dose: '300', unit: 'gr' }, { name: 'Pasta', dose: '120', unit: 'gr' },
    { name: 'Sale marino', dose: '', unit: 'qb' }, { name: '', dose: '', unit: 'gr' },
  ],
  recipe: 'Cuocere i broccoli, poi la pasta.',
}

describe('proposta di ricetta', () => {
  it('segnala i campi mancanti', () => {
    expect(validate(emptyProposal()).length).toBeGreaterThan(0)
    expect(validate(p)).toEqual([])
    expect(validate({ ...p, ingredients: [{ name: 'Pasta', dose: '', unit: 'gr' }] })[0]).toMatch(/quantità/)
  })
  it('riporta le dosi a una persona', () => {
    const r = toRecipeJson(p)
    expect(r.ingredients).toEqual([
      { name: 'Broccoli', dose: 75, unit: 'gr' }, { name: 'Pasta', dose: 30, unit: 'gr' }, { name: 'Sale marino', dose: 0, unit: 'qb' },
    ])
  })
  it('riporta i gruppi alimentari indicati', () => {
    const q = { ...p, flags: ['VERDURA', 'CEREALI'] }
    expect(toRecipeJson(q).flags).toEqual(['VERDURA', 'CEREALI'])
    expect(proposalText(q)).toContain('Contiene: Verdura, Cereali integrali')
    expect(proposalText(p)).toContain('Contiene: non indicato')
  })
  it('prepara il testo e il link per la mail', () => {
    expect(proposalText(p)).toContain('- Broccoli: 300 gr')
    expect(mailtoLink(p)).toMatch(/^mailto:cambusecritiche\.ricette@gmail\.com\?subject=/)
  })
})
