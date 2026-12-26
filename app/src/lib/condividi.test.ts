import { describe, expect, it } from 'vitest'
import { menuText, shoppingText, telegramLink, whatsappLink } from './condividi'
import { TEMPLATES } from './menu'
import { shoppingList } from './spesa'

const t = TEMPLATES[0]
const g = { branca: t.branca, persone: 20, activity: t.activity }

describe('testi da condividere', () => {
  it('menù giorno per giorno', () => {
    const txt = menuText('Menù: prova', t.days, (i) => `Giorno ${i + 1}`)
    expect(txt).toMatch(/^Menù: prova\n\nGIORNO 1\n/)
    expect(txt).toContain('Cena: ')
    expect(txt).toContain('cambusa-critica')
  })
  it('con i vegetariani mostra le alternative', () => {
    const txt = menuText('M', t.days, (i) => `Giorno ${i + 1}`, { vegetarians: true })
    expect(txt).toContain('🌱')
  })
  it('spesa per reparto, senza le voci già spuntate', () => {
    const items = shoppingList(t.days, g)
    const all = shoppingText('Spesa', items)
    expect(all).toContain('FRESCO')
    const first = items[0]
    const rest = shoppingText('Spesa', items, { [first.key]: { done: true, taken: first.dose, left: 0, days: 1, daysDone: 1 } })
    expect(rest).toContain('(esclusi 1 prodotti già presi)')
    expect(rest).not.toContain(`- ${first.name}:`)
    const part = shoppingText('Spesa', [{ ...first, unit: 'gr', dose: 4200 }], { [first.key]: { done: false, taken: 1100, left: 3100, days: 3, daysDone: 1 } })
    expect(part).toContain(`- ${first.name}: 3,1 kg`)
    expect(part).toContain('solo quanto manca')
  })
  it('link per WhatsApp e Telegram', () => {
    expect(whatsappLink('a b')).toBe('https://wa.me/?text=a%20b')
    expect(telegramLink('x')).toMatch(/^https:\/\/t\.me\/share\/url\?url=.+&text=x$/)
  })

  it('con celiaci nel gruppo, menù e spesa condivisi dicono che non sono pensati per loro', () => {
    const warn = /non sono pensati per celiaci/
    expect(menuText('M', TEMPLATES[0].days, String, { celiacs: true })).toMatch(warn)
    expect(menuText('M', TEMPLATES[0].days, String)).not.toMatch(warn)
    expect(shoppingText('S', [], {}, true)).toMatch(warn)
    expect(shoppingText('S', [])).not.toMatch(warn)
  })
})
