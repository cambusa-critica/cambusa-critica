import { useEffect, useState } from 'react'
import { onPersonalsChange, personalRecipes } from './personali'
import type { Recipe } from './types'

/** Le ricette personali da mostrare negli elenchi, sempre aggiornate (anche da un'altra scheda del browser). */
export function usePersonals(): Recipe[] {
  const [list, setList] = useState<Recipe[]>(personalRecipes)
  useEffect(() => onPersonalsChange(() => setList(personalRecipes())), [])
  return list
}
