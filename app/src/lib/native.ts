import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'
import { keepListening } from './ascolta'
import { TEMA_CHANGED } from './tema'

/** true dentro l'app Android (Capacitor), false nel browser. */
export const isNative = Capacitor.isNativePlatform()

/** Condivide un testo con il pannello di condivisione di Android. */
export async function nativeShareText(text: string, title?: string) {
  const { Share } = await import('@capacitor/share')
  await Share.share({ text, title, dialogTitle: title })
}

/** Salva un file nella cache dell'app e lo condivide (WhatsApp, mail, Drive, "Salva in…"). */
export async function nativeShareFile(name: string, content: string, title?: string) {
  const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([
    import('@capacitor/filesystem'), import('@capacitor/share'),
  ])
  const { uri } = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 })
  // senza titolo né testo: alcune app (es. Telegram) li manderebbero come messaggio al posto del file
  await Share.share({ files: [uri], dialogTitle: title })
}

/**
 * Colore delle scritte nelle barre di sistema (Dark = scritte chiare). La pagina arriva fin sotto le barre: in alto c'è
 * la testata, sempre verde, in basso il colore del tema scelto. Con un componente web precedente al 140 invece si ferma
 * prima, e dietro le barre si vede la finestra, che segue il tema del telefono (`sfondo_finestra`).
 */
function setBars() {
  const underBars = Number(/Chrome\/(\d+)/.exec(navigator.userAgent)?.[1] ?? 0) >= 140
  const phoneDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const appDark = document.documentElement.dataset.tema === 'scuro'
  const set = (bar: SystemBarType, dark: boolean) =>
    SystemBars.setStyle({ style: dark ? SystemBarsStyle.Dark : SystemBarsStyle.Light, bar }).catch(() => {})
  set(SystemBarType.StatusBar, underBars || phoneDark)
  set(SystemBarType.NavigationBar, underBars ? appDark : phoneDark)
}

/**
 * Avvio dentro l'app Android:
 * - scritte delle barre di sistema leggibili (setBars), anche quando cambia il tema;
 * - il tasto "indietro" torna alla schermata precedente e chiude l'app solo dalla prima.
 */
export async function initNative() {
  if (!isNative) return
  setBars()
  window.addEventListener(TEMA_CHANGED, setBars)
  const { App } = await import('@capacitor/app')
  keepListening(() => App.addListener('backButton', ({ canGoBack }) => {
    // un menù a comparsa aperto (es. Condividi) si chiude prima di cambiare pagina
    if (document.querySelector('.share-menu')) { document.body.click(); return }
    if (canGoBack) window.history.back()
    else App.exitApp()
  }))
  // link di un menù («Apri nell'app» sulla pagina del codice QR); vale anche se è il link ad avviare l'app
  const { pageOf } = await import('./passaggio')
  keepListening(() => App.addListener('appUrlOpen', ({ url }) => {
    const page = pageOf(url)
    if (page) window.location.hash = page
  }))
}

/**
 * Cerca, nei dati dell'app, il file delle impostazioni della versione 3.1 (app Qt), dove restano i menù salvati
 * dagli utenti prima dell'aggiornamento. Restituisce il testo del file, o null se non c'è. Non modifica nulla.
 */
export async function readLegacyConfig(): Promise<string | null> {
  if (!isNative) return null
  const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
  const read = async (path: string) => {
    try {
      const { data } = await Filesystem.readFile({ path, directory: Directory.Data, encoding: Encoding.UTF8 })
      return typeof data === 'string' ? data : null
    } catch { return null }
  }
  const known = await read('.config/Unknown Organization/libCambusaCritica.so.conf')
  if (known) return known
  // altrimenti: un file .conf o .ini con dei menù ([cat_N]) nelle prime cartelle
  const walk = async (dir: string, depth: number): Promise<string | null> => {
    let files
    try { ({ files } = await Filesystem.readdir({ path: dir, directory: Directory.Data })) } catch { return null }
    for (const f of files) {
      const path = dir ? `${dir}/${f.name}` : f.name
      if (f.type === 'directory') {
        if (depth < 3) { const found = await walk(path, depth + 1); if (found) return found }
      } else if (/\.(conf|ini)$/i.test(f.name)) {
        const text = await read(path)
        if (text && /^\[cat_\d\]/m.test(text)) return text
      }
    }
    return null
  }
  return walk('', 0)
}

/** Plugin dell'app Android (StampaPlugin.java): stampa la pagina con la finestra di stampa di Android. */
const Stampa = registerPlugin<{ print(o: { title: string }): Promise<void> }>('Stampa')

/** Nell'app Android: apre la finestra di stampa di sistema (stampante o «Salva come PDF») per la pagina mostrata. */
export async function nativePrint(title: string) {
  await Stampa.print({ title })
}
