import { formatShopping, SECTIONS, type ShoppingItem } from '../lib/spesa'

/** Lista della spesa divisa per reparto, con le spunte per ciò che è già nel carrello. */
export default function ShoppingList({ items, checked, onToggle }: {
  items: ShoppingItem[]
  checked: Record<string, boolean>
  onToggle: (key: string) => void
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
              {list.map((x) => (
                <li key={x.key} className={checked[x.key] ? 'done' : ''}>
                  <label>
                    <input type="checkbox" checked={!!checked[x.key]} onChange={() => onToggle(x.key)} />
                    <span className="name">{x.name}</span>
                    <span className="qty">{formatShopping(x)}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
