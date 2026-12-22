import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import GroupForm, { BRANCHE } from '../components/GroupForm'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from '../lib/genera'
import { MEALS, SLOTS } from '../lib/menu'
import { addMenu, todayISO } from '../lib/mioMenu'
import { useMediaQuery } from '../lib/useMediaQuery'
import { useStored } from '../lib/useStored'

const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000) + 1
const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
const ATTIVITA = ['attività sedentaria', 'campo', 'route']

/**
 * Una sezione del modulo. Sul telefono (`stepped`) si apre una sezione alla volta, con «Avanti»;
 * le altre mostrano una riga di riepilogo e si riaprono toccandole. Sul computer sono tutte aperte.
 */
function Step({ n, title, summary, open, stepped, onOpen, onNext, full, children }: {
  n: number; title: string; summary: string; open: boolean; stepped: boolean
  onOpen: () => void; onNext?: () => void; full?: boolean; children: ReactNode
}) {
  const ref = useRef<HTMLElement>(null)
  if (!stepped) {
    return (
      <section className={full ? 'panel full' : 'panel'}>
        <h2><span className="step">{n}</span> {title}</h2>
        {children}
      </section>
    )
  }
  return (
    <section ref={ref} className={`panel passo ${open ? 'aperto' : 'chiuso'}`}>
      {open ? (
        <>
          <h2><span className="step">{n}</span> {title}</h2>
          {children}
          {onNext && <p className="passo-avanti"><button className="avanti" onClick={onNext}>Avanti ›</button></p>}
        </>
      ) : (
        <button className="passo-riepilogo" onClick={onOpen} aria-expanded={false}>
          <span className="step">{n}</span>
          <span><strong>{title}</strong><small>{summary}</small></span>
          <span className="chev" aria-hidden="true">›</span>
        </button>
      )}
    </section>
  )
}

export default function CreaMenu() {
  const navigate = useNavigate()
  const [o, setO] = useStored<MenuOptions & { end: string; name: string }>('opzioni-crea', {
    name: 'Il mio campo',
    group: { branca: 'eg', persone: 20, activity: 1 },
    start: todayISO(7), end: todayISO(13), days: 7,
    ele: true, frigo: true, fresco: true, integrale: true, trapper: true,
    slots: DEFAULT_SLOTS,
  })
  const [error, setError] = useState('')
  const set = (patch: Partial<typeof o>) => setO({ ...o, ...patch })
  const n = o.start && o.end ? daysBetween(o.start, o.end) : 0
  // le scelte restano da una volta all'altra, ma non le date di un campo già passato: si ripropone la stessa durata
  useEffect(() => {
    if (o.start && o.start < todayISO()) set({ start: todayISO(7), end: todayISO(6 + (n >= 1 && n <= 30 ? n : 7)) })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // telefono: una domanda alla volta (sul computer c'è spazio per vedere tutto insieme)
  const stepped = useMediaQuery('(max-width: 760px)')
  const [step, setStep] = useState(0)
  const go = (i: number) => {
    setStep(i)
    // la sezione appena aperta in cima allo schermo, sotto l'intestazione
    requestAnimationFrame(() => {
      const el = document.querySelectorAll('.steps > .panel')[i] as HTMLElement | undefined
      const top = (el?.getBoundingClientRect().top ?? 0) + window.scrollY
      const bar = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--topbar-h')) || 0
      window.scrollTo({ top: Math.max(0, top - bar - 12), behavior: 'smooth' })
    })
  }

  const g = o.group
  const branca = BRANCHE.find((b) => b.id === g.branca)?.label.split(' (')[0] ?? ''
  const diete = [g.vegetariani ? `${g.vegetariani} vegetariani` : '', g.celiaci ? `${g.celiaci} celiaci` : ''].filter(Boolean)
  const summaries = [
    [branca, `${g.persone} persone`, ...diete, ATTIVITA[g.activity]].join(' · '),
    n >= 1 ? `${o.name} · ${fmt(o.start)}–${fmt(o.end)} · ${n} ${n === 1 ? 'giorno' : 'giorni'}` : 'Date da controllare',
    [o.ele ? 'forno' : 'senza forno', o.frigo && g.activity !== 2 ? 'frigo' : 'senza frigo', o.fresco && 'di stagione', o.integrale && 'pane integrale',
      g.branca === 'eg' && o.trapper && 'pranzo trapper'].filter(Boolean).join(' · '),
    MEALS.map((m) => {
      const k = SLOTS.filter((s) => s.meal === m.id && o.slots[s.key]).length
      return k === 0 ? '' : k === 1 ? m.label : `${m.label} (${k})`
    }).filter(Boolean).join(' · ') || 'Nessun pasto',
  ]
  const stepProps = (i: number) => ({
    n: i + 1, summary: summaries[i], open: step === i, stepped,
    onOpen: () => go(i), onNext: i < 3 ? () => go(i + 1) : undefined,
  })

  const genera = () => {
    if (!(n >= 1 && n <= 30)) return setError('Controlla le date: il campo deve durare da 1 a 30 giorni.')
    if (o.group.persone === 0) return setError('Indica quante persone partecipano.')
    const { end: _end, name, ...opts } = o
    void _end
    const menuOpts = { ...opts, days: n }
    const id = addMenu({ name, opts: menuOpts, days: generateMenu(menuOpts) }, { edit: true })
    navigate(`/menu/${id}`)
  }

  return (
    <section>
      <h1>Crea un menù</h1>
      <p className="muted">
        Quattro domande e Cambusa Critica ti propone un menù equilibrato e di stagione, da modificare piatto per
        piatto. Oppure parti da un <Link to="/modelli">menù modello</Link>.
      </p>

      <div className="steps">
        <Step {...stepProps(0)} title="Chi partecipa">
          <GroupForm value={o.group} onChange={(group) => set({ group })} />
        </Step>

        <Step {...stepProps(1)} title="Quando">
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
        </Step>

        <Step {...stepProps(2)} title="Cucina e preferenze">
          <div className="checks">
            <label><input type="checkbox" checked={o.ele} onChange={(e) => set({ ele: e.target.checked })} /> In cucina c'è il forno</label>
            {o.group.activity === 2 ? (
              <p className="muted small">In route i piatti con ingredienti da frigo sono già esclusi.</p>
            ) : (
              <>
                <label><input type="checkbox" checked={o.frigo} aria-describedby="nota-frigo"
                  onChange={(e) => set({ frigo: e.target.checked })} /> C'è il frigo</label>
                <p id="nota-frigo" className="muted small check-note">
                  Se togli la spunta, il menù non propone piatti ❄️, cioè con ingredienti da tenere in frigo: carne e pesce
                  freschi, mozzarella, ricotta, yogurt, affettati, pasta fresca. <strong>Non hai il frigo ma puoi comprare
                  questi prodotti giorno per giorno?</strong> Lascia pure la spunta.
                </p>
              </>
            )}
            <label><input type="checkbox" checked={o.fresco} onChange={(e) => set({ fresco: e.target.checked })} /> Solo frutta e verdura di stagione</label>
            <label><input type="checkbox" checked={o.integrale} onChange={(e) => set({ integrale: e.target.checked })} /> Pane integrale a cena</label>
            {o.group.branca === 'eg' && (
              <label><input type="checkbox" checked={o.trapper} onChange={(e) => set({ trapper: e.target.checked })} /> Pranzo trapper il 5° giorno</label>
            )}
          </div>
        </Step>

        <Step {...stepProps(3)} title="Quali pasti" full>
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
        </Step>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      <button className="primary" onClick={genera}>Genera il menù</button>
      {stepped && step < 3 && <p className="muted small">Puoi generare subito: per le domande che salti valgono le scelte già indicate.</p>}
    </section>
  )
}
