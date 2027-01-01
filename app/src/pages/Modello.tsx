import { Link, useNavigate, useParams } from 'react-router'
import GroupForm from '../components/GroupForm'
import MenuTable from '../components/MenuTable'
import MenuTabs from '../components/MenuTabs'
import Valutazione from '../components/Valutazione'
import Evidenzia from '../components/Evidenzia'
import { useEvidenzia } from '../lib/useEvidenzia'
import { BRANCA_LABEL, SLOTS, TEMPLATES } from '../lib/menu'
import { addMenu, seasonStart } from '../lib/mioMenu'
import type { Group, Recipe } from '../lib/types'
import { useStored } from '../lib/useStored'
import { normalizeGroup } from '../lib/dosi'
import BrancaIcon from '../components/BrancaIcon'
import Icon from '../components/Icon'

export default function Modello() {
  const { id } = useParams()
  const navigate = useNavigate()
  const t = TEMPLATES.find((x) => x.id === id)
  const [stored, setG] = useStored<Group>(`gruppo-modello-${id}`, {
    branca: t?.branca ?? 'eg', activity: t?.activity ?? 1, persone: 20,
  })
  const g = normalizeGroup(stored)
  const ev = useEvidenzia(`modello-${id}`, t?.days ?? [])

  if (!t) {
    return (
      <section className="panel">
        <h1>Menù non trovato</h1>
        <Link to="/modelli">← Torna ai menù modello</Link>
      </section>
    )
  }

  // alternative vegetariane coerenti con il modello: niente forno se il modello non lo usa
  const vegOk = (r: Recipe) => !r.solo_route && (t.ele !== 1 || r.ele !== 1)

  const personalizza = () => {
    const newId = addMenu({
      name: `${t.nome} ${BRANCA_LABEL[t.branca]}`,
      from: t.id,
      opts: {
        group: g, start: seasonStart(t.mese_min, t.mese_max), days: t.durata, ele: t.ele === 0, frigo: true, fresco: true, integrale: true,
        trapper: false, slots: Object.fromEntries(SLOTS.map((s) => [s.key, t.days.some((d) => d[s.key])])),
      },
      days: t.days,
    }, { edit: true })
    navigate(`/menu/${newId}`)
  }

  return (
    <article>
      <Link to="/modelli" className="back">← Menù modello</Link>
      <div className="title-row">
        <h1 className="with-icon"><BrancaIcon branca={t.branca} size={56} />{t.nome} · {BRANCA_LABEL[t.branca]}</h1>
      </div>
      <p className="meta">
        {t.durata} giorni{t.stagione && ` · ${t.stagione}`} · a cura di {t.autore}
        {t.ele === 1 && ' · nessun piatto richiede il forno'}
      </p>
      <details className="dettagli no-print">
        <summary>Su questo menù</summary>
        <p>{t.descrizione}</p>
      </details>
      <Valutazione days={t.days} onShow={ev.show} />
      <button className="primary adatta no-print" onClick={personalizza}><Icon name="modifica" size={18} />Personalizza per il tuo gruppo</button>

      <MenuTabs title={`${t.nome} ${BRANCA_LABEL[t.branca]}`} printTo={`/modelli/${t.id}/stampa`} days={t.days} group={g} vegOk={vegOk} storageKey={`modello-${t.id}`} dayLabel={(i) => `Giorno ${i + 1}`} dayShort={(i) => `G${i + 1}`}
        groupForm={<GroupForm value={g} onChange={setG} />}>
        {ev.c && <Evidenzia c={ev.c} modello ok={vegOk} onClose={ev.close} />}
        <MenuTable name={`${t.nome} ${BRANCA_LABEL[t.branca]}`} group={g} days={t.days} vegOk={vegOk}
          highlight={ev.highlight} jump={ev.jump} />
      </MenuTabs>
    </article>
  )
}
