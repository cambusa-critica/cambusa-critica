import css from '../index.css?raw'
import { expect, test } from 'vitest'
import { isDark, readTema } from './tema'

test('finché non si sceglie, l’app è chiara', () => { expect(readTema()).toBe('chiaro') })

test('automatico segue il telefono, le altre scelte no', () => {
  expect([isDark('auto', true), isDark('auto', false)]).toEqual([true, false])
  expect([isDark('chiaro', true), isDark('scuro', false)]).toEqual([false, true])
})

test('ogni tinta del tema scuro esiste anche in quello chiaro', () => {
  const names = (block: string) => new Set([...block.matchAll(/(--[a-z-]+):/g)].map((m) => m[1]))
  const light = names(css.slice(0, css.indexOf('}')))
  const start = css.indexOf(':root[data-tema="scuro"]')
  const dark = names(css.slice(start, css.indexOf('}', start)))
  expect([...dark].filter((n) => !light.has(n))).toEqual([])
  expect([...light].filter((n) => !dark.has(n))).toEqual(['--olive', '--orange-dark', '--radius'])
})
