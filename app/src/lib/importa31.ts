import { convertLegacy, parseQtIni } from './legacy31'
import { addMenu } from './mioMenu'
import { readLegacyConfig } from './native'

/** Esito dell'importazione dei menù della 3.1, ricordato sul dispositivo per farla una volta sola. */
export interface Import31 {
  count: number
  skipped: number
  /** l'avviso è stato letto */
  seen: boolean
}

/** Al primo avvio della nuova app: porta nei "miei menù" quelli salvati con la versione 3.1. */
export async function importLegacyMenus(): Promise<Import31> {
  const text = await readLegacyConfig()
  if (!text) return { count: 0, skipped: 0, seen: true }
  const { menus, skipped } = convertLegacy(parseQtIni(text))
  // in fondo all'elenco, nell'ordine dei salvataggi della 3.1
  for (const m of [...menus].reverse()) addMenu(m)
  return { count: menus.length, skipped, seen: menus.length === 0 }
}
