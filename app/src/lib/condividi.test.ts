import { describe, expect, it } from 'vitest'
import { menuText, shoppingText, telegramLink, whatsappLink } from './condividi'
import { TEMPLATES } from './menu'
import { shoppingList } from './spesa'

const t = TEMPLATES[0]
const g = { branca: t.branca, male: 10, female: 10, activity: t.activity }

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
    const rest = shoppingText('Spesa', items, { [first.key]: true })
    expect(rest).toContain('(esclusi 1 prodotti già presi)')
    expect(rest).not.toContain(`- ${first.name}:`)
  })
  it('link per WhatsApp e Telegram', () => {
    expect(whatsappLink('a b')).toBe('https://wa.me/?text=a%20b')
    expect(telegramLink('x')).toMatch(/^https:\/\/t\.me\/share\/url\?url=.+&text=x$/)
  })
})
