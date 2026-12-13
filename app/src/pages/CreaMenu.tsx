import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import GroupForm from '../components/GroupForm'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from '../lib/genera'
import { MEALS, SLOTS } from '../lib/menu'
import { hasCurrent, saveCurrent, todayISO } from '../lib/mioMenu'
import { useStored } from '../lib/useStored'

const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000) + 1

export default function CreaMenu() {
  const navigate = useNavigate()
  const [o, setO] = useStored<MenuOptions & { end: string; name: string }>('opzioni-crea', {
    name: 'Il mio campo',
    group: { branca: 'eg', male: 10, female: 10, activity: 1 },
    start: todayISO(7), end: todayISO(13), days: 7,
    ele: true, fresco: true, integrale: true, trapper: true,
    slots: DEFAULT_SLOTS,
  })
  const [error, setError] = useState('')
  const set = (patch: Partial<typeof o>) => setO({ ...o, ...patch })
  const n = o.start && o.end ? daysBetween(o.start, o.end) : 0

  const genera = () => {
    if (!(n >= 1 && n <= 30)) return setError('Controlla le date: il campo deve durare da 1 a 30 giorni.')
    if (o.group.male + o.group.female === 0) return setError('Indica quante persone partecipano.')
    if (hasCurrent() && !confirm('Il nuovo menù sostituirà quello su cui stavi lavorando. Continuare?')) return
    const { end: _end, name, ...opts } = o
    void _end
    const menuOpts = { ...opts, days: n }
    saveCurrent({ name, opts: menuOpts, days: generateMenu(menuOpts), updated: new Date().toISOString() })
    navigate('/menu')
  }

  return (
    <section>
      <h1>Crea un menù</h1>
      <p className="muted">
        Rispondi a poche domande: Cambusa Critica ti propone un menù equilibrato e di stagione, che poi potrai
        modificare piatto per piatto. Preferisci partire da un menù già pronto? Guarda i{' '}
        <Link to="/modelli">menù modello</Link>.
      </p>

      <div className="steps">
        <section className="panel">
          <h2><span className="step">1</span> Chi partecipa</h2>
          <GroupForm value={o.group} onChange={(group) => set({ group })} />
        </section>

        <section className="panel">
          <h2><span className="step">2</span> Quando</h2>
          <div className="form">
            <label className="wide">Nome del menù
              <input type="text" value={o.name} onChange={(e) => set({ name: e.target.value })} maxLength={60} />
            </label>
            <label>Primo giorno
              <input type="date" value={o.start} onChange={(e) => set({ start: e.target.value })} />
            </label>
            <label>Ultimo giorno
              <input type="date" value={o.end} min={o.start} onChange={(e) => set({ end: e.target.value })} />
            </label>
          </div>
          <p className="muted">{n >= 1 ? `${n} ${n === 1 ? 'giorno' : 'giorni'}` : 'Date non valide'}.
            Il primo giorno si parte con il pranzo al sacco da casa, l'ultimo si chiude con il pranzo.</p>
        </section>

        <section className="panel">
          <h2><span className="step">3</span> Il vostro campo</h2>
          <div className="checks">
            <label><input type="checkbox" checked={o.ele} onChange={(e) => set({ ele: e.target.checked })} /> In cucina ci sono forno ed elettricità</label>
            <label><input type="checkbox" checked={o.fresco} onChange={(e) => set({ fresco: e.target.checked })} /> Solo frutta e verdura di stagione</label>
            <label><input type="checkbox" checked={o.integrale} onChange={(e) => set({ integrale: e.target.checked })} /> Pane integrale a cena</label>
            {o.group.branca === 'eg' && (
              <label><input type="checkbox" checked={o.trapper} onChange={(e) => set({ trapper: e.target.checked })} /> Pranzo trapper il 5° giorno</label>
            )}
          </div>
        </section>

        <section className="panel">
          <h2><span className="step">4</span> Quali pasti</h2>
          <div className="struttura">
            {MEALS.map((m) => (
              <fieldset key={m.id}>
                <legend>{m.label}</legend>
                {SLOTS.filter((s) => s.meal === m.id).map((s) => (
                  <label key={s.key}>
                    <input type="checkbox" checked={!!o.slots[s.key]}
                      onChange={(e) => set({ slots: { ...o.slots, [s.key]: e.target.checked } })} />
                    {' '}{s.label}
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
        </section>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" onClick={genera}>Genera il menù</button>
    </section>
  )
}
