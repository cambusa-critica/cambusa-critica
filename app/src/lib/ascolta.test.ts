import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { keepListening } from './ascolta'

/** Come Plugin.java di Capacitor: conserva gli eventi se nessuno ascolta e li consegna una volta sola al primo che si registra. */
function fakePlugin() {
  let listeners: ((e: string) => void)[] = []
  let retained: string[] = []
  return {
    add: async (f: (e: string) => void) => {
      const first = listeners.length === 0
      listeners.push(f)
      if (first) { const events = retained; retained = []; events.forEach(f) }
      return { remove: async () => { listeners = listeners.filter((x) => x !== f) } }
    },
    fire: (e: string) => { if (listeners.length) [...listeners].forEach((f) => f(e)); else retained.push(e) },
    reset: () => { listeners = [] },
    count: () => listeners.length,
  }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

test('dopo che Capacitor ha tolto gli ascoltatori ci si registra di nuovo, da soli o al primo tocco', async () => {
  for (const wake of ['tempo', 'tocco']) {
    const p = fakePlugin(), page = new EventTarget(), got: string[] = []
    keepListening(() => p.add((e) => got.push(e)), page)
    await vi.advanceTimersByTimeAsync(100)
    p.reset()
    p.fire('link')
    expect(got).toEqual([])
    if (wake === 'tocco') page.dispatchEvent(new Event('pointerdown'))
    await vi.advanceTimersByTimeAsync(wake === 'tocco' ? 10 : 5000)
    expect(got).toEqual(['link'])
  }
})

test('un evento non riceve mai due risposte', async () => {
  const p = fakePlugin(), page = new EventTarget(), got: string[] = []
  p.fire('avvio')
  keepListening(() => p.add((e) => got.push(e)), page)
  page.dispatchEvent(new Event('pointerdown'))
  await vi.advanceTimersByTimeAsync(5000)
  page.dispatchEvent(new Event('pointerdown'))
  await vi.advanceTimersByTimeAsync(5000)
  expect(p.count()).toBe(1)
  p.fire('indietro')
  expect(got).toEqual(['avvio', 'indietro'])
})
