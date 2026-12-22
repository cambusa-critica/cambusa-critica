// Riprese per il video promozionale di Google Play: percorre l'app come un utente, su un telefono simulato,
// e registra i fotogrammi (Page.startScreencast) con i tempi e l'inizio di ogni scena.
// uso (dalla cartella app, dopo `npm run build`):  node ../tools/video-riprese.mjs dist ../store/video/riprese
// poi:  python3 ../tools/video-monta.py ../store/video/riprese ../store/video/cambusa-critica-promo.mp4
// Serve Node ≥ 22 e Google Chrome (o CHROME=/percorso/del/browser).
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, extname, normalize } from 'node:path'

const dist = process.argv[2] ?? 'dist'
const out = process.argv[3] ?? '../store/video/riprese'
const [, vw, vh, scale] = (process.argv[4] ?? '390x844@2').match(/^(\d+)x(\d+)@([\d.]+)$/) ?? []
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


// fotogrammi del telefono, con il tempo di ciascuno
const frames = []
let t0 = 0, nFrame = 0
browser.addEventListener('message', async (e) => {
  const m = JSON.parse(e.data)
  if (m.method !== 'Page.screencastFrame') return
  const name = `f${String(nFrame++).padStart(5, '0')}.jpg`
  frames.push({ name, t: m.params.metadata.timestamp - t0 })
  await writeFile(join(out, name), Buffer.from(m.params.data, 'base64'))
  browser.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId: m.params.sessionId }, sessionId }))
})
const now = () => Date.now() / 1000 - t0
const scenes = []
const scene = (caption) => scenes.push({ t: now(), caption })

// un "tocco" visibile (cerchio) sull'elemento, poi il clic
const tap = async (text, sel = 'button, a') => {
  const ok = await ev(`(() => {
    const el = [...document.querySelectorAll(${JSON.stringify(sel)})].find(x => x.innerText.trim().startsWith(${JSON.stringify(text)}) && x.offsetParent);
    if (!el) return false
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    return true })()`)
  if (!ok) throw new Error(`manca "${text}" (${sel})`)
  await sleep(450)
  await ev(`(() => {
    const el = [...document.querySelectorAll(${JSON.stringify(sel)})].find(x => x.innerText.trim().startsWith(${JSON.stringify(text)}) && x.offsetParent);
    const r = el.getBoundingClientRect(), d = document.createElement('div')
    d.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;' +
      'background:rgba(200,116,58,.45);border:3px solid rgba(200,116,58,.9);transition:transform .35s,opacity .35s;left:' + (r.left + r.width / 2) + 'px;top:' + (r.top + r.height / 2) + 'px'
    document.body.append(d)
    setTimeout(() => { d.style.transform = 'scale(1.6)'; d.style.opacity = '0' }, 250)
    setTimeout(() => d.remove(), 700)
    setTimeout(() => el.click(), 280) })()`)
  await sleep(900)
  await log(`tap ${text}`)
}
const scrollBy = async (dy, ms = 900) => { await ev(`scrollBy({ top: ${dy}, behavior: 'smooth' })`); await sleep(ms) }
const type = async (label, value) => {
  // scrive cifra per cifra, come una persona (il valore cresce: "2", "24")
  const find = `[...document.querySelectorAll('label')].find(x => x.innerText.trim().startsWith(${JSON.stringify(label)})).querySelector('input')`
  const str = String(value)
  for (let k = 1; k <= str.length; k++) {
    await ev(`(() => { const i = ${find}; i.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(i, ${JSON.stringify(str)}.slice(0, ${k})); i.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await sleep(220)
  }
  await ev('document.activeElement.blur()'); await sleep(400)
}
const log = async (what) => { if (process.env.DEBUG) console.log(what, await ev(`location.hash + ' | ' + ([...document.querySelectorAll('[role=tab][aria-selected=true]')].map(x => x.innerText).join(','))`)) }

try {
  await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true })
  // stato iniziale "pulito": senza guida aperta né avvisi da chiudere
  await ev(`location.href = ${JSON.stringify(base + '/')}`); await sleep(500)
  await ev(`localStorage.clear(); localStorage.setItem('cc:guida-home', 'false'); localStorage.setItem('cc:nota-scarti-nascosta', 'true');
    localStorage.setItem('cc:vista-giorni', '"tutti"')`)
  await ev('location.reload()'); await sleep(1200)

  // «Sul telefono e senza rete» c'è solo sul sito, non nell'app Android
  await ev(`[...document.querySelectorAll('.guida-btn')].filter((b) => b.innerText.includes('Sul telefono')).forEach((b) => { b.style.display = 'none' })`)

  t0 = Date.now() / 1000
  await send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: +vw * +scale, maxHeight: +vh * +scale, everyNthFrame: 1 })

  scene('home'); await sleep(2600)
  scene('crea'); await tap('Crea un menù', 'a'); await sleep(600)
  await type('Partecipanti', 24); await type('di cui vegetariani', 3)
  await tap('Avanti'); await sleep(500); await tap('Avanti'); await sleep(400); await tap('Avanti'); await sleep(500)
  await tap('Genera il menù'); await sleep(1300)
  scene('menu'); await tap('Salva'); await sleep(700)
  await scrollBy(420, 1300); await tap('Un giorno'); await sleep(900)
  await ev(`document.querySelector('.day-pager button:last-child, .day-pager a:last-child')?.click()`); await sleep(1100)
  scene('voto'); await ev('scrollTo({ top: 0, behavior: "smooth" })'); await sleep(700)
  await tap('Valutazione del menù', 'summary'); await sleep(900); await scrollBy(260, 1100)
  const flag = await ev(`document.querySelector('.criteri button.lbl')?.innerText.split(' ')[0] ?? ''`)
  if (flag) { await tap(flag, '.criteri button.lbl'); await sleep(1600) }
  scene('spesa'); await tap('Valutazione del menù', 'summary'); await sleep(400)
  await tap('Spesa totale', 'button[role=tab]'); await sleep(900); await scrollBy(380, 1400); await sleep(900)
  scene('ricetta'); await tap('Menù', 'button[role=tab]'); await sleep(700)
  // il primo piatto del pranzo: più rappresentativo della colazione
  const piatto = await ev(`[...document.querySelectorAll('.meal')].find((m) => /pranzo/i.test(m.querySelector('h4')?.innerText ?? ''))?.querySelector('.dish')?.innerText.trim() ?? ''`)
  await tap(piatto, '.dish'); await sleep(1500); await scrollBy(300, 1200); await sleep(600)
  scene('condividi'); await ev('history.back()'); await sleep(1000); await ev('scrollTo(0, 0)'); await sleep(300)
  await tap('Condividi', 'button.tab'); await sleep(2200)
  scene('fine'); await sleep(400)

  await send('Page.stopScreencast'); await sleep(300)
  await writeFile(join(out, 'timeline.json'), JSON.stringify({ size: [+vw * +scale, +vh * +scale], frames, scenes, end: now() }, null, 1))
  console.log(`${frames.length} fotogrammi, ${scenes.length} scene, ${now().toFixed(1)} s → ${out}`)
} finally {
  browser.close(); chrome.kill(); server.close()
  await rm(profile, { recursive: true, force: true }).catch(() => {})
}
