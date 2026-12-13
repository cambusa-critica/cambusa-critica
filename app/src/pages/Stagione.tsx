import { Link } from 'react-router'
import stagionalita from '@data/stagionalita.json'
import { MONTHS } from '../lib/data'
import { useStored } from '../lib/useStored'

interface Item { name: string; mesi: number[] }
const GROUPS: { key: 'frutta' | 'verdura'; label: string }[] = [
  { key: 'frutta', label: 'Frutta' },
  { key: 'verdura', label: 'Verdura' },
]
const MONTH_NAMES = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre']

export default function Stagione() {
  const [month, setMonth] = useStored<number>('mese-stagione', new Date().getMonth() + 1)

  return (
    <article>
      <Link to="/strumenti" className="back">← Strumenti</Link>
      <h1>Frutta e verdura di stagione</h1>
      <p>
        Frutta e verdura di stagione costano meno, hanno più sapore e non viaggiano per migliaia di chilometri.
        Scegli il mese del campo:
      </p>
      <div className="chips month-picker" role="group" aria-label="Mese">
        {MONTHS.map((m, i) => (
          <button key={m} type="button" className={`chip${month === i + 1 ? ' on' : ''}`} onClick={() => setMonth(i + 1)}>
            {m}
          </button>
        ))}
      </div>

      <div className="season-now">
        {GROUPS.map((g) => (
          <section key={g.key} className="panel">
            <h2>{g.label} di {MONTH_NAMES[month - 1]}</h2>
            <p>
              {(stagionalita[g.key] as Item[]).filter((x) => x.mesi.includes(month)).map((x) => x.name).join(', ')}
            </p>
          </section>
        ))}
      </div>

      {GROUPS.map((g) => (
        <section key={g.key}>
          <h2>Calendario: {g.label.toLowerCase()}</h2>
          <div className="season-table-wrap">
            <table className="season-table">
              <thead>
                <tr>
                  <th />
                  {MONTHS.map((m, i) => (
                    <th key={m} className={month === i + 1 ? 'cur' : undefined}>{m}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(stagionalita[g.key] as Item[]).map((x) => (
                  <tr key={x.name}>
                    <th scope="row">{x.name}</th>
                    {MONTHS.map((m, i) => (
                      <td key={m} className={`${x.mesi.includes(i + 1) ? 'on' : ''}${month === i + 1 ? ' cur' : ''}`}>
                        <span className="sr-only">{x.mesi.includes(i + 1) ? 'di stagione' : ''}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </article>
  )
}
