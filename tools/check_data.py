#!/usr/bin/env python3
"""Controlla la coerenza dei dati in data/. Esce con codice 1 se trova errori.

Uso:  python3 tools/check_data.py
"""
import json
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
SECTIONS = {"Fresco", "Frigo", "Carne-Pesce", "Secco", "Conserve", "Condimenti", "Pane", "Altro"}


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def main():
    ingredients = load("ingredients.json")
    recipes = load("recipes.json")
    templates = load("menu_templates.json")
    slots = load("meal_slots.json")
    errors = []

    def dupes(names):
        seen, out = set(), set()
        for n in names:
            (out if n in seen else seen).add(n)
        return sorted(out)

    for i in ingredients:
        if i.get("sezione") not in SECTIONS:
            errors.append(f"ingrediente '{i['name']}': sezione mancante o non valida ({i.get('sezione')})")
    for d in dupes([i["name"].lower() for i in ingredients]):
        errors.append(f"ingrediente duplicato: {d}")
    for d in dupes([(r["category"], r["name"]) for r in recipes]):
        errors.append(f"ricetta duplicata: {d}")

    known = {i["name"].lower() for i in ingredients}
    weighed = {i["name"].lower() for i in ingredients if i.get("peso_unita")}
    for r in recipes:
        for i in r["ingredients"]:
            if i["name"].lower() not in known:
                errors.append(f"ricetta '{r['name']}': ingrediente '{i['name']}' assente da ingredients.json")
            if not isinstance(i["dose"], (int, float)) or i["dose"] < 0:
                errors.append(f"ricetta '{r['name']}': dose non valida per '{i['name']}'")
            if i["unit"] in ("unità", "spicchio", "bustina") and i["name"].lower() not in weighed:
                errors.append(f"ricetta '{r['name']}': '{i['name']}' è a pezzi ma manca peso_unita in ingredients.json")
        if any(not 1 <= m <= 12 for m in r["months_fresh"]):
            errors.append(f"ricetta '{r['name']}': mese fuori intervallo")

    # ogni piatto di un menu modello va cercato nella categoria del suo pasto
    by_category = {}
    for r in recipes:
        by_category.setdefault(r["category"], set()).add(r["name"])
    for t in templates:
        if len(t.get("ricette", [])) != t["durata"]:
            errors.append(f"menu '{t['nome']}' ({t['branca']}): {len(t['ricette'])} giorni invece di {t['durata']}")
        for day, d in enumerate(t.get("ricette", []), 1):
            for s in slots:
                name = d.get(s["key"], "NIENTE")
                if name not in by_category.get(s["category"], set()):
                    errors.append(f"menu '{t['nome']}' giorno {day} ({s['key']}): '{name}' non è tra le ricette '{s['category']}'")

    to_check = [i["name"] for i in ingredients if "da verificare" in i.get("note", "")]
    used = {i["name"].lower() for r in recipes for i in r["ingredients"]}
    no_source = sorted(i["name"] for i in ingredients
                       if i["name"].lower() in used and not i.get("fonte") and i.get("tipo") is None)

    print(f"{len(recipes)} ricette, {len(ingredients)} ingredienti, {len(templates)} menu modello")
    if to_check:
        print(f"kcal da verificare ({len(to_check)}): {', '.join(to_check)}")
    if no_source:
        print(f"kcal senza fonte CREA ({len(no_source)}): {', '.join(no_source)}")
    if errors:
        print(f"\n{len(errors)} ERRORI:")
        print("\n".join("  - " + e for e in errors))
        sys.exit(1)
    print("OK: nessun errore")


if __name__ == "__main__":
    main()
