import { useEffect, useState } from 'react'

/** Come useState, ma il valore resta salvato sul dispositivo (localStorage). */
export function useStored<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(`cc:${key}`)
      return raw ? { ...initial, ...JSON.parse(raw) } : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    localStorage.setItem(`cc:${key}`, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}
