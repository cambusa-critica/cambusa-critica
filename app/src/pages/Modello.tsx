import { Link, useNavigate, useParams } from 'react-router'
import GroupForm from '../components/GroupForm'
import MenuTable from '../components/MenuTable'
import MenuTabs from '../components/MenuTabs'
import Valutazione from '../components/Valutazione'
import { BRANCA_LABEL, SLOTS, TEMPLATES } from '../lib/menu'
import { hasCurrent, saveCurrent, seasonStart } from '../lib/mioMenu'
import type { Group } from '../lib/types'
import { useStored } from '../lib/useStored'

export default function Modello() {
  const { id } = useParams()
  const navigate = useNavigate()
  const t = TEMPLATES.find((x) => x.id === id)
  const [g, setG] = useStored<Group>(`gruppo-modello-${id}`, {
    branca: t?.branca ?? 'eg', activity: t?.activity ?? 1, male: 10, female: 10,
  })

  if (!t) {
    return (
      <section className="panel">
        <h1>Menù non trovato</h1>
        <Link to="/modelli">← Torna ai menù modello</Link>
      </section>
    )
  }

  const personalizza = () => {
    if (hasCurrent() && !confirm('Questo menù sostituirà quello su cui stavi lavorando. Continuare?')) return
    saveCurrent({
      name: `${t.nome} ${BRANCA_LABEL[t.branca]}`,
      from: t.id,
      opts: {
        group: g, start: seasonStart(t.mese_min, t.mese_max), days: t.durata, ele: t.ele === 0, fresco: true, integrale: true,
        trapper: false, slots: Object.fromEntries(SLOTS.map((s) => [s.key, t.days.some((d) => d[s.key])])),
      },
      days: t.days,
      updated: new Date().toISOString(),
    })
    navigate('/menu')
  }

  return (
    <article>
      <Link to="/modelli" className="back">← Menù modello</Link>
      <div className="title-row">
        <h1>{t.nome} · {BRANCA_LABEL[t.branca]}</h1>
        <button className="primary no-print" onClick={personalizza}>Personalizza questo menù</button>
      </div>
      <p className="meta">
        {t.durata} giorni{t.stagione && ` · ${t.stagione}`} · a cura di {t.autore}
        {t.ele === 1 && ' · pensato senza forno/elettricità'}
      </p>
      <p>{t.descrizione}</p>

      <div className="grid2">
        <section className="panel no-print">
          <h2>Il tuo gruppo</h2>
          <GroupForm value={g} onChange={setG} />
        </section>
        <Valutazione days={t.days} />
      </div>

      <MenuTabs days={t.days} group={g} storageKey={`modello-${t.id}`} dayLabel={(i) => `Giorno ${i + 1}`}>
        <MenuTable days={t.days} />
      </MenuTabs>
    </article>
  )
}
