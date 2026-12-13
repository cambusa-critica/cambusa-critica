import { useEffect, useState } from 'react'

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

/** Come useState, ma il valore resta salvato sul dispositivo (localStorage). */
export function useStored<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`cc:${key}`)
      if (raw === null) return initial
      const parsed = JSON.parse(raw)
      // per gli oggetti aggiunge i campi nuovi introdotti dopo il salvataggio
      return isPlainObject(initial) && isPlainObject(parsed) ? ({ ...initial, ...parsed } as T) : (parsed as T)
    } catch {
      return initial
    }
  })
  useEffect(() => {
    localStorage.setItem(`cc:${key}`, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}
