"""Icone dell'app dal logo vettoriale app/assets/logo.svg (disegno nero su disco giallo con bordo arancione).

- logo con il disco (intestazione, favicon, icona normale della web app, store/logo.png);
- icona adattiva di Android: sfondo giallo pieno + solo il disegno, grande (Android applica la sua forma);
- icona di Google Play e icone "maskable" della web app: quadrato giallo pieno + disegno grande.
Serve ImageMagick (comando `convert`). uso (dalla cartella del repo): python3 tools/icone.py
"""
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SVG = ROOT / "app/assets/logo.svg"
YELLOW = (235, 213, 135)


def render(svg_text: str, size: int) -> Image.Image:
    """Disegna l'SVG ad alta risoluzione e lo riduce a size×size (ritagliato sul contenuto)."""
    with tempfile.TemporaryDirectory() as tmp:
        src, out = Path(tmp, "logo.svg"), Path(tmp, "logo.png")
        src.write_text(svg_text, encoding="utf-8")
        subprocess.run(["convert", "-background", "none", "-density", "600", str(src), "-trim", "+repage", str(out)],
                       check=True)
        im = Image.open(out).convert("RGBA")
    k = size / max(im.size)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)


def square(im: Image.Image, size: int, bg=None) -> Image.Image:
    """`im` al centro di un quadrato size×size, trasparente o con lo sfondo `bg`."""
    out = Image.new("RGBA", (size, size), (*bg, 255) if bg else (0, 0, 0, 0))
    out.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    return out


def main():
    full = SVG.read_text(encoding="utf-8")
    drawing_only = re.sub(r'\s*<circle id="disco"[^>]*/>', "", full)

    def disc(n):
        return square(render(full, n), n)

    def flat(n, scale, bg=YELLOW):
        return square(render(drawing_only, round(n * scale)), n, bg)

    pub = ROOT / "app/public"
    for n in (64, 192, 512):
        disc(n).save(pub / f"icon-{n}.png")
    disc(512).save(ROOT / "store/logo.png")
    # web app "maskable": il sistema taglia un cerchio o un quadrato arrotondato (zona sicura 80%)
    flat(512, .62).save(pub / "icon-maskable-512.png")
    flat(180, .66).convert("RGB").save(pub / "apple-touch-icon.png")
    # Google Play: quadrato pieno, Play arrotonda gli angoli da sé
    flat(512, .72).convert("RGB").save(ROOT / "store/icon-512.png")

    # icona adattiva: i due livelli PNG coprono l'area visibile (72dp di 108, vedi mipmap-anydpi-v26);
    # la zona sicura è un cerchio di 66dp, cioè il 92% del PNG: il disegno ne occupa circa il 66%
    res = ROOT / "app/android/app/src/main/res"
    for dens, n in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
        folder = res / f"mipmap-{dens}"
        flat(n, .66, bg=None).save(folder / "ic_launcher_foreground.png")
        Image.new("RGBA", (n, n), (*YELLOW, 255)).save(folder / "ic_launcher_background.png")
        # icone per Android < 8 (non usate: l'app richiede Android 8), tenute coerenti
        disc(n).save(folder / "ic_launcher.png")
        disc(n).save(folder / "ic_launcher_round.png")
    assets = ROOT / "app/assets"
    flat(1024, .66, bg=None).save(assets / "icon-foreground.png")
    Image.new("RGBA", (1024, 1024), (*YELLOW, 255)).save(assets / "icon-background.png")
    disc(1024).save(assets / "icon-only.png")
    # schermate di avvio: il logo al centro, grande quanto prima, sullo sfondo crema dell'app
    for f in [assets / "splash.png", assets / "splash-dark.png", *sorted(res.glob("drawable*/splash.png"))]:
        old = Image.open(f).convert("RGB")
        bg = old.getpixel((0, 0))
        box = ImageChops.difference(old, Image.new("RGB", old.size, bg)).getbbox()
        n = (box[2] - box[0]) if box else min(old.size) // 3
        out = Image.new("RGBA", old.size, (*bg, 255))
        out.alpha_composite(disc(n), ((old.width - n) // 2, (old.height - n) // 2))
        out.convert("RGB").save(f)
    print("icone rigenerate da", SVG.relative_to(ROOT))


if __name__ == "__main__":
    main()
