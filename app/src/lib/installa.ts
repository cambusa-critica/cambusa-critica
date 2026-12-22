/**
 * Installazione della web app (solo nel browser). Chrome ed Edge annunciano che si può installare con l'evento
 * "beforeinstallprompt", che arriva subito all'apertura: lo si tiene da parte per il pulsante «Installa».
 * Safari e Firefox non lo hanno: per loro si mostrano le istruzioni.
 */
interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> }

let deferred: InstallPrompt | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((f) => f())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPrompt
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    notify()
  })
}

export const canInstall = () => deferred !== null

export async function install() {
  if (!deferred) return
  await deferred.prompt()
  await deferred.userChoice.catch(() => {})
  deferred = null
  notify()
}

/** Avvisa quando cambia la possibilità di installare; restituisce la funzione per smettere. */
export function onInstallChange(f: () => void) {
  listeners.add(f)
  return () => void listeners.delete(f)
}

/** true se la web app è già aperta come app installata (icona sulla schermata Home o sul computer). */
export const isInstalled = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(display-mode: standalone)').matches
    || (navigator as Navigator & { standalone?: boolean }).standalone === true)

export const PLAY_URL = 'https://play.google.com/store/apps/details?id=org.qtproject.example.CambusaCritica'

/** true in un browser di iPhone o iPad, se la web app non è installata: lì i dati dei siti non usati si cancellano. */
export function isIosBrowser(): boolean {
  if (typeof navigator === 'undefined' || isInstalled()) return false
  // gli iPad recenti si presentano come Mac, ma con lo schermo a tocco
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
}
