"""Prova l'app Android su un emulatore già acceso (la lancia .github/workflows/prova-android.yml).

Controlla quello che nel browser non si può provare: il tasto «indietro» e i link dei menù (codice QR), anche quando
il telefono è lento ad avviare l'app.
uso: python3 tools/prova-android.py app-debug.apk cartella-schermate
"""
import json
import re
import struct
import subprocess
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

APK, USCITA = sys.argv[1], Path(sys.argv[2])
USCITA.mkdir(parents=True, exist_ok=True)
APP = "org.qtproject.example.CambusaCritica"
SCHERMATA = f"{APP}/org.qtproject.example.CambusaCritica.MainActivity"
LINK = "cambusacritica://importa/" + (Path(__file__).parent.parent / "app/src/lib/fixtures/link-4.1.txt").read_text().strip()
errori = []


def adb(*a):
    r = subprocess.run(["adb", *a], capture_output=True)
    if r.returncode:
        raise RuntimeError(f"adb {a}: {(r.stdout + r.stderr).decode('utf8', 'ignore')}")
    return r.stdout


def schermo():
    """Testi sullo schermo (pagina dell'app compresa) con la loro posizione."""
    for _ in range(6):
        out = subprocess.run(["adb", "exec-out", "uiautomator", "dump", "/dev/tty"], capture_output=True).stdout.decode("utf8", "ignore")
        if "<hierarchy" in out:
            radice = ET.fromstring(out[out.index("<?xml"):out.index("</hierarchy>") + 12])
            return [((n.get("text") or n.get("content-desc") or ""), [int(x) for x in re.findall(r"\d+", n.get("bounds"))]) for n in radice.iter("node")]
        time.sleep(1)
    raise RuntimeError("schermo non leggibile")


def aspetta(testo, sec=25, esatto=False):
    fine = time.time() + sec
    while time.time() < fine:
        for t, b in schermo():
            if (testo == t.strip() if esatto else testo in t) and b[2] > b[0] and b[3] > b[1]:
                return b
        time.sleep(.5)
    return None


def foto(nome):
    (USCITA / f"{nome}.png").write_bytes(adb("exec-out", "screencap", "-p"))


def controlla(ok, cosa):
    print("ok  " if ok else "NO  ", cosa, flush=True)
    if not ok:
        errori.append(cosa)
        foto(f"errore-{len(errori)}")


def tocca(testo, esatto=False):
    b = aspetta(testo, esatto=esatto)
    if not b:
        controlla(False, f"manca «{testo}»")
        return
    adb("shell", "input", "tap", str((b[0] + b[2]) // 2), str((b[1] + b[3]) // 2))
    time.sleep(1.5)


def indietro():
    adb("shell", "input", "keyevent", "BACK")
    time.sleep(2)


def davanti():
    return APP in adb("shell", "dumpsys activity activities | grep -m1 -E 'ResumedActivity'").decode()


def avvia():
    adb("shell", "am", "start", "-W", "-a", "android.intent.action.MAIN", "-c", "android.intent.category.LAUNCHER", "-n", SCHERMATA)


def apri_link():
    adb("shell", "am", "start", "-W", "-a", "android.intent.action.VIEW", "-d", LINK, "-n", SCHERMATA)


def chiudi():
    adb("shell", "am", "force-stop", APP)
    time.sleep(1)


def togli_ascoltatori():
    """Toglie gli ascoltatori come fa Capacitor quando la pagina comincia a caricarsi tardi (si può solo nell'APK di prova)."""
    pid = adb("shell", "pidof", APP).decode().split()[0]
    adb("forward", "tcp:9333", f"localabstract:webview_devtools_remote_{pid}")
    pagine = json.load(urllib.request.urlopen("http://127.0.0.1:9333/json", timeout=10))
    ws = next(p["webSocketDebuggerUrl"] for p in pagine if p["type"] == "page")
    js = """const ws = new WebSocket(process.argv[1])
      ws.onopen = () => ws.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params: { awaitPromise: true,
        expression: "Capacitor.Plugins.App.removeAllListeners().then(() => 'tolti')" } }))
      ws.onmessage = (m) => { console.log(m.data); process.exit() }
      ws.onerror = (e) => { console.log('errore', e.message); process.exit(1) }"""
    out = subprocess.run(["node", "-e", js, ws], capture_output=True, timeout=30).stdout.decode()
    if '"tolti"' not in out:
        raise RuntimeError(f"ascoltatori non tolti: {out}")


def barra_leggibile():
    """Nella barra di stato le scritte devono staccare dallo sfondo."""
    d = adb("exec-out", "screencap")
    w, h = struct.unpack("<II", d[:8])
    inizio = len(d) - w * h * 4
    luce = [sum(d[i:i + 3]) / 3 for y in range(30, 110, 2) for i in range(inizio + y * w * 4, inizio + (y + 1) * w * 4, 12)]
    controlla(max(luce) - min(luce) > 110, f"ora e batteria si leggono (contrasto {max(luce) - min(luce):.0f})")


def sfondo():
    """Luminosità del bordo sinistro della pagina, sotto la testata: lì non ci sono testi."""
    d = adb("exec-out", "screencap")
    w, h = struct.unpack("<II", d[:8])
    i = len(d) - w * h * 4 + (h // 3 * w + 4) * 4
    return sum(d[i:i + 3]) / 3


adb("install", "-r", APK)
adb("shell", "pm", "clear", APP)
time.sleep(8)  # Android finisce di cancellare i dati in ritardo e chiuderebbe l'app appena avviata
avvia()
controlla(bool(aspetta("Ricette", 60)), "l'app si apre")
time.sleep(5)  # al primo avvio l'emulatore ridisegna tardi le barre
foto("1-inizio")
barra_leggibile()

# avvii a freddo con il processore occupato, come su un telefono lento; nessun tocco prima di «indietro»
for giro in range(1, 7):
    chiudi()
    carico = [subprocess.Popen(["adb", "shell", "timeout 12 sh -c 'while :; do :; done'"]) for _ in range(giro)]
    avvia()
    for p in carico:
        p.wait()
    aspetta("Ricette", 40)
    time.sleep(3)
    if giro % 2:
        indietro()
        controlla(not davanti(), f"avvio lento {giro}: «indietro» dalla prima schermata chiude l'app")
    else:
        apri_link()
        controlla(bool(aspetta("Importa questo menù", 10)), f"avvio lento {giro}: il link di un menù si apre con l'app già avviata")

# il caso peggiore, provocato apposta: gli ascoltatori spariscono dopo l'avvio
for cosa in ("indietro", "link"):
    chiudi()
    avvia()
    aspetta("Ricette", 40)
    time.sleep(6)
    togli_ascoltatori()
    tocca("Come funziona")
    if cosa == "indietro":
        indietro()
        controlla(not davanti(), "ascoltatori persi: dopo un tocco «indietro» chiude l'app")
    else:
        apri_link()
        controlla(bool(aspetta("Importa questo menù", 10)), "ascoltatori persi: dopo un tocco il link di un menù si apre")

chiudi()
avvia()
aspetta("Ricette", 40)
apri_link()
controlla(bool(aspetta("Importa questo menù")), "il link di un menù si apre con l'app già avviata")
foto("2-importa")
tocca("Salva nei miei menù")
tocca("Condividi")
controlla(bool(aspetta("Copia il testo")), "si apre il menù Condividi")
foto("3-condividi")
indietro()
controlla(davanti() and not aspetta("Copia il testo", 2) and bool(aspetta("Condividi", 5)), "«indietro» chiude Condividi e resta sul menù")
tocca("Ricette", esatto=True)
controlla(bool(aspetta("Scrivi una ricetta tua", 8)), "si passa alle ricette")
indietro()
controlla(davanti() and bool(aspetta("Condividi", 5)), "«indietro» torna di una pagina sola")

chiudi()
apri_link()
controlla(bool(aspetta("Importa questo menù", 40)), "il link di un menù avvia l'app e si apre")
tocca("Ricette", esatto=True)
time.sleep(6)
controlla(not aspetta("Importa questo menù", 2), "lo stesso link non si apre una seconda volta")
foto("4-ricette")

# con il telefono in tema scuro l'app resta chiara, com'è di partenza, e la barra leggibile
adb("shell", "cmd", "uimode", "night", "yes")
chiudi()
avvia()
controlla(bool(aspetta("Ricette", 40)), "si apre anche con il telefono in tema scuro")
time.sleep(4)
foto("5-telefono-scuro")
barra_leggibile()
controlla(sfondo() > 180, "con il telefono in tema scuro l'app resta chiara")
# tema scuro: la scelta vale subito e le barre restano leggibili
tocca("Info")
tocca("Scuro", esatto=True)
time.sleep(2)
foto("6-scelta-scuro")
barra_leggibile()
controlla(sfondo() < 60, "in Info si può scegliere il tema scuro")
chiudi()
avvia()
aspetta("Ricette", 40)
time.sleep(4)
foto("7-scuro-riaperta")
barra_leggibile()
controlla(sfondo() < 60, "la scelta resta alla riapertura")
adb("shell", "cmd", "uimode", "night", "no")

registro = adb("logcat", "-d").decode("utf8", "ignore")
(USCITA / "registro.txt").write_text(registro)
controlla(f"Process: {APP}" not in registro, "l'app non si è mai chiusa per un errore")
print("Tutto a posto" if not errori else f"{len(errori)} problemi")
sys.exit(bool(errori))
