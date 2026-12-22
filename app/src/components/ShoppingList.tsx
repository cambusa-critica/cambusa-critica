import { euro, formatShopping, itemCost, itemKg, priceOf, SECTIONS, type ShoppingItem } from '../lib/spesa'
import type { ItemStatus } from '../lib/spunte'

/** Per le voci prese solo in parte: quanto è già stato preso. */
function partText(x: ShoppingItem, s: ItemStatus | undefined): string | undefined {
  if (!s || s.done) return undefined
  if (x.dose === 0) return s.daysDone > 0 ? `già preso per ${s.daysDone} ${s.daysDone === 1 ? 'giorno' : 'giorni'} su ${s.days}` : undefined
  return s.taken > 0 ? `già presi ${formatShopping({ ...x, dose: s.taken })} su ${formatShopping(x)}` : undefined
}

/** Lista della spesa divisa per reparto, con le spunte e il costo stimato di ogni voce. */
export default function ShoppingList({ items, status, onToggle, prices, onPrice, editPrices }: {
  items: ShoppingItem[]
  /** cosa è già stato preso, per voce */
  status: Record<string, ItemStatus>
  onToggle: (key: string) => void
  /** prezzi al kg/l modificati dall'utente, per nome in minuscolo */
  prices: Record<string, number>
  onPrice: (name: string, price: number | undefined) => void
  editPrices: boolean
}) {
  if (items.length === 0) return <p className="muted">Nessun ingrediente.</p>
  return (
    <div className="spesa">
      {SECTIONS.map((sec) => {
        const list = items.filter((x) => x.section === sec)
        if (list.length === 0) return null
        return (
          <section key={sec} className="reparto">
            <h3>{sec}</h3>
            <ul>
              {list.map((x) => {
                const cost = itemCost(x, prices)
                const s = status[x.key]
                const part = partText(x, s)
                const unit = x.unit === 'ml' ? 'l' : 'kg'
                return (
                  <li key={x.key} className={s?.done ? 'done' : ''}>
                    <label>
                      <input type="checkbox" checked={!!s?.done} ref={(el) => { if (el) el.indeterminate = !!part }}
                        onChange={() => onToggle(x.key)} />
                      <span className="name">{x.name}{part && <small className="part">{part}</small>}</span>
                      <span className="qty">{formatShopping(part ? { ...x, dose: s.left } : x)}</span>
                    </label>
                    {editPrices && itemKg(x) !== undefined ? (
                      <span className="price-edit no-print">
                        <input type="number" inputMode="decimal" min={0} step="0.1" aria-label={`Prezzo di ${x.name} in euro al ${unit}`}
                          value={priceOf(x.name, prices) ?? ''}
                          onChange={(e) => onPrice(x.name, e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)))} />
                        €/{unit}
                      </span>
                    ) : (
                      cost !== undefined && cost >= 0.005 && <span className="cost">{euro(cost)}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
