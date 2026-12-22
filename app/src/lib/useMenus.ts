import { useEffect, useState } from 'react'
import { loadMenus, onMenusChange, updateMenus, type SavedMenu } from './mioMenu'

/**
 * Elenco dei menù salvati sul dispositivo, con salvataggio automatico. Le modifiche si fanno con una funzione, che
 * riceve l'elenco salvato in quel momento: così non si perdono i menù creati intanto in un'altra scheda.
 */
export function useMenus(): [SavedMenu[], (change: (list: SavedMenu[]) => SavedMenu[]) => void] {
  const [list, setList] = useState<SavedMenu[]>(loadMenus)
  useEffect(() => onMenusChange(() => setList(loadMenus())), [])
  return [list, updateMenus]
}
