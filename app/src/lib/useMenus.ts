import { useState } from 'react'
import { loadMenus, saveMenus, type SavedMenu } from './mioMenu'

/** Elenco dei menù salvati sul dispositivo, con salvataggio automatico. */
export function useMenus(): [SavedMenu[], (list: SavedMenu[]) => void] {
  const [list, setList] = useState<SavedMenu[]>(loadMenus)
  const set = (next: SavedMenu[]) => {
    saveMenus(next)
    setList(next)
  }
  return [list, set]
}
