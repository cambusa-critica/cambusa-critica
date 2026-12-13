import { euro, formatShopping, itemCost, itemKg, priceOf, SECTIONS, type ShoppingItem } from '../lib/spesa'

/** Lista della spesa divisa per reparto, con le spunte e il costo stimato di ogni voce. */
export default function ShoppingList({ items, checked, onToggle, prices, onPrice, editPrices }: {
  items: ShoppingItem[]
  checked: Record<string, boolean>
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
                const unit = x.unit === 'ml' ? 'l' : 'kg'
                return (
                  <li key={x.key} className={checked[x.key] ? 'done' : ''}>
                    <label>
                      <input type="checkbox" checked={!!checked[x.key]} onChange={() => onToggle(x.key)} />
                      <span className="name">{x.name}</span>
                      <span className="qty">{formatShopping(x)}</span>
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
