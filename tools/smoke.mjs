// Prova di fumo: apre l'app compilata in Chrome headless, visita tutte le pagine
// (ogni ricetta e ogni menù modello), crea un menù con vegetariani e celiaci
// e segnala eccezioni JavaScript, errori in console, pagine vuote o che sbordano su telefono.
//
// uso (dalla cartella app, dopo `npm run build`):
//   node ../tools/smoke.mjs [cartella dist] [base path, es. /cambusa-critica/]
// Serve Node ≥ 22 e Google Chrome (o CHROME=/percorso/del/browser).
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { readFile, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, extname, normalize } from 'node:path'

const dist = process.argv[2] ?? 'dist'
const basePath = (process.argv[3] ?? '/').replace(/\/?$/, '/')
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2' }

// --- server statico minimale ---
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (p.startsWith(basePath)) p = '/' + p.slice(basePath.length)
  if (p.endsWith('/')) p += 'index.html'
  try {
    const body = await readFile(join(dist, normalize(p)))
    res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }).end(body)
  } catch { res.writeHead(404).end() }
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}${basePath}#`

// --- Chrome headless via DevTools protocol ---
const profile = await mkdtemp(join(tmpdir(), 'cc-smoke-'))
const chrome = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--disable-gpu', '--no-sandbox',
  '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--window-size=1200,900', 'about:blank'],
{ stdio: ['ignore', 'ignore', 'pipe'] })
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
const errors = []
let where = ''
browser.addEventListener('message', (e) => {
  const m = JSON.parse(e.data)
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); return }
  if (m.method === 'Runtime.exceptionThrown') errors.push(`${where}: eccezione ${m.params.exceptionDetails.exception?.description?.split('\n')[0] ?? m.params.exceptionDetails.text}`)
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning'))
    errors.push(`${where}: console.${m.params.type} ${m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)}`)
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(`${where}: ${m.params.entry.text} ${m.params.entry.url ?? ''}`)
})
const send = (method, params = {}, sid = sessionId) => new Promise((r) => {
  const i = ++id; pending.set(i, r); browser.send(JSON.stringify({ id: i, method, params, ...(sid ? { sessionId: sid } : {}) }))
})
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' }, null)
sessionId = (await send('Target.attachToTarget', { targetId, flatten: true }, null)).result.sessionId
await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable')
await send('Page.addScriptToEvaluateOnNewDocument', { source: 'window.confirm = () => true; window.alert = () => {}' })

const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.result?.exceptionDetails) errors.push(`${where}: ${r.result.exceptionDetails.exception?.description?.split('\n')[0] ?? r.result.exceptionDetails.text}`)
  return r.result?.result?.value
}
let visited = 0
async function visit(path, wait = 300) {
  where = path
  await ev(`location.href = ${JSON.stringify(base + path)}`)
  await sleep(wait)
  visited++
  const len = await ev(`document.querySelector('#root')?.innerText.length ?? 0`)
  const h1 = await ev(`document.querySelector('h1')?.innerText ?? ''`)
  if (!len || len < 40) errors.push(`${path}: pagina vuota`)
  if (/non trovat|in arrivo/i.test(h1)) errors.push(`${path}: "${h1}"`)
}
const click = (text, sel = 'button') => ev(`(() => {
  const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find(x => x.innerText.trim().startsWith(${JSON.stringify(text)}));
  if (!b) throw new Error('manca il pulsante "' + ${JSON.stringify(text)} + '"'); b.click(); return true })()`)
const setInput = (labelText, value) => ev(`(() => {
  const l = [...document.querySelectorAll('label')].find(x => x.innerText.toLowerCase().includes(${JSON.stringify(labelText)}));
  if (!l) throw new Error('manca il campo "' + ${JSON.stringify(labelText)} + '"');
  const i = l.querySelector('input') ?? document.getElementById(l.htmlFor);
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(String(value))});
  i.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
// un elemento dell'intestazione di un giorno (titolo, kcal, Rigenera) che esce dalla sua scheda
const dayOverflow = `[...document.querySelectorAll('.day')].some(d => { const r = d.getBoundingClientRect().right;
  return [...d.querySelectorAll('.day-head *')].some(c => c.getBoundingClientRect().right > r + 1) })`
// testi con contrasto sotto 4,5:1 (3:1 se grandi), come chiedono le linee guida per l'accessibilità
const LOW_CONTRAST = `(() => {
  const rgba = (c) => { const m = c.match(/[\\d.]+/g).map(Number); return m.length < 4 ? [...m, 1] : m }
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3]))
  const lum = (c) => { const [r, g, b] = c.map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b }
  const back = (e) => { const all = []; for (; e; e = e.parentElement) { const b = rgba(getComputedStyle(e).backgroundColor); all.push(b); if (b[3] === 1) break }
    return all.reverse().reduce((under, b) => over(b, under), [255, 255, 255]) }
  const low = new Set(), walk = document.createTreeWalker(document.getElementById('root'), 4)
  while (walk.nextNode()) {
    const text = walk.currentNode.textContent.trim(), e = walk.currentNode.parentElement
    if (!text || !e.getClientRects().length || e.closest(':disabled, option, .sr-only, [aria-hidden=true], .kcal-icon')) continue
    let opacity = 1; for (let x = e; x; x = x.parentElement) opacity *= getComputedStyle(x).opacity
    const s = getComputedStyle(e), b = back(e), fg = rgba(s.color); fg[3] *= opacity
    const [x, y] = [lum(over(fg, b)), lum(b)].sort((p, q) => q - p), ratio = (x + .05) / (y + .05), size = parseFloat(s.fontSize)
    if (ratio < (size >= 24 || (size >= 18.6 && s.fontWeight >= 700) ? 3 : 4.45)) low.add((e.className || e.tagName) + ' «' + text.slice(0, 25) + '» ' + ratio.toFixed(2))
  }
  return [...low].slice(0, 6).join('; ') })()`
async function contrasti(dove) {
  for (const tema of ['scuro', 'chiaro']) {
    await ev(`document.documentElement.dataset.tema = '${tema}'`); await sleep(60)
    const low = await ev(LOW_CONTRAST)
    if (low) errors.push(`${dove} (tema ${tema}): testo poco leggibile: ${low}`)
  }
}
const hrefs = (part) => ev(`[...new Set([...document.querySelectorAll('a[href*="${part}"]')].map(a => a.getAttribute('href').replace(/^.*#/, '')))]`)

try {
  await send('Page.navigate', { url: base + '/' }); await sleep(1000)

  for (const p of ['/', '/crea', '/menu', '/modelli', '/ricette', '/proponi', '/scrivi', '/strumenti', '/strumenti/stagione',
    '/strumenti/mangiare-sano', '/strumenti/spesa-critica', '/info']) await visit(p)

  // menù che arrivano con la home già aperta (importazione dalla 3.1 al primo avvio): si vedono subito
  where = '/ [importazione 3.1]'; await visit('/')
  const esempio = (await readFile(new URL('../app/src/lib/fixtures/miei-menu-4.0.json', import.meta.url), 'utf8'))
  await ev(`(() => { const m = ${esempio}[0]; m.name = 'Menù importato (versione 3.1)';
    localStorage.setItem('cc:miei-menu', JSON.stringify([m])); window.dispatchEvent(new Event('cc:menus-changed')) })()`)
  await sleep(200)
  if (!(await ev(`document.body.innerText.includes('Menù importato (versione 3.1)')`))) errors.push(`${where}: la home non mostra i menù appena importati`)
  await ev(`localStorage.removeItem('cc:miei-menu')`)

  await visit('/ricette')
  const recipes = await hrefs('/ricette/')
  for (const r of recipes) await visit(r, 120)

  await visit('/modelli')
  const models = await hrefs('/modelli/')
  for (const m of models) {
    await visit(m, 350)
    for (const t of ['Spesa totale', 'Spesa del giorno', 'Menù']) { where = `${m} [${t}]`; await click(t, 'button[role=tab]'); await sleep(150) }
    where = `${m} [prezzi]`; await click('Spesa totale', 'button[role=tab]'); await sleep(100)
    await click('Modifica prezzi'); await sleep(100); await click('Fine'); await sleep(100)
    where = `${m} [condividi]`; await click('Condividi'); await sleep(100)
  }

  // spunte della spesa: separate tra un giorno e l'altro, collegate alla spesa totale
  where = `${models[0]} [spunte]`; await visit(models[0], 350)
  const spunte = `document.querySelectorAll('.spesa input[type=checkbox]:checked').length`
  const giorno = (d) => ev(`document.querySelectorAll('.day-strip .day-chip')[${d}].click()`)
  await click('Spesa del giorno', 'button[role=tab]'); await sleep(150); await giorno(1); await sleep(150)
  await ev(`document.querySelector('.spesa input[type=checkbox]').click()`); await sleep(100)
  if (await ev(spunte) !== 1) errors.push(`${where}: la spunta non resta`)
  await giorno(2); await sleep(150)
  if (await ev(spunte) !== 0) errors.push(`${where}: le spunte del giorno 2 compaiono nel giorno 3`)
  await click('Spesa totale', 'button[role=tab]'); await sleep(150)
  const inParte = `[...document.querySelectorAll('.spesa input[type=checkbox]')].filter((x) => x.indeterminate).length`
  if (await ev(spunte) + await ev(inParte) !== 1) errors.push(`${where}: quello preso nel giorno 2 non risulta nella spesa totale`)
  if (await ev(inParte) !== await ev(`document.querySelectorAll('.spesa .part').length`)) errors.push(`${where}: manca la quantità già presa`)
  await click('Spesa del giorno', 'button[role=tab]'); await sleep(150); await giorno(1); await sleep(150)
  if (await ev(spunte) !== 1) errors.push(`${where}: le spunte del giorno 2 si sono perse`)
  await click('Spesa totale', 'button[role=tab]'); await sleep(150)
  await ev(`document.querySelectorAll('.spesa input[type=checkbox]:not(:checked)').forEach((x) => x.click())`); await sleep(200)
  await click('Spesa del giorno', 'button[role=tab]'); await sleep(150); await giorno(2); await sleep(150)
  if (await ev(`document.querySelectorAll('.spesa li:not(.done)').length`) !== 0) errors.push(`${where}: la spesa totale presa non vale per il giorno 3`)

  // le spunte salvate fino alla 4.0.2 (una lista per giorno e una totale) restano valide
  where = `${models[1]} [spunte 4.0.2]`; await visit(models[0], 200)
  const modello = `modello-${models[1].split('/').pop()}`
  await ev(`(() => { localStorage.removeItem('cc:spesa-presa-${modello}'); localStorage.setItem('cc:spunte-${modello}-tot', JSON.stringify({ 'olio evo|ml': true })) })()`)
  await visit(models[1], 350); await click('Spesa totale', 'button[role=tab]'); await sleep(150)
  if (await ev(spunte) !== 1) errors.push(`${where}: la spunta della versione precedente si è persa`)

  // valutazione → «Mostra nel menù»: piatti evidenziati e giorni segnati; «Chiudi» toglie tutto
  where = '/modelli/campo-estivo-segrate-s-bovio-lc [mostra nel menù]'; await visit('/modelli/campo-estivo-segrate-s-bovio-lc', 400)
  if (await ev(`!!document.querySelector('details[open]') || !!document.querySelector('.branche')`)) errors.push(`${where}: il modello deve aprirsi sul menù, con la valutazione chiusa e senza il gruppo`)
  await click('Spesa totale', 'button[role=tab]'); await sleep(150)
  await ev(`document.querySelector('.gruppo').parentElement.open = true`); await setInput('partecipanti', 33); await sleep(200)
  if (!(await ev(`document.querySelector('.spesa-head').innerText.includes('33 persone')`))) errors.push(`${where}: cambiando le persone la spesa non si aggiorna`)
  await click('Menù', 'button[role=tab]'); await sleep(150)
  await ev(`document.querySelector('.valutazione').closest('details').open = true`); await sleep(100)
  await ev(`[...document.querySelectorAll('.criteri button.lbl')].find(b => b.innerText.includes('Carne rossa')).click()`); await sleep(150)
  await click('Mostra nel menù'); await sleep(500)
  if (!(await ev(`document.querySelectorAll('.dishes li.evid').length > 0 && document.querySelectorAll('.day-chip.marked').length > 0 && !!document.getElementById('evidenzia')`)))
    errors.push(`${where}: i piatti con carne rossa non sono evidenziati`)
  await click('Chiudi', '#evidenzia button'); await sleep(200)
  if (await ev(`document.querySelectorAll('.dishes li.evid, .day-chip.marked, #evidenzia').length > 0`)) errors.push(`${where}: «Chiudi» non toglie l'evidenziazione`)

  // striscia dei giorni: "Un giorno" mostra una sola scheda, le frecce cambiano giorno, "Tutti" le rimostra
  await visit(models[0], 350); where = `${models[0]} [un giorno]`
  const nDays = await ev(`document.querySelectorAll('.day').length`)
  if (!(await ev(`!!document.querySelector('.day-strip')`))) errors.push(`${where}: manca la striscia dei giorni`)
  await click('Un giorno'); await sleep(200)
  if (await ev(`document.querySelectorAll('.day').length`) !== 1) errors.push(`${where}: con "Un giorno" non si vede una sola scheda`)
  await click('G2 →'); await sleep(200)
  if (!(await ev(`!!document.getElementById('giorno-1')`))) errors.push(`${where}: la freccia non porta al giorno 2`)
  // scorrendo col dito verso sinistra si passa al giorno dopo
  await ev(`(() => { const a = document.querySelector('.swipe-area .day'); const t = (x) => new Touch({ identifier: 1, target: a, clientX: x, clientY: 300 });
    a.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [t(300)], changedTouches: [t(300)] }));
    a.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [t(100)] })) })()`); await sleep(200)
  if (!(await ev(`!!document.getElementById('giorno-2')`))) errors.push(`${where}: scorrere col dito non porta al giorno dopo`)
  await click('Tutti'); await sleep(200)
  if (await ev(`document.querySelectorAll('.day').length`) !== nDays) errors.push(`${where}: con "Tutti" non si vedono tutti i giorni`)

  // crea un menù, aggiunge vegetariani e celiaci, modifica un piatto e controlla che resti salvato
  await visit('/crea')
  where = '/crea'; await click('Genera il menù'); await sleep(700)
  const menu = (await ev('location.hash')).replace(/^#/, ''); where = menu
  if (!menu.startsWith('/menu/')) errors.push(`"Genera il menù" non apre il menù (${menu})`)
  if (await ev(`document.querySelector('.edit-bar')?.innerText.includes('Menù modificato')`)) errors.push(`${menu}: un menù appena creato risulta già modificato`)
  const selects0 = await ev(`document.querySelectorAll('select').length`)
  await setInput('vegetarian', 3); await sleep(250)
  await setInput('celiac', 1); await sleep(250)
  if (!((await ev(`document.querySelectorAll('select').length`)) > selects0)) errors.push(`${menu}: con 3 vegetariani non compaiono le alternative 🌱`)
  for (const t of ['Spesa totale', 'Spesa del giorno', 'Menù']) { where = `${menu} [${t}]`; await click(t, 'button[role=tab]'); await sleep(200) }
  if (!(await ev(`document.body.innerText.includes('🌱')`))) errors.push(`${menu}: nessuna alternativa 🌱 nel menù`)
  await click('Spesa totale', 'button[role=tab]'); await sleep(150)
  if (!(await ev(`/senza glutine/i.test(document.body.innerText)`))) errors.push(`${menu}: con un celiaco la spesa non contiene prodotti senza glutine`)
  const avviso = `/non sono pensati per celiaci/.test(document.body.innerText)`
  if (!(await ev(avviso))) errors.push(`${menu}: con un celiaco manca l'avviso`)
  await click('Menù', 'button[role=tab]'); await sleep(150)
  const changed = await ev(`(() => { const s = document.querySelector('select'); const o = [...s.options].find(o => !o.selected && o.value);
    s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); return o.value })()`)
  await sleep(250)
  await visit(menu, 500)
  if ((await ev(`document.querySelector('select')?.value`)) !== changed) errors.push(`${menu}: la modifica del piatto non resta salvata`)

  // ricetta aperta dal menù: dosi del gruppo del menù e "Torna al menù" nello stesso punto della pagina
  where = `${menu} [ricetta]`
  await setInput('partecipanti', 37); await sleep(200)
  const y = await ev(`(() => { const a = document.querySelectorAll('.days a.go')[6]; a.scrollIntoView(); a.click(); return Math.round(scrollY) })()`)
  await sleep(300)
  if (!(await ev(`location.hash.includes('/ricette/')`))) errors.push(`${where}: ↗ non apre la ricetta`)
  if (!(await ev(`/Ingredienti per \\d+ persone/.test(document.body.innerText)`))) errors.push(`${where}: mancano gli ingredienti`)
  await ev(`document.querySelector('.info-btn')?.click()`); await sleep(100)
  if (!(await ev(`/gruppo di «.*»: 37 /.test(document.body.innerText)`))) errors.push(`${where}: la ricetta non usa il gruppo del menù (37 persone)`)
  await click('← Torna al menù'); await sleep(400)
  if ((await ev('location.hash')).replace(/^#/, '') !== menu) errors.push(`${where}: "Torna al menù" non torna al menù`)
  const y2 = await ev('Math.round(scrollY)')
  if (Math.abs(y2 - y) > 5) errors.push(`${where}: tornando al menù la pagina non è nello stesso punto (${y2} invece di ${y})`)

  // ripetere la colazione del secondo giorno in tutti i giorni
  where = `${menu} [ripeti]`
  await ev(`(() => { const s = document.getElementById('d1-br'); const o = [...s.options].find(o => o.value && o.value !== s.value);
    s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })) })()`); await sleep(200)
  await ev(`document.getElementById('d1-br').closest('.slot-row').querySelector('.repeat button').click()`); await sleep(100)
  await click('In tutti i giorni', '.repeat [role=menuitem]'); await sleep(200)
  const br = await ev(`[...document.querySelectorAll('select[id$="-br"]')].map(s => s.value).slice(1)`)
  if (br.length < 2 || new Set(br).size !== 1) errors.push(`${where}: la colazione non è uguale in tutti i giorni (${br.join(', ')})`)
  if (await ev(`document.getElementById('d0-br')?.value`)) errors.push(`${where}: il primo giorno ha la colazione`)
  // kcal del giorno, nota sugli scarti, peso nella ricetta
  await visit(menu, 400)
  for (const width of [1280, 1000, 800]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(150)
    if (await ev(dayOverflow)) errors.push(`${menu}: a ${width}px qualcosa esce dalla scheda del giorno`)
  }
  await send('Emulation.clearDeviceMetricsOverride')
  if (!(await ev(`/🔥 [\\d.]+ kcal/.test(document.querySelector('.day-kcal')?.innerText ?? '')`))) errors.push(`${menu}: mancano le kcal del giorno`)
  await click('Spesa totale', 'button[role=tab]'); await sleep(150)
  if (!(await ev(`!!document.querySelector('.nota-scarti')`))) errors.push(`${menu}: manca la nota sugli scarti`)
  if (!(await ev(`/peso circa [\\d,]+ (kg|g)/.test(document.body.innerText)`))) errors.push(`${menu}: manca il peso della spesa`)
  await visit(recipes[0])
  if (!(await ev(`(() => { const t = document.querySelector('.stats')?.innerText ?? ''; return /kcal/.test(t) && /kg/.test(t) })()`))) errors.push(`${recipes[0]}: mancano kcal e peso per il gruppo`)
  // consultazione: le dosi si ricalcolano per un altro gruppo
  const ing0 = await ev(`document.querySelector('.ingredients .qty')?.innerText`)
  await click('Ricalcola dosi'); await sleep(150); await setInput('partecipanti', 40); await sleep(250)
  if (await ev(`document.querySelector('.ingredients .qty')?.innerText`) === ing0) errors.push(`${recipes[0]}: «Ricalcola dosi» non cambia le dosi`)
  if (!/Ingredienti per 40 persone/.test(await ev('document.body.innerText'))) errors.push(`${recipes[0]}: dopo «Ricalcola dosi» il titolo non dice 40 persone`)

  // stampa: menù, spesa totale e di ogni giorno
  for (const p of [`${menu}/stampa`, `${models[0]}/stampa`]) {
    await visit(p, 400)
    const h2 = await ev(`[...document.querySelectorAll('.print-doc h2')].map(h => h.innerText).join('|')`)
    if (!/^Menù\|Spesa per \d+ giorni.*\|Spesa di ogni giorno$/.test(h2)) errors.push(`${p}: sezioni di stampa sbagliate (${h2})`)
    if (p.startsWith(menu) && !(await ev(avviso))) errors.push(`${p}: con un celiaco manca l'avviso nella stampa`)
    const n = await ev(`document.querySelectorAll('.pd-giorno').length`)
    if (!(n > 1)) errors.push(`${p}: mancano le spese giornaliere`)
  }
  await visit(menu, 400)
  where = `${menu} [stampa]`; await click('Stampa', 'a.tab'); await sleep(300)
  if (!(await ev(`location.hash.endsWith('/stampa')`))) errors.push(`${where}: "Stampa" non apre la pagina di stampa`)

  // consultazione e modifica: "Salva" toglie le tendine, "Modifica" le rimette, "Annulla modifiche" ripristina
  await visit(menu, 400); where = `${menu} [modifica]`
  if (!(await ev(`!!document.querySelector('.edit-bar')`))) errors.push(`${where}: un menù appena creato non si apre in modifica`)
  await click('Salva'); await sleep(200)
  if (await ev(`document.querySelectorAll('.days select').length`) !== 0 || !(await ev(`!!document.querySelector('.days .dish')`)))
    errors.push(`${where}: dopo "Salva" il menù non è in consultazione`)
  await click('Modifica'); await sleep(200)
  const before = await ev(`document.querySelector('.days select').value`)
  await ev(`(() => { const s = document.querySelector('.days select'); const o = [...s.options].find(o => o.value && o.value !== s.value);
    s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })) })()`); await sleep(200)
  if (!/modificato/.test(await ev(`document.querySelector('.edit-bar').innerText`))) errors.push(`${where}: la barra non dice che il menù è modificato`)
  await click('Annulla'); await sleep(200)
  await click('Modifica'); await sleep(200)
  if (await ev(`document.querySelector('.days select').value`) !== before) errors.push(`${where}: "Annulla modifiche" non ripristina il piatto`)
  await click('Salva'); await sleep(100)

  // proponi: i gruppi alimentari finiscono nel testo della mail
  await visit('/proponi')
  where = '/proponi [gruppi]'; await click('Legumi', 'button.chip'); await sleep(100)
  if (!(await ev(`document.querySelector('button.chip[aria-pressed="true"]')?.innerText === 'Legumi' || [...document.querySelectorAll('button.chip[aria-pressed="true"]')].some(b => b.innerText === 'Legumi')`)))
    errors.push(`${where}: il gruppo "Legumi" non si seleziona`)
  await click('Legumi', 'button.chip')

  // ricetta personale: si scrive, si mette a mano nel menù, entra nella spesa e resta leggibile anche se si elimina
  await visit('/scrivi'); where = '/scrivi'
  const field = (label, value) => ev(`(() => { const i = document.querySelector('[aria-label="${label}"]'); if (!i) throw new Error('manca ${label}');
    i.focus(); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(i), 'value').set.call(i, ${JSON.stringify(value)});
    i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); i.blur(); return true })()`)
  await setInput('nome della ricetta', 'Pasta della prova'); await sleep(80)
  await setInput('dosi per quante', 20); await sleep(80)
  await field('Ingrediente 1', 'Pasta'); await sleep(80); await field('Quantità 1', '2000'); await sleep(80)
  await click('Aggiungi ingrediente'); await sleep(80)
  await field('Ingrediente 2', 'zucchina'); await sleep(120)
  await click('Zucchine'); await sleep(80); await field('Quantità 2', '2000'); await sleep(80)
  await click('Aggiungi alla spesa'); await sleep(80)
  await field('Ingrediente 3', 'Salsa di prova'); await sleep(80); await field('Quantità 3', '300'); await sleep(120)
  if (!(await ev(`/conta come:\\s*verdura/i.test(document.body.innerText)`))) errors.push(`${where}: manca il gruppo ricavato dagli ingredienti`)
  await click('Salva la ricetta'); await sleep(300)
  const mia = (await ev('location.hash')).replace(/^#/, ''); where = mia
  if (!mia.startsWith('/ricette/mia-')) errors.push(`/scrivi: la ricetta non si salva (${mia})`)
  if (!(await ev(`/Allergeni non controllati.*: Salsa di prova/.test(document.body.innerText) && !/non dovrebbero contenere glutine/.test(document.querySelector('.diet-tags').innerText)`))) errors.push(`${where}: manca l'avviso sugli allergeni`)
  await visit('/ricette'); await click('Pasta della prova', '.recipe-list a'); await sleep(200)
  await visit(menu, 400); where = `${menu} [ricetta personale]`; await click('Modifica'); await sleep(250)
  await ev(`(() => { const s = document.getElementById('d1-pr1'); s.value = ${JSON.stringify(mia.split('/').pop())}; s.dispatchEvent(new Event('change', { bubbles: true })) })()`); await sleep(200)
  await click('Salva'); await sleep(200)
  if (!(await ev(`[...document.querySelectorAll('.dish')].some((x) => x.innerText.includes('Pasta della prova') && x.querySelector('.mia-tag'))`))) errors.push(`${where}: non si vede nel menù`)
  await click('Spesa totale', 'button[role=tab]'); await sleep(150)
  if (!(await ev(`document.querySelector('.spesa').innerText.includes('Salsa di prova')`))) errors.push(`${where}: l'aggiunta non è nella spesa`)
  await visit(`${menu}/stampa`, 300)
  if (!(await ev(`/Pasta della prova \\(ricetta personale\\)/.test(document.querySelector('.print-doc').innerText)`))) errors.push(`${where}: non è contrassegnata nella stampa`)
  await visit(mia); await click('Modifica', 'a.mini'); await sleep(200)
  if (!(await ev(`document.querySelector('.proposal select').disabled`))) errors.push(`${where}: la categoria di una ricetta usata si può cambiare`)
  await visit(mia); await click('Proponila'); await sleep(200)
  if ((await ev(`document.querySelector('.proposal input').value`)) !== 'Pasta della prova') errors.push(`${where}: «Proponila» non riempie il modulo`)
  await visit(mia); await click('Elimina'); await sleep(200)
  await visit('/ricette'); if (await ev(`document.body.innerText.includes('Pasta della prova')`)) errors.push(`${where}: eliminata ma ancora in elenco`)
  await visit(menu, 300); if (!(await ev(`document.body.innerText.includes('Pasta della prova')`))) errors.push(`${where}: eliminata, è sparita anche dal menù`)
  await visit(mia); await click('Ripristina'); await sleep(150)

  // filtro «Senza: glutine»: sempre con l'avviso, che porta alle avvertenze complete
  await visit('/ricette'); where = '/ricette [senza glutine]'; await click('glutine', 'button.chip'); await sleep(150)
  if (!(await ev(avviso))) errors.push(`${where}: manca l'avviso`)
  await click('Leggi le avvertenze', 'a'); await sleep(300)
  if (!(await ev(`(() => { const y = document.getElementById('allergie')?.getBoundingClientRect().top; return y > 0 && y < 200 })()`))) errors.push(`${where}: il link non porta alle avvertenze`)
  await visit('/ricette'); if (await ev(`document.querySelector('button.chip[aria-pressed="true"]')?.innerText`)) await click('glutine', 'button.chip')

  await visit('/menu')
  if (!(await ev(`document.querySelectorAll('a[href*="/menu/"]').length`))) errors.push('/menu: il menù creato non è in elenco')

  // passaggio con codice QR: il link, aperto su un altro dispositivo, propone il menù e lo salva solo se lo si chiede
  const piatti = `[...document.querySelectorAll('.days .dish')].map((x) => x.innerText).join('|')`
  const quanti = `JSON.parse(localStorage.getItem('cc:miei-menu')).length`
  await visit(menu, 400); const originali = await ev(piatti)
  await click('Condividi'); await sleep(100); await click('Codice QR', '.share-menu a'); await sleep(500)
  where = `${menu}/passa`
  if (!(await ev(`document.querySelector('svg.qr path')?.getAttribute('d').length > 1000`))) errors.push(`${where}: manca il codice QR`)
  await ev(`Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t) => { window.__link = t } } })`)
  await click('Copia il link'); await sleep(100)
  const ricevuto = (await ev('window.__link') ?? '').split('#')[1] ?? ''
  const primaDi = await ev(quanti)
  await ev(`localStorage.removeItem('cc:mie-ricette')`) // come su un altro dispositivo, che non ha la ricetta personale
  await visit(ricevuto, 400); where = '/importa'
  if (!(await ev(`/Importa questo menù/.test(document.body.innerText) && /Pasta della prova/.test(document.body.innerText)`))) errors.push(`${where}: il link non mostra il menù ricevuto`)
  if (await ev(quanti) !== primaDi) errors.push(`${where}: il menù si salva senza chiederlo`)
  await click('Salva nei miei menù'); await sleep(400)
  if (await ev(quanti) !== primaDi + 1 || await ev(piatti) !== originali) errors.push(`${where}: il menù importato non è uguale all'originale`)
  await visit('/importa/1rovinato'); if (!(await ev(`/incompleto o rovinato/.test(document.body.innerText)`))) errors.push(`${where}: un link rovinato non dà un messaggio`)

  // aspetto: di partenza chiaro anche se il telefono è scuro; la scelta in Info vale subito, resta alla riapertura e «Automatico» segue il telefono
  const temaOra = `document.documentElement.dataset.tema`
  await visit('/info'); where = '/info [aspetto]'
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] })
  await send('Page.reload'); await sleep(900); if (await ev(temaOra) !== 'chiaro') errors.push(`${where}: di partenza non è chiara con il telefono scuro`)
  await click('Scuro', 'button.chip'); if (await ev(temaOra) !== 'scuro') errors.push(`${where}: «Scuro» non cambia l'aspetto`)
  await send('Page.reload'); await sleep(900); if (await ev(temaOra) !== 'scuro') errors.push(`${where}: la scelta non resta`)
  await click('Automatico', 'button.chip')
  for (const [value, atteso] of [['dark', 'scuro'], ['light', 'chiaro']]) {
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }); await sleep(150)
    if (await ev(temaOra) !== atteso) errors.push(`${where}: «Automatico» non segue il telefono (${value})`)
  }

  // telefono: nessuna pagina deve sbordare in larghezza, e i testi devono staccare dallo sfondo nei due temi
  await send('Emulation.setDeviceMetricsOverride', { width: 380, height: 800, deviceScaleFactor: 1, mobile: true })
  for (const p of ['/', '/crea', menu, `${menu}/stampa`, `${menu}/passa`, ricevuto, '/menu', '/ricette', recipes[0], models[0], '/proponi', '/scrivi', mia, mia.replace('/ricette/', '/scrivi/'), '/strumenti', '/strumenti/stagione',
    '/strumenti/mangiare-sano', '/strumenti/spesa-critica', '/modelli', '/info']) {
    await visit(p, 350)
    if (p === menu && await ev(dayOverflow)) errors.push(`${p}: sul telefono qualcosa esce dalla scheda del giorno`)
    const w = await ev(`document.documentElement.scrollWidth`)
    if (w > 381) errors.push(`${p}: sul telefono la pagina è larga ${w}px e sborda`)
    await contrasti(p)
    if (p === menu || p === models[0]) {
      await ev(`document.querySelectorAll('details').forEach((d) => { d.open = true })`); await contrasti(`${p} [valutazione]`)
      await click('Condividi'); await sleep(100); await contrasti(`${p} [condividi]`)
      for (const t of ['Spesa totale', 'Spesa del giorno']) { await click(t, 'button[role=tab]'); await sleep(150); await contrasti(`${p} [${t}]`) }
    }
  }

  // "Crea un menù" a passi, su telefono e computer: una sezione aperta alla volta con il riepilogo delle altre
  for (const width of [380, 1280]) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 800, deviceScaleFactor: 1, mobile: width < 700 })
    await visit('/', 150); where = `/crea (${width}px)`; await visit('/crea', 350)
    if (await ev(`document.querySelectorAll('.passo-riepilogo').length`) !== 3) errors.push(`${where}: non c'è una sola sezione aperta`)
    await click('Avanti'); await sleep(250)
    if (!(await ev(`document.querySelector('.passo.aperto h2')?.innerText.includes('Quando')`))) errors.push(`${where}: "Avanti" non apre la seconda domanda`)
    if (!/persone/.test(await ev(`document.querySelector('.passo-riepilogo')?.innerText ?? ''`))) errors.push(`${where}: manca il riepilogo della prima domanda`)
    await click('1', '.passo-riepilogo'); await sleep(250)
    if (!(await ev(`!!document.querySelector('.passo.aperto input[type=number]')`))) errors.push(`${where}: toccando il riepilogo non si riapre la domanda`)
  }

  console.log(`Pagine visitate: ${visited} (ricette ${recipes.length}, menù modello ${models.length})`)
} catch (e) {
  errors.push(`${where}: ${e.message}`)
} finally {
  browser.close(); chrome.kill(); server.close()
  await rm(profile, { recursive: true, force: true }).catch(() => {})
}
const uniq = [...new Set(errors)]
if (uniq.length) { console.error(`${uniq.length} problemi:\n` + uniq.join('\n')); process.exit(1) }
console.log('Nessun problema trovato')
