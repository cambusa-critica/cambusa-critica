import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import EditableMenu from '../components/EditableMenu'
import GroupForm from '../components/GroupForm'
import MenuTable from '../components/MenuTable'
import Icon from '../components/Icon'
import MenuTabs from '../components/MenuTabs'
import Valutazione from '../components/Valutazione'
import Evidenzia from '../components/Evidenzia'
import { useEvidenzia } from '../lib/useEvidenzia'
import { dayDate, eligible, generateDay, generateMenu, rng } from '../lib/genera'
import { BRANCA_LABEL, repeatDish } from '../lib/menu'
import { unfreezeVeg } from '../lib/dieta'
import { normalizeGroup } from '../lib/dosi'
import { editKey, shareOrDownload, type SavedMenu } from '../lib/mioMenu'
import { useMenus } from '../lib/useMenus'
import { useStored } from '../lib/useStored'
import { daysWithoutWholegrain, evaluate, outOfSeason } from '../lib/valuta'

const fmtDay = (d: Date) => d.toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' })

export default function MioMenu() {
  const { id } = useParams()
  const [list, setList] = useMenus()
  const m = list.find((x) => x.id === id)
  // in modifica si ricorda com'era il menù all'inizio, per "Annulla modifiche"; null = consultazione
  const [snapshot, setSnapshot] = useStored<SavedMenu | null>(editKey(id ?? ''), null)
  // conferma per qualche secondo dopo «Salva»
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    if (!saved) return
    const t = setTimeout(() => setSaved(false), 3000)
    return () => clearTimeout(t)
  }, [saved])
  const ev = useEvidenzia(`menu-${id}`, m?.days ?? [])

  if (!m) {
    return (
      <section className="panel">
        <h1>Menù non trovato</h1>
        <p>Forse è stato eliminato. <Link to="/menu">Torna ai tuoi menù</Link>.</p>
      </section>
    )
  }

  // se cambiano date o opzioni, le alternative vegetariane fissate si ricalcolano (stagione, forno…)
  const update = (patch: Partial<SavedMenu>) =>
    setList((all) => all.map((x) => (x.id === m.id
      ? { ...x, ...patch, ...(patch.opts ? { days: unfreezeVeg(patch.days ?? x.days) } : {}), updated: new Date().toISOString() }
      : x)))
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

  const notes = [
    fuori.length === 0
      ? { ok: true, text: 'Frutta e verdura sono tutte di stagione.' }
      : { ok: false, text: `Fuori stagione: ${elenco([...new Set(fuori.map((x) => `${x.name} (g. ${x.day + 1})`))])}.` },
    senzaIntegrale.length === 0
      ? { ok: true, text: 'Qualcosa di integrale ogni giorno.' }
      : { ok: false, text: `Niente di integrale nei giorni ${senzaIntegrale.map((i) => i + 1).join(', ')}.` },
  ]
  const editing = snapshot !== null
  // confronto senza la data di modifica, con il gruppo nella forma attuale e senza le alternative vegetariane
  // fissate dal salvataggio (non sono modifiche di chi usa l'app)
  const plain = ({ updated: _, ...x }: SavedMenu) => JSON.stringify({ ...x, days: unfreezeVeg(x.days), opts: { ...x.opts, group: normalizeGroup(x.opts.group) } })
  const same = (a: SavedMenu, b: SavedMenu) => plain(a) === plain(b)
  const changed = editing && !same(snapshot, m)
  const annulla = () => {
    if (changed && !confirm('Annullare tutte le modifiche fatte da quando hai premuto "Modifica"?')) return
    if (changed) setList((all) => all.map((x) => (x.id === m.id ? snapshot : x)))
    setSnapshot(null)
  }
  // le modifiche sono già sul dispositivo (si salvano mentre si fanno): «Salva» conferma e torna alla consultazione
  const salva = () => { setSnapshot(null); setSaved(true) }
  const voto = evaluate(m.days, monthOf)
  const g = m.opts.group
  const vegOk = (r: Parameters<typeof eligible>[0], d: number) => eligible(r, m.opts, monthOf(d))

  if (!editing) {
    return (
      <article>
        <div className="title-row">
          <h1>{m.name}</h1>
          <button className="mini edit-btn no-print" onClick={() => setSnapshot(m)}><Icon name="modifica" size={16} />Modifica</button>
        </div>
        <p className="meta">
          {BRANCA_LABEL[g.branca]} · {people} persone
          {g.vegetariani ? ` (${g.vegetariani} vegetariani)` : ''}{g.celiaci ? ` · ${g.celiaci} celiaci` : ''}
          {' · '}{fmtDay(dayDate(m.opts.start, 0))} – {fmtDay(last)}
        </p>
        <details className="dettagli no-print">
          <summary>
            Valutazione del menù
            {voto && <span className={`voto-mini small ${voto.score >= 90 ? 'top' : voto.score >= 80 ? 'ok' : 'low'}`}>{voto.score}/100</span>}
          </summary>
          <Valutazione days={m.days} monthOf={monthOf} notes={notes} onShow={ev.show} />
        </details>
        <MenuTabs title={m.name} printTo={`/menu/${m.id}/stampa`} days={m.days} group={g} storageKey={`menu-${m.id}`} dayLabel={dayLabel} dayShort={dayShort} today={today}
          shareFile={() => shareOrDownload(m)} qrTo={`/menu/${m.id}/passa`} vegOk={vegOk}>
          {ev.c && <Evidenzia c={ev.c} ok={(r) => eligible(r, m.opts, monthOf(0))} onClose={ev.close} />}
          <MenuTable name={m.name} group={g} days={m.days} vegOk={vegOk} dayLabel={dayLabel} dayShort={dayShort} today={today}
            storageId={`menu-${m.id}`} highlight={ev.highlight} jump={ev.jump} />
        </MenuTabs>
        {saved && <p className="saved-toast no-print" role="status">Menù salvato ✓</p>}
      </article>
    )
  }

  return (
    <article className="editing">
      <div className="title-row">
        <input className="title-input" value={m.name} aria-label="Nome del menù" maxLength={60}
          onChange={(e) => update({ name: e.target.value })} />
        <div className="actions no-print">
          <button className="mini" onClick={() => {
            if (confirm('Rigenerare tutto il menù? Le modifiche fatte a mano andranno perse.'))
              update({ days: generateMenu(m.opts) })
          }}><Icon name="rigenera" size={16} />Rigenera tutto</button>
          <button className="mini" onClick={() => shareOrDownload(m)}><Icon name="esporta" size={16} />Esporta</button>
          <button className="mini salva" onClick={salva}>Salva</button>
        </div>
      </div>
      <p className="meta">
        <label className="inline no-print">Primo giorno{' '}
          <input type="date" value={m.opts.start}
            onChange={(e) => e.target.value && update({ opts: { ...m.opts, start: e.target.value } })} />
        </label>{' '}
        {m.days.length} giorni, da {fmtDay(dayDate(m.opts.start, 0))} a {fmtDay(last)} · {people} persone
        {!m.opts.ele && ' · senza forno'}{!m.opts.frigo && ' · senza frigo'}
      </p>

      <div className="grid2">
        <section className="panel no-print">
          <h2>Il tuo gruppo</h2>
          <GroupForm value={m.opts.group} onChange={(group) => update({ opts: { ...m.opts, group } })} />
        </section>
        <Valutazione days={m.days} monthOf={monthOf} notes={notes} onShow={ev.show} />
      </div>

      <MenuTabs title={m.name} printTo={`/menu/${m.id}/stampa`} days={m.days} group={m.opts.group} storageKey={`menu-${m.id}`} dayLabel={dayLabel} dayShort={dayShort} today={today}
        shareFile={() => shareOrDownload(m)} qrTo={`/menu/${m.id}/passa`} vegOk={(r, d) => eligible(r, m.opts, monthOf(d))}>
        {ev.c && <Evidenzia c={ev.c} editing ok={(r) => eligible(r, m.opts, monthOf(0))} onClose={ev.close} />}
        <EditableMenu
          highlight={ev.highlight}
          jump={ev.jump}
          name={m.name}
          storageId={`menu-${m.id}`}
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
      <div className="edit-bar no-print" role="status">
        <span className="with-mini-icon"><Icon name="modifica" size={16} />{changed ? 'Menù modificato' : 'Stai modificando'}</span>
        {changed && <button className="link" onClick={annulla}>Annulla modifiche</button>}
        <button className="mini salva" onClick={salva}>Salva</button>
      </div>
    </article>
  )
}
