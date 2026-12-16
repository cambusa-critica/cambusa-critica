import { Link, useParams } from 'react-router'
import EditableMenu from '../components/EditableMenu'
import GroupForm from '../components/GroupForm'
import MenuTabs from '../components/MenuTabs'
import Valutazione from '../components/Valutazione'
import { dayDate, eligible, generateDay, generateMenu, rng } from '../lib/genera'
import { repeatDish } from '../lib/menu'
import { shareOrDownload, type SavedMenu } from '../lib/mioMenu'
import { useMenus } from '../lib/useMenus'
import { daysWithoutWholegrain, outOfSeason } from '../lib/valuta'

const fmtDay = (d: Date) => d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })

export default function MioMenu() {
  const { id } = useParams()
  const [list, setList] = useMenus()
  const m = list.find((x) => x.id === id)

  if (!m) {
    return (
      <section className="panel">
        <h1>Menù non trovato</h1>
        <p>Forse è stato eliminato. <Link to="/menu">Torna ai tuoi menù</Link>.</p>
      </section>
    )
  }

  const update = (patch: Partial<SavedMenu>) =>
    setList(list.map((x) => (x.id === m.id ? { ...m, ...patch, updated: new Date().toISOString() } : x)))
  const dayLabel = (i: number) => `Giorno ${i + 1} · ${fmtDay(dayDate(m.opts.start, i))}`
  const monthOf = (i: number) => dayDate(m.opts.start, i).getMonth() + 1
  const dayShort = (i: number) => dayDate(m.opts.start, i).toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric' })
  // se il campo è in corso, il giorno di oggi (si confrontano le date a mezzanotte)
  const todayIndex = Math.round((new Date(new Date().toDateString()).getTime() - dayDate(m.opts.start, 0).getTime()) / 86400000)
  const today = todayIndex >= 0 && todayIndex < m.days.length ? todayIndex : undefined
  const people = m.opts.group.persone
  const last = dayDate(m.opts.start, m.days.length - 1)
  const fuori = outOfSeason(m.days, monthOf)
  const senzaIntegrale = daysWithoutWholegrain(m.days)
  const elenco = (xs: string[]) => (xs.length > 4 ? `${xs.slice(0, 4).join(', ')} e altri ${xs.length - 4}` : xs.join(', '))

  return (
    <article>
      <div className="title-row">
        <input className="title-input" value={m.name} aria-label="Nome del menù" maxLength={60}
          onChange={(e) => update({ name: e.target.value })} />
        <div className="actions no-print">
          <button className="mini" onClick={() => {
            if (confirm('Rigenerare tutto il menù? Le modifiche fatte a mano andranno perse.'))
              update({ days: generateMenu(m.opts) })
          }}>Rigenera tutto</button>
          <button className="mini" onClick={() => shareOrDownload(m)}>Esporta</button>
          <Link className="mini" to="/menu">I miei menù</Link>
        </div>
      </div>
      <p className="meta">
        <label className="inline no-print">Primo giorno{' '}
          <input type="date" value={m.opts.start}
            onChange={(e) => e.target.value && update({ opts: { ...m.opts, start: e.target.value } })} />
        </label>{' '}
        {m.days.length} giorni, da {fmtDay(dayDate(m.opts.start, 0))} a {fmtDay(last)} · {people} persone
        {!m.opts.ele && ' · senza forno/elettricità'}
      </p>

      <div className="grid2">
        <section className="panel no-print">
          <h2>Il tuo gruppo</h2>
          <GroupForm value={m.opts.group} onChange={(group) => update({ opts: { ...m.opts, group } })} />
        </section>
        <Valutazione days={m.days} monthOf={monthOf} notes={[
          fuori.length === 0
            ? { ok: true, text: 'Frutta e verdura sono tutte di stagione.' }
            : { ok: false, text: `Fuori stagione: ${elenco([...new Set(fuori.map((x) => `${x.name} (g. ${x.day + 1})`))])}.` },
          senzaIntegrale.length === 0
            ? { ok: true, text: 'Pane integrale almeno una volta al giorno.' }
            : { ok: false, text: `Niente pane integrale nei giorni ${senzaIntegrale.map((i) => i + 1).join(', ')}.` },
        ]} />
      </div>

      <MenuTabs title={m.name} printTo={`/menu/${m.id}/stampa`} days={m.days} group={m.opts.group} storageKey={`menu-${m.id}`} dayLabel={dayLabel}
        vegOk={(r, d) => eligible(r, m.opts, monthOf(d))}>
        <EditableMenu
          name={m.name}
          days={m.days}
          opts={m.opts}
          dayLabel={dayLabel}
          dayShort={dayShort}
          today={today}
          monthOf={monthOf}
          onChange={(i, slot, id) => update({ days: m.days.map((d, j) => (j === i ? { ...d, [slot]: id } : d)) })}
          onRepeat={(i, slot, mode) => update({ days: repeatDish(m.days, i, slot, mode) })}
          onRegenerateDay={(i) => update({
            days: m.days.map((d, j) => (j === i ? generateDay(m.opts, i, m.days.slice(0, i), rng(Date.now())) : d)),
          })}
        />
      </MenuTabs>
    </article>
  )
}
