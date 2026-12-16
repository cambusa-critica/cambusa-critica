"""Icone dell'app dal logo (app/public/icon-512.png: disegno nero su disco giallo con bordo arancione).

Il disegno si stacca dal disco e si rimette più grande:
- icona adattiva di Android: sfondo giallo pieno + disegno grande (Android applica la sua forma);
- icona di Google Play e icone "maskable" della web app: quadrato giallo pieno + disegno grande;
- intestazione e icona normale della web app: disco con il bordo arancione, invariato.
uso (dalla cartella del repo): python3 tools/icone.py
"""
import math
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
YELLOW = (235, 213, 135)
SRC = ROOT / "app/public/icon-512.png"
DRAWING = ROOT / "app/assets/logo-disegno.png"  # il disegno staccato, conservato per rifare le icone


def extract() -> Image.Image:
    """Il disegno nero, con trasparenza al posto del giallo e del bordo arancione."""
    if DRAWING.exists():
        return Image.open(DRAWING).convert("RGBA")
    im = Image.open(SRC).convert("RGBA")
    c = im.width / 2
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    px, po = im.load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            d = math.hypot(x - c, y - c)
            dy = math.dist((r, g, b), YELLOW)
            dark = max(r, g, b) < 130
            if d > 232 or (d > 216 and not dark):  # bordo arancione: resta solo il nero che lo copre
                continue
            alpha = 0 if dy < 14 else 255 if dy > 60 else int((dy - 14) / 46 * 255)
            if alpha:
                po[x, y] = (r, g, b, alpha * a // 255)
    out = out.crop(out.getbbox())
    DRAWING.parent.mkdir(exist_ok=True)
    out.save(DRAWING)
    return out


def flat(size: int, scale: float, drawing: Image.Image, transparent=False) -> Image.Image:
    """Quadrato size×size (giallo o trasparente) con il disegno al centro, alto `scale`×size."""
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0) if transparent else (*YELLOW, 255))
    w, h = drawing.size
    k = scale * size / max(w, h)
    d = drawing.resize((round(w * k), round(h * k)), Image.LANCZOS)
    im.alpha_composite(d, ((size - d.width) // 2, (size - d.height) // 2))
    return im


def main():
    drawing = extract()
    res = ROOT / "app/android/app/src/main/res"
    # icona adattiva: i due livelli PNG coprono l'area visibile (72dp di 108, vedi mipmap-anydpi-v26);
    # la zona sicura è un cerchio di 66dp, cioè il 92% del PNG: il disegno ne occupa circa il 66%
    for dens, n in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
        folder = res / f"mipmap-{dens}"
        flat(n, .66, drawing, transparent=True).save(folder / "ic_launcher_foreground.png")
        Image.new("RGBA", (n, n), (*YELLOW, 255)).save(folder / "ic_launcher_background.png")
        # icone per Android < 8 (non usate: l'app richiede Android 8), tenute coerenti
        disc = Image.open(SRC).convert("RGBA").resize((n, n), Image.LANCZOS)
        disc.save(folder / "ic_launcher.png"); disc.save(folder / "ic_launcher_round.png")
    flat(1024, .66, drawing, transparent=True).save(ROOT / "app/assets/icon-foreground.png")
    Image.new("RGBA", (1024, 1024), (*YELLOW, 255)).save(ROOT / "app/assets/icon-background.png")
    # Google Play: quadrato pieno, Play arrotonda gli angoli da sé
    flat(512, .72, drawing).convert("RGB").save(ROOT / "store/icon-512.png")
    # web app: "maskable" (il sistema taglia un cerchio o un quadrato arrotondato: zona sicura 80%)
    flat(512, .62, drawing).save(ROOT / "app/public/icon-maskable-512.png")
    flat(180, .66, drawing).convert("RGB").save(ROOT / "app/public/apple-touch-icon.png")
    print("icone rigenerate")


if __name__ == "__main__":
    main()
