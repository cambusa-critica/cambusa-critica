import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import AvvisoCeliaci from '../components/AvvisoCeliaci'
import GroupForm, { BRANCHE } from '../components/GroupForm'
import Icon from '../components/Icon'
import { DEFAULT_SLOTS, generateMenu, type MenuOptions } from '../lib/genera'
import { MEALS, SLOTS } from '../lib/menu'
import { addMenu, todayISO } from '../lib/mioMenu'
import { useMediaQuery } from '../lib/useMediaQuery'
import { useStored } from '../lib/useStored'

const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000) + 1
const fmt = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' })
const ATTIVITA = ['attività sedentaria', 'campo', 'route']

/** Una spunta con il pulsante ⓘ, che spiega come la usa il generatore. */
function Check({ icon, label, checked, onChange, extra, children }: {
  icon: string; label: string; checked: boolean; onChange: (v: boolean) => void; children: ReactNode
  /** una scelta in più, sotto la spunta */
  extra?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <div className="check">
      <div className="check-row">
        <label><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
          <span className="check-icon"><Icon name={icon} size={22} /></span> {label}</label>
        <button type="button" className="info-btn" aria-expanded={open} aria-label={`A cosa serve: ${label}`}
          title="A cosa serve" onClick={() => setOpen(!open)}><Icon name="info" size={18} /></button>
      </div>
      {extra}
      {open && <p className="muted small check-note">{children}</p>}
    </div>
  )
}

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
    ele: true, frigo: true, fresco: true, integrale: true, pane: 'cena', pasta: 'no', trapper: true,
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
    [o.ele ? 'forno' : 'senza forno', o.frigo && g.activity !== 2 ? 'frigo' : 'senza frigo', o.fresco && 'di stagione', o.integrale && 'pane integrale', o.pasta !== 'no' && 'pasta integrale',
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
          {(g.celiaci ?? 0) > 0 && <AvvisoCeliaci />}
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
            <Check icon="forno" label="In cucina c'è il forno" checked={o.ele} onChange={(ele) => set({ ele })}>
              Se togli la spunta, il menù non propone i piatti che si cuociono in forno.
            </Check>
            {o.group.activity === 2 ? (
              <p className="muted small">In route i piatti con ingredienti da frigo sono già esclusi.</p>
            ) : (
              <Check icon="frigo" label="In cucina c'è il frigo" checked={o.frigo} onChange={(frigo) => set({ frigo })}>
                Se togli la spunta, il menù non propone i piatti con il segno <Icon name="frigo" size={15} />, cioè con ingredienti da tenere in frigo: carne e
                pesce freschi, mozzarella, ricotta, yogurt, affettati, pasta fresca. <strong>Non hai il frigo ma puoi
                comprare questi prodotti giorno per giorno?</strong> Lascia pure la spunta.
              </Check>
            )}
            <Check icon="stagione" label="Solo frutta e verdura di stagione" checked={o.fresco} onChange={(fresco) => set({ fresco })}>
              Con la spunta, il menù propone solo i piatti di stagione nel mese del campo, in base alle date che hai
              indicato. Se la togli propone anche gli altri, che però possono abbassare il voto del menù (fino a 5 punti).
            </Check>
            <Check icon="pane" label="Pane integrale" checked={o.integrale} onChange={(integrale) => set({ integrale })}
              extra={o.integrale && (
                <select className="check-select" aria-label="Quando il pane è integrale" value={o.pane ?? 'cena'}
                  onChange={(e) => set({ pane: e.target.value as MenuOptions['pane'] })}>
                  <option value="cena">solo a cena</option>
                  <option value="sempre">sempre, a pranzo e a cena</option>
                </select>
              )}>
              Con la spunta, il pane è integrale solo a cena o anche a pranzo; senza, è sempre bianco. Conta nel voto: i 10 punti dei
              cereali integrali si prendono con qualcosa di integrale ogni giorno, e il pane è il modo più semplice.
            </Check>
            <Check icon="pasta" label="Pasta integrale" checked={o.pasta !== 'no'} onChange={(si) => set({ pasta: si ? 'sempre' : 'no' })}
              extra={o.pasta !== 'no' && (
                <select className="check-select" aria-label="In quali piatti la pasta è integrale" value={o.pasta}
                  onChange={(e) => set({ pasta: e.target.value as MenuOptions['pasta'] })}>
                  <option value="sempre">in tutti i piatti di pasta</option>
                  <option value="alterni">in un piatto sì e uno no</option>
                </select>
              )}>
              Con la spunta, i piatti di pasta si fanno con la pasta integrale, anche nella lista della spesa. Le linee guida
              CREA consigliano che almeno metà dei cereali sia integrale: con il pane integrale a cena e la pasta sempre
              integrale ci si arriva. Per i più piccoli va bene alternare. Nel menù puoi cambiare idea piatto per piatto.
            </Check>
            {o.group.branca === 'eg' && (
              <Check icon="brace" label="Pranzo trapper il 5° giorno" checked={o.trapper} onChange={(trapper) => set({ trapper })}>
                Con la spunta, il 5° giorno il pranzo è quello trapper, da cuocere sulla brace, con la frutta. Vale per i
                campi di almeno 6 giorni. Se non c'è il frigo si propone la versione vegetariana.
              </Check>
            )}
          </div>
        </Step>

        <Step {...stepProps(3)} title="Quali pasti" full>
          <div className="struttura">
            {MEALS.map((m) => (
              <fieldset key={m.id}>
                <legend><Icon name={m.id} size={18} /> {m.label}</legend>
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
