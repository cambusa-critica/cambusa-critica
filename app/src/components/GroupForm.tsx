import type { Branca, Group } from '../lib/types'

export const BRANCHE: { id: Branca; label: string }[] = [
  { id: 'lc', label: 'L/C (8-11 anni)' },
  { id: 'eg', label: 'E/G (12-16 anni)' },
  { id: 'rs', label: 'R/S (16-21 anni)' },
  { id: 'coca', label: 'Co.Ca. (adulti)' },
]
const ACTIVITIES = ['Sedentaria', 'Campo scout', 'Route (di cammino)']

/** Normalizza il gruppo: la route esiste solo per la branca R/S. */
export function fixGroup(g: Group): Group {
  return g.branca !== 'rs' && g.activity === 2 ? { ...g, activity: 1 } : g
}

export default function GroupForm({ value: g, onChange }: { value: Group; onChange: (g: Group) => void }) {
  const set = (patch: Partial<Group>) => onChange(fixGroup({ ...g, ...patch }))
  const num = (v: string) => Math.min(999, Math.max(0, Math.floor(Number(v)) || 0))
  return (
    <div className="form">
      <label>
        Branca
        <select value={g.branca} onChange={(e) => set({ branca: e.target.value as Branca })}>
          {BRANCHE.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
        </select>
      </label>
      <label>
        Attività
        <select value={g.activity} onChange={(e) => set({ activity: Number(e.target.value) as Group['activity'] })}>
          {ACTIVITIES.map((a, i) => (i < 2 || g.branca === 'rs') && <option key={a} value={i}>{a}</option>)}
        </select>
      </label>
      <label>
        Maschi
        <input type="number" inputMode="numeric" min={0} max={999} value={g.male} onChange={(e) => set({ male: num(e.target.value) })} />
      </label>
      <label>
        Femmine
        <input type="number" inputMode="numeric" min={0} max={999} value={g.female} onChange={(e) => set({ female: num(e.target.value) })} />
      </label>
    </div>
  )
}
