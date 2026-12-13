import { Capacitor } from '@capacitor/core'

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
