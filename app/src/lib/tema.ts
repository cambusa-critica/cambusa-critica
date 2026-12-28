/** Aspetto dell'app: chiaro, scuro, o come il telefono o il computer (predefinito). I colori sono in index.css. */
export type Tema = 'auto' | 'chiaro' | 'scuro'

const KEY = 'cc:tema' // letta anche da index.html, che mette il tema prima di disegnare la pagina
/** Lanciato quando l'aspetto cambia (scelta dell'utente o del telefono). */
export const TEMA_CHANGED = 'cc:tema-changed'
const system = () => window.matchMedia('(prefers-color-scheme: dark)')

export function readTema(): Tema {
  try {
    const t = localStorage.getItem(KEY)
    return t === 'chiaro' || t === 'scuro' ? t : 'auto'
  } catch { return 'auto' }
}

/** true se con questa scelta l'app è scura. */
export const isDark = (tema: Tema, systemDark: boolean) => tema === 'scuro' || (tema === 'auto' && systemDark)

export function applyTema(tema = readTema()) {
  const dark = isDark(tema, system().matches)
  document.documentElement.dataset.tema = dark ? 'scuro' : 'chiaro'
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#2b4221' : '#4c6f3a')
  window.dispatchEvent(new Event(TEMA_CHANGED))
}

export function setTema(tema: Tema) {
  try {
    if (tema === 'auto') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, tema)
  } catch { /* memoria non disponibile: vale fino alla chiusura */ }
  applyTema(tema)
}

export function startTema() {
  applyTema()
  system().addEventListener('change', () => applyTema())
}
