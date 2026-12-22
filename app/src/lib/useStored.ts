import { useCallback, useEffect, useState } from 'react'

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

export function readStored<T>(key: string, initial: T): T {
  try {
    const raw = localStorage.getItem(`cc:${key}`)
    if (raw === null) return initial
    const parsed = JSON.parse(raw)
    // per gli oggetti aggiunge i campi nuovi introdotti dopo il salvataggio
    return isPlainObject(initial) && isPlainObject(parsed) ? ({ ...initial, ...parsed } as T) : (parsed as T)
  } catch {
    return initial
  }
}

export function hasStored(key: string): boolean {
  try { return localStorage.getItem(`cc:${key}`) !== null } catch { return false }
}

function write(key: string, value: unknown) {
  try { localStorage.setItem(`cc:${key}`, JSON.stringify(value)) } catch { /* memoria piena o non disponibile */ }
}

/**
 * Come useState, ma il valore resta salvato sul dispositivo (localStorage). Se cambia la chiave (per esempio le
 * spunte della spesa di un altro menù) si legge il valore di quella nuova; se il valore cambia in un'altra
 * scheda del browser, si aggiorna anche qui.
 */
export function useStored<T>(key: string, initial: T): [T, (v: T) => void] {
  const [state, setState] = useState(() => ({ key, value: readStored(key, initial) }))
  let current = state
  if (state.key !== key) {
    current = { key, value: readStored(key, initial) }
    setState(current)
  }
  useEffect(() => {
    // il valore iniziale si salva subito, poi si scrive solo quando lo si cambia da qui
    try { if (localStorage.getItem(`cc:${key}`) === null) write(key, initial) } catch { /* memoria non disponibile */ }
    const onStorage = (e: StorageEvent) => {
      if (e.key === `cc:${key}` || e.key === null) setState({ key, value: readStored(key, initial) })
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  const set = useCallback((value: T) => {
    write(key, value)
    setState({ key, value })
  }, [key])
  return [current.value, set]
}
