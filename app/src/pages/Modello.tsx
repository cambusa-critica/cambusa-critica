import { useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import GroupForm from '../components/GroupForm'
import MenuTable from '../components/MenuTable'
import ShoppingList from '../components/ShoppingList'
import { BRANCA_LABEL, TEMPLATES } from '../lib/menu'
import { shoppingList } from '../lib/spesa'
import type { Group } from '../lib/types'
import { useStored } from '../lib/useStored'

type Tab = 'menu' | 'spesa' | 'giorno'

export default function Modello() {
  const { id } = useParams()
  const t = TEMPLATES.find((x) => x.id === id)
  const [g, setG] = useStored<Group>(`gruppo-modello-${id}`, {
    branca: t?.branca ?? 'eg', activity: t?.activity ?? 1, male: 10, female: 10,
  })
  const [params, setParams] = useSearchParams()
  const tab: Tab = (['menu', 'spesa', 'giorno'] as const).find((x) => x === params.get('vista')) ?? 'menu'
  const maxDay = (t?.durata ?? 1) - 1
  const view = { tab, day: Math.min(maxDay, Math.max(0, (Number(params.get('giorno')) || 1) - 1)) }
  const setView = (v: { tab: Tab; day: number }) =>
    setParams(v.tab === 'menu' ? {} : v.tab === 'spesa' ? { vista: 'spesa' } : { vista: 'giorno', giorno: String(v.day + 1) }, { replace: v.tab === view.tab })
  const [checked, setChecked] = useStored<Record<string, boolean>>(`spunte-modello-${id}-${view.tab === 'giorno' ? view.day : 'tot'}`, {})

  const items = useMemo(
    () => (t ? shoppingList(t.days, g, view.tab === 'giorno' ? view.day : undefined) : []),
    [t, g, view],
  )

  if (!t) {
    return (
      <section className="panel">
        <h1>Menù non trovato</h1>
        <Link to="/modelli">← Torna ai menù modello</Link>
      </section>
    )
  }
  const people = g.male + g.female
  const toggle = (key: string) => setChecked({ ...checked, [key]: !checked[key] })

  return (
    <article>
      <Link to="/modelli" className="back">← Menù modello</Link>
      <h1>{t.nome} · {BRANCA_LABEL[t.branca]}</h1>
      <p className="meta">
        {t.durata} giorni{t.stagione && ` · ${t.stagione}`} · a cura di {t.autore}
        {t.ele === 1 && ' · pensato senza forno/elettricità'}
      </p>
      <p>{t.descrizione}</p>

      <section className="panel no-print">
        <h2>Il tuo gruppo</h2>
        <GroupForm value={g} onChange={setG} />
      </section>

      <div className="tabs no-print" role="tablist">
        {([['menu', 'Menù'], ['spesa', 'Spesa totale'], ['giorno', 'Spesa del giorno']] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={view.tab === k} className={view.tab === k ? 'tab on' : 'tab'}
            onClick={() => setView({ ...view, tab: k })}>
            {label}
          </button>
        ))}
        <button className="tab print" onClick={() => window.print()}>Stampa</button>
      </div>

      {view.tab === 'menu' && <MenuTable days={t.days} />}

      {view.tab !== 'menu' && (
        <section className="panel">
          <div className="spesa-head">
            <h2>
              {view.tab === 'spesa' ? `Spesa per ${t.durata} giorni` : `Spesa del giorno ${view.day + 1}`}
              {' '}· {people} {people === 1 ? 'persona' : 'persone'}
            </h2>
            {view.tab === 'giorno' && (
              <select className="no-print" value={view.day} onChange={(e) => setView({ ...view, day: Number(e.target.value) })}
                aria-label="Giorno">
                {t.days.map((_, i) => <option key={i} value={i}>Giorno {i + 1}</option>)}
              </select>
            )}
          </div>
          {people === 0 ? <p className="muted">Indica quante persone partecipano.</p> : (
            <ShoppingList items={items} checked={checked} onToggle={toggle} />
          )}
        </section>
      )}
    </article>
  )
}
