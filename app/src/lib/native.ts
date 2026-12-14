import { Capacitor, SystemBars, SystemBarsStyle, SystemBarType } from '@capacitor/core'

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
  await Share.share({ files: [uri], title, dialogTitle: title })
}

/**
 * Avvio dentro l'app Android:
 * - testo bianco nella barra di stato (sopra l'intestazione verde), scuro nella barra di navigazione;
 * - il tasto "indietro" torna alla schermata precedente e chiude l'app solo dalla prima.
 */
export async function initNative() {
  if (!isNative) return
  SystemBars.setStyle({ style: SystemBarsStyle.Dark, bar: SystemBarType.StatusBar }).catch(() => {})
  SystemBars.setStyle({ style: SystemBarsStyle.Light, bar: SystemBarType.NavigationBar }).catch(() => {})
  const { App } = await import('@capacitor/app')
  App.addListener('backButton', ({ canGoBack }) => {
    // un menù a comparsa aperto (es. Condividi) si chiude prima di cambiare pagina
    if (document.querySelector('.share-menu')) { document.body.click(); return }
    if (canGoBack) window.history.back()
    else App.exitApp()
  })
}
