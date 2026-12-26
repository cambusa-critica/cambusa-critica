import { AVVISO_CELIACI, vegAlternative, type VegFilter } from './dieta'
import { dishName } from './integrale'
import { isNative } from './native'
import { MEALS, recipeById, SLOTS, type MenuDay } from './menu'
import { formatShopping, SECTIONS, type ShoppingItem } from './spesa'
import type { ItemStatus } from './spunte'

/** Indirizzo della web app, da mettere nei messaggi e nei link (dentro l'app Android `location` è https://localhost). */
export const appUrl = () =>
  typeof location === 'undefined' || isNative ? 'https://cambusa-critica.github.io/cambusa-critica/' : location.origin + location.pathname

const footer = () => `\n— preparato con Cambusa Critica: ${appUrl()}`

/** Il menù come testo semplice, giorno per giorno (con le alternative vegetariane, se richieste). */
export function menuText(title: string, days: MenuDay[], dayLabel: (i: number) => string,
  opts: { vegetarians?: boolean; vegOk?: VegFilter; celiacs?: boolean } = {}): string {
  const lines = [title, '']
  days.forEach((day, i) => {
    lines.push(dayLabel(i).toUpperCase())
    for (const m of MEALS) {
      const dishes = SLOTS.filter((s) => s.meal === m.id).flatMap((s) => {
        const r = recipeById(day[s.key])
        if (!r) return []
        const alt = opts.vegetarians ? vegAlternative(days, i, s.key, opts.vegOk) : undefined
        return [dishName(day, s.key) + (alt ? ` (🌱 ${dishName(day, s.key, alt)})` : '')]
      })
      if (dishes.length) lines.push(`${m.label}: ${dishes.join(', ')}`)
    }
    lines.push('')
  })
  if (opts.vegetarians) lines.push('🌱 = alternativa per i vegetariani')
  if (opts.celiacs) lines.push('', AVVISO_CELIACI)
  return lines.join('\n').trimEnd() + '\n' + footer()
}

/** La lista della spesa come testo, per reparto; se qualcosa è già stato preso, solo quello che manca. */
export function shoppingText(title: string, items: ShoppingItem[], status: Record<string, ItemStatus> = {}, celiacs = false): string {
  const todo = items.filter((x) => !status[x.key]?.done)
    .map((x) => (status[x.key]?.taken > 0 ? { ...x, dose: status[x.key].left } : x))
  const lines = [title]
  if (todo.length < items.length) lines.push(`(esclusi ${items.length - todo.length} prodotti già presi)`)
  if (todo.some((x) => status[x.key]?.taken > 0)) lines.push('(dei prodotti presi in parte è indicato solo quanto manca)')
  for (const sec of SECTIONS) {
    const list = todo.filter((x) => x.section === sec)
    if (list.length === 0) continue
    lines.push('', sec.toUpperCase(), ...list.map((x) => `- ${x.name}: ${formatShopping(x)}`))
  }
  if (celiacs) lines.push('', AVVISO_CELIACI)
  return lines.join('\n') + '\n' + footer()
}

export const whatsappLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`
export const telegramLink = (text: string) =>
  `https://t.me/share/url?url=${encodeURIComponent(appUrl())}&text=${encodeURIComponent(text)}`
