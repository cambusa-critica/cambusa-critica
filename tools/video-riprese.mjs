// Riprese per il video promozionale di Google Play: percorre l'app come un utente, su un telefono simulato.
// Il tempo del video è finto: si prepara ogni fotogramma (dito, scorrimento) e lo si fotografa, così il movimento è
// fluido a 30 al secondo anche se fotografare è lento. Salva anche l'inizio di ogni scena e gli zoom.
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


const FPS = 30
// fotogrammi del telefono, con il tempo di ciascuno nel video
const frames = [], scenes = [], cams = [], taps = []
let n = 0
const now = () => n / FPS
const snap = async () => {
  const { result } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 90, optimizeForSpeed: true })
  const name = `f${String(frames.length).padStart(5, '0')}.jpg`
  await writeFile(join(out, name), Buffer.from(result.data, 'base64'))
  frames.push({ name, t: now() })
}
/** fotografa di continuo (animazioni, messaggi che compaiono) */
const live = async (sec) => { for (let k = 0; k < sec * FPS; k++) { await snap(); n++ } }
/** ferma l'immagine */
const hold = async (sec) => { await snap(); n += Math.round(sec * FPS) }
const scene = (caption) => scenes.push({ t: now(), caption })
/** zoom sul telefono: quanto, e a che altezza dello schermo (0 = in alto, 1 = in basso) */
const cam = (zoom, y = .5) => cams.push({ t: now(), zoom, y })
// parte dello schermo che si vede con l'inquadratura attuale (stessi conti di video-monta.py: schermo alto 930 su 1080)
const visible = () => {
  const { zoom, y } = cams.at(-1), half = 1080 / (930 * zoom) / 2
  const c = half >= .5 ? .5 : Math.min(1 - half, Math.max(half, y))
  return [c - half, c + half]
}
const ease = (k) => (k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2)

let fx = +vw * .8, fy = +vh * .75, shown = 0
const finger = (x, y, scale = 1, opacity = 1) => ev(`(() => { let d = document.getElementById('dito');
  if (!d) { d = document.createElement('div'); d.id = 'dito'; document.body.append(d) }
  d.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;' +
    'background:rgba(200,116,58,.38);border:3px solid rgba(168,84,29,.9);box-shadow:0 3px 10px rgba(0,0,0,.25);box-sizing:border-box;' +
    'left:${x}px;top:${y}px;transform:scale(${scale});opacity:${opacity}' })()`)
const scrollToY = async (y, sec = .9) => {
  const [y0, max] = await ev('[scrollY, document.documentElement.scrollHeight - innerHeight]')
  const y1 = Math.max(0, Math.min(max, y))
  if (Math.abs(y1 - y0) < 4) return
  const steps = Math.round(sec * FPS)
  for (let k = 1; k <= steps; k++) { await ev(`scrollTo(0, ${y0 + (y1 - y0) * ease(k / steps)})`); await snap(); n++ }
}
const scrollBy = async (dy, sec) => scrollToY(await ev('scrollY') + dy, sec)

/** tocca un elemento (espressione JavaScript): lo porta in una zona libera dello schermo, ci va col dito e preme */
const tapEl = async (expr, what, keep = false) => {
  const box = () => ev(`(() => { const el = ${expr}; if (!el) return null; const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()`)
  let b = await box()
  if (!b) throw new Error(`manca ${what}`)
  // sotto l'intestazione e la striscia dei giorni, sopra la barra di navigazione
  if (b.y < 130 || b.y > +vh - 150) { await scrollToY(await ev('scrollY') + b.y - +vh * .42); b = await box() }
  const hit = await ev(`(() => { const el = ${expr}, h = document.elementFromPoint(${b.x}, ${b.y}); return !!h && (el.contains(h) || h.contains(el)) })()`)
  if (!hit || b.y < 0 || b.y > +vh) throw new Error(`"${what}" è coperto o fuori dallo schermo (${Math.round(b.x)}, ${Math.round(b.y)})`)
  // l'inquadratura segue il dito, se il punto da toccare è fuori o troppo vicino al bordo
  const [v0, v1] = visible(), at = b.y / +vh
  const moved = at < v0 + .1 || at > v1 - .1
  if (moved) cam(cams.at(-1).zoom, at)
  const dist = Math.hypot(b.x - fx, b.y - fy), steps = Math.round(FPS * Math.min(.75, .3 + dist / 1100)), [x0, y0] = [fx, fy]
  for (let k = 1; k <= steps; k++) { const e = ease(k / steps); shown = Math.min(1, shown + .15); await finger(x0 + (b.x - x0) * e, y0 + (b.y - y0) * e, 1, shown); await snap(); n++ }
  fx = b.x; fy = b.y
  await hold(moved ? .4 : .12)
  taps.push({ t: now(), x: b.x / +vw, y: at, what })
  for (const s of [.88, .74, .68]) { await finger(fx, fy, s); await snap(); n++ }
  await ev(`(${expr}).click()`)
  for (const s of [.72, .85, .95, 1]) { await finger(fx, fy, s); await snap(); n++ }
  await live(.2)
  // il dito sparisce quando ha finito, per non coprire il testo
  if (!keep) for (shown = .8; shown > -.1; shown -= .2) { await finger(fx, fy, 1, Math.max(0, shown)); await snap(); n++ }
  shown = keep ? 1 : 0
  if (process.env.DEBUG) console.log(now().toFixed(1), what, Math.round(fx), Math.round(fy))
}
const byText = (text, sel) => `[...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.innerText.trim().startsWith(${JSON.stringify(text)}) && x.offsetParent)`
const tap = (text, sel = 'button, a') => tapEl(byText(text, sel), text)
const type = async (label, value) => {
  // scrive cifra per cifra, come una persona (il valore cresce: "2", "24")
  const find = `[...document.querySelectorAll('label')].find((x) => x.innerText.trim().startsWith(${JSON.stringify(label)})).querySelector('input')`
  await tapEl(find, label)
  const str = String(value)
  for (let k = 1; k <= str.length; k++) {
    await ev(`(() => { const i = ${find}; i.focus(); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(i, ${JSON.stringify(str)}.slice(0, ${k})); i.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await hold(.22)
  }
  await ev('document.activeElement.blur()'); await hold(.2)
}
const nameOf = `(li) => li.querySelector('.name').firstChild.textContent`

try {
  await rm(out, { recursive: true, force: true }); await mkdir(out, { recursive: true })
  // stato iniziale "pulito": senza guida aperta né avvisi da chiudere
  await ev(`location.href = ${JSON.stringify(base + '/')}`); await sleep(500)
  await ev(`localStorage.clear(); localStorage.setItem('cc:guida-home', 'false'); localStorage.setItem('cc:nota-scarti-nascosta', 'true');
    localStorage.setItem('cc:vista-giorni', '"tutti"')`)
  await ev('location.reload()'); await sleep(1200)
  // «Sul telefono e senza rete» c'è solo sul sito, non nell'app Android; lo scorrimento lo guida questo script
  await ev(`[...document.querySelectorAll('.guida-btn')].filter((b) => b.innerText.includes('Sul telefono')).forEach((b) => { b.style.display = 'none' })
    const st = document.createElement('style'); st.textContent = '* { scroll-behavior: auto !important } .swipe-area .day { animation-duration: 1s !important }'; document.head.append(st)
    const to = window.scrollTo.bind(window); window.scrollTo = (a, b) => (typeof a === 'object' ? to(a.left ?? scrollX, a.top ?? scrollY) : to(a, b))`)

  scene('home'); cam(1); await finger(fx, fy, 1, 0); await hold(1.6)
  await tap('Crea un menù', 'a')
  scene('crea'); cam(1.4, .3); await hold(.7)
  await type('Partecipanti', 24); await type('di cui vegetariani', 3)
  await tap('Avanti'); await hold(.5); await tap('Avanti'); await hold(1.1)
  await tap('Avanti'); await hold(.4); cam(1.2, .7); await tap('Genera il menù'); await sleep(700); await hold(.5)
  scene('menu'); cam(1.25, .2); await hold(.6); await tap('Salva'); await hold(.4)
  cam(1.35, .5); await scrollToY(await ev(`document.querySelector('.day-strip').getBoundingClientRect().top + scrollY - 70`), 1); await scrollBy(260, 1.1); await hold(.3)
  await tap('Un giorno'); await hold(.5)
  await tapEl(`document.querySelectorAll('.day-strip .day-chip')[1]`, 'giorno 2'); await live(.5); await hold(.7)
  scene('voto'); cam(1.3, .35); await scrollToY(0, .8)
  await tap('Valutazione del menù', 'summary'); await hold(.8)
  // se un criterio ha un consiglio lo si apre, altrimenti si scorre la valutazione
  if (await ev(`!!document.querySelector('.criteri button.lbl')`)) await tapEl(`document.querySelector('.criteri button.lbl')`, 'criterio')
  else await scrollBy(170, 1.2)
  await hold(1.5)
  scene('spesa'); cam(1.4, .45)
  await tap('Spesa totale', 'button[role=tab]'); await hold(.6)
  const total = await ev(`Object.fromEntries([...document.querySelectorAll('.spesa li')].map((li) => [(${nameOf})(li), li.querySelector('.qty').innerText]))`)
  await scrollToY(await ev(`document.querySelector('.spesa').getBoundingClientRect().top + scrollY - 190`), 1); await scrollBy(300, 1.3); await hold(.6)
  // si spuntano voci che servono anche in altri giorni, per vedere quanto manca nella spesa totale
  scene('spunte'); await scrollToY(await ev(`document.querySelector('.tabs').getBoundingClientRect().top + scrollY - 90`), .8)
  await tap('Spesa del giorno', 'button[role=tab]'); await hold(.4)
  await tapEl(`document.querySelectorAll('.day-strip .day-chip')[1]`, 'giorno 2'); await hold(.4)
  const items = await ev(`(() => { const t = ${JSON.stringify(total)}; const all = [...document.querySelectorAll('.spesa .reparto')][0].querySelectorAll('li');
    const list = [...all].map((li) => [(${nameOf})(li), li.querySelector('.qty').innerText]); const part = list.filter(([n, q]) => t[n] !== q && q !== 'q.b.');
    return (part.length >= 2 ? part : list).slice(0, 4).map(([n]) => n) })()`)
  const li = (name) => `[...document.querySelectorAll('.spesa li')].find((li) => (${nameOf})(li) === ${JSON.stringify(name)})`
  await scrollToY(await ev(`${li(items[0])}.getBoundingClientRect().top + scrollY - 300`), .8)
  cam(1.6, .45)
  for (const name of items) { await tapEl(`${li(name)}.querySelector('input')`, name, name !== items.at(-1)); await hold(.12) }
  await hold(.6)
  cam(1.4, .4); await tap('Spesa totale', 'button[role=tab]'); await hold(.3)
  await scrollToY(await ev(`(document.querySelector('.spesa .part') ?? document.querySelector('.spesa li')).closest('li').getBoundingClientRect().top + scrollY - 300`), .9)
  cam(1.65, .45); await hold(2.4)
  scene('ricetta'); cam(1.35, .4)
  await tap('Menù', 'button[role=tab]'); await hold(.4)
  // il primo piatto del pranzo: più rappresentativo della colazione
  await tapEl(`[...document.querySelectorAll('.meal')].find((m) => /pranzo/i.test(m.querySelector('h4')?.innerText ?? ''))?.querySelector('.dish')`, 'primo piatto del pranzo')
  await sleep(300); await hold(1.3); await scrollBy(320, 1.2); await hold(1)
  scene('condividi'); await ev('history.back()'); await sleep(500); await ev('scrollTo(0, 0)'); await hold(.4)
  await tap('Condividi', 'button.tab'); await hold(2)

  await writeFile(join(out, 'timeline.json'), JSON.stringify({ size: [+vw * +scale, +vh * +scale], frames, scenes, cams, taps, end: now() }, null, 1))
  console.log(`${frames.length} fotogrammi, ${scenes.length} scene, ${now().toFixed(1)} s → ${out}`)
} finally {
  browser.close(); chrome.kill(); server.close()
  await rm(profile, { recursive: true, force: true }).catch(() => {})
}
