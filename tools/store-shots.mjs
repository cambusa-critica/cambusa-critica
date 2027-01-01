// Screenshot per la scheda di Google Play.
// uso (dalla cartella app, dopo `npm run build`):
//   node ../tools/store-shots.mjs [cartella dist] [cartella di uscita] [larghezza×altezza@scala]
// Formati usati (sempre 16:9 o 9:16, come chiede Google Play):
//   telefono         360x640@3   → 1080×1920  (predefinito)  ../store/screenshots
//   tablet 7 pollici 960x540@2   → 1920×1080                 ../store/screenshots-tablet-7
//   tablet 10 pollici 1280x720@2 → 2560×1440                 ../store/screenshots-tablet-10
// Serve Node ≥ 22 e Google Chrome (o CHROME=/percorso/del/browser).
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, extname, normalize } from 'node:path'

const dist = process.argv[2] ?? 'dist'
const out = process.argv[3] ?? '../store/screenshots'
const [, vw, vh, scale] = (process.argv[4] ?? '360x640@3').match(/^(\d+)x(\d+)@([\d.]+)$/) ?? []
if (!vw) throw new Error('formato non valido: usa per esempio 960x540@2')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json' }

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (p.endsWith('/')) p += 'index.html'
  try {
    res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' })
      .end(await readFile(join(dist, normalize(p))))
  } catch { res.writeHead(404).end() }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}/#`

const profile = await mkdtemp(join(tmpdir(), 'cc-shots-'))
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox',
  '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--lang=it', 'about:blank'],
// in italiano, per le date nei campi
{ stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, LANGUAGE: 'it', LANG: 'it_IT.UTF-8' } })
const wsUrl = await new Promise((resolve, reject) => {
  let buf = ''
  chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/ws:\/\/\S+/); if (m) resolve(m[0]) })
  chrome.on('exit', () => reject(new Error('Chrome non è partito:\n' + buf)))
})
const browser = new WebSocket(wsUrl)
await new Promise((r) => browser.addEventListener('open', r))
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
let id = 0, sessionId
const pending = new Map()
browser.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
})
const send = (method, params = {}, sid = sessionId) => new Promise((r) => {
  const i = ++id; pending.set(i, r); browser.send(JSON.stringify({ id: i, method, params, ...(sid ? { sessionId: sid } : {}) }))
})
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? r.result.exceptionDetails.text)
  return r.result?.result?.value
}
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' }, null)
sessionId = (await send('Target.attachToTarget', { targetId, flatten: true }, null)).result.sessionId
await send('Page.enable'); await send('Runtime.enable')
await send('Emulation.setDeviceMetricsOverride', { width: +vw, height: +vh, deviceScaleFactor: +scale, mobile: true })

const go = async (path, wait = 600) => {
  await ev(`location.href = ${JSON.stringify(base + path)}`); await sleep(wait); await ev('scrollTo(0, 0)'); await sleep(150)
}
const click = (text, sel = 'button') => ev(`(() => {
  const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find(x => x.innerText.trim().startsWith(${JSON.stringify(text)}));
  if (!b) throw new Error('manca "' + ${JSON.stringify(text)} + '"'); b.click(); return true })()`)
// porta in cima allo schermo il primo elemento che corrisponde (sotto l'intestazione dell'app)
const scrollTo = (sel, text = '') => ev(`(() => {
  const el = [...document.querySelectorAll(${JSON.stringify(sel)})].find(x => x.innerText.includes(${JSON.stringify(text)}));
  if (!el) throw new Error('manca ' + ${JSON.stringify(sel)}); const h = document.querySelector('header')?.offsetHeight ?? 0;
  window.scrollTo(0, el.getBoundingClientRect().top + scrollY - h - 8); return true })()`)
const shots = []
const shot = async (name) => {
  await sleep(300)
  const { result } = await send('Page.captureScreenshot', { format: 'png' })
  await writeFile(join(out, name + '.png'), Buffer.from(result.data, 'base64')); shots.push(name)
}

try {
  await mkdir(out, { recursive: true })
  // home come la vede chi usa già l'app: guida «Come funziona» chiusa
  // con due menù salvati di esempio (dal formato congelato nei test), come la vede chi usa già l'app
  const esempio = JSON.parse(await readFile('src/lib/fixtures/miei-menu-4.0.json', 'utf8'))[0]
  const menus = [['Campo estivo reparto', '2026-12-16'], ['Uscita di branco', '2026-12-10']]
    .map(([name, d], i) => ({ ...esempio, id: `esempio${i}`, name, updated: `${d}T10:00:00Z` }))
  await go('/', 600)
  await ev(`localStorage.setItem('cc:guida-home', 'false'); localStorage.setItem('cc:miei-menu', ${JSON.stringify(JSON.stringify(menus))}); location.reload()`)
  await go('/', 1200)
  // «Sul telefono e senza rete» c'è solo sul sito, non nell'app Android
  await ev(`[...document.querySelectorAll('.guida-btn')].filter((b) => b.innerText.includes('Sul telefono')).forEach((b) => { b.style.display = 'none' })`)
  await shot('1-home')
  await ev(`localStorage.removeItem('cc:miei-menu')`)

  await go('/crea'); await shot('2-crea-menu')

  await go('/modelli'); const model = await ev(`[...document.querySelectorAll('a[href*="/modelli/"]')]
    .map(a => a.getAttribute('href').replace(/^.*#/, '')).find(h => h.includes(${JSON.stringify(process.env.MODELLO ?? 'campo-estivo-eg')})) ?? ''`)
  if (!model) throw new Error('manca il modello di campo estivo')
  await go(model); await shot('3-menu')
  await ev(`document.querySelector('.valutazione').closest('details').open = true`); await scrollTo('section.valutazione'); await shot('4-voto')
  await click('Spesa totale', 'button[role=tab]'); await sleep(300)
  await click('Ho capito').catch(() => {}); await sleep(200); await scrollTo('[role=tablist]'); await shot('5-spesa')

  await go('/ricette'); const recipe = await ev(`[...document.querySelectorAll('a[href*="/ricette/"]')]
    .find(a => a.innerText.includes('Pasta alla vesuviana'))?.getAttribute('href').replace(/^.*#/, '') ?? ''`)
  if (!recipe) throw new Error('manca la ricetta di esempio')
  await go(recipe); await shot('6-ricetta')

  await go('/strumenti/stagione'); await shot('7-stagione')
  await go('/strumenti/mangiare-sano'); await shot('8-mangiare-sano')
  console.log(`Screenshot salvati in ${out}: ${shots.join(', ')}`)
} finally {
  browser.close(); chrome.kill(); server.close()
  await rm(profile, { recursive: true, force: true }).catch(() => {})
}
