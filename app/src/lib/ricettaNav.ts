import type { Group } from './types'

/**
 * Stato passato con il link a una ricetta (location.state): da dove si arriva e, se si arriva da un
 * menù, per quale gruppo e quante persone calcolare le dosi, così da coincidere con la sua spesa.
 */
export interface RecipeNav {
  /** etichetta del pulsante per tornare indietro, es. "Torna al menù" */
  back: string
  /** nome del menù da cui si arriva */
  menu?: string
  /** gruppo del menù */
  group?: Group
  /** il piatto è con la pasta integrale */
  integrale?: boolean
  /** per quante persone è il piatto (es. solo i vegetariani per l'alternativa 🌱) */
  people?: number
}
