import { vegAlternative, type VegFilter } from './dieta'
import { dishName } from './integrale'
import { MEALS, recipeById, SLOTS, type MenuDay } from './menu'
import { formatShopping, SECTIONS, type ShoppingItem } from './spesa'

/** Indirizzo dell'app, da mettere in fondo ai messaggi. */
export const appUrl = () =>
  typeof location === 'undefined' ? 'https://cambusa-critica.github.io/cambusa-critica/' : location.origin + location.pathname

const footer = () => `\n— preparato con Cambusa Critica: ${appUrl()}`

/** Il menù come testo semplice, giorno per giorno (con le alternative vegetariane, se richieste). */
export function menuText(title: string, days: MenuDay[], dayLabel: (i: number) => string,
  opts: { vegetarians?: boolean; vegOk?: VegFilter } = {}): string {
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
  return lines.join('\n').trimEnd() + '\n' + footer()
}

/** La lista della spesa come testo, per reparto; se alcune voci sono già spuntate, solo quelle che mancano. */
export function shoppingText(title: string, items: ShoppingItem[], checked: Record<string, boolean> = {}): string {
  const todo = items.filter((x) => !checked[x.key])
  const lines = [title]
  if (todo.length < items.length) lines.push(`(esclusi ${items.length - todo.length} prodotti già presi)`)
  for (const sec of SECTIONS) {
    const list = todo.filter((x) => x.section === sec)
    if (list.length === 0) continue
    lines.push('', sec.toUpperCase(), ...list.map((x) => `- ${x.name}: ${formatShopping(x)}`))
  }
  return lines.join('\n') + '\n' + footer()
}

export const whatsappLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`
export const telegramLink = (text: string) =>
  `https://t.me/share/url?url=${encodeURIComponent(appUrl())}&text=${encodeURIComponent(text)}`
