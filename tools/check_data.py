#!/usr/bin/env python3
"""Controlla la coerenza dei dati in data/. Esce con codice 1 se trova errori.

Uso:  python3 tools/check_data.py
"""
import json
import sys
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
MENU_KEYS = ["br", "pr1", "pr2", "prc", "pr3", "prf", "prp", "sn",
             "ce1", "ce2", "cec", "ce3", "cef", "cep"]


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def main():
    ingredients = load("ingredients.json")
    recipes = load("recipes.json")
    templates = load("menu_templates.json")
    errors = []

    def dupes(names):
        seen, out = set(), set()
        for n in names:
            (out if n in seen else seen).add(n)
        return sorted(out)

    for d in dupes([i["name"].lower() for i in ingredients]):
        errors.append(f"ingrediente duplicato: {d}")
    for d in dupes([(r["category"], r["name"]) for r in recipes]):
        errors.append(f"ricetta duplicata: {d}")

    known = {i["name"].lower() for i in ingredients}
    for r in recipes:
        for i in r["ingredients"]:
            if i["name"].lower() not in known:
                errors.append(f"ricetta '{r['name']}': ingrediente '{i['name']}' assente da ingredients.json")
            if not isinstance(i["dose"], (int, float)) or i["dose"] < 0:
                errors.append(f"ricetta '{r['name']}': dose non valida per '{i['name']}'")
        if any(not 1 <= m <= 12 for m in r["months_fresh"]):
            errors.append(f"ricetta '{r['name']}': mese fuori intervallo")

    recipe_names = {r["name"] for r in recipes}
    for t in templates:
        for day, d in enumerate(t.get("ricette", []), 1):
            for k in MENU_KEYS:
                if k in d and d[k] not in recipe_names:
                    errors.append(f"menu '{t['nome']}' giorno {day} ({k}): piatto '{d[k]}' non trovato")

    to_check = [i["name"] for i in ingredients if "da verificare" in i.get("note", "")]

    print(f"{len(recipes)} ricette, {len(ingredients)} ingredienti, {len(templates)} menu modello")
    if to_check:
        print(f"kcal da verificare ({len(to_check)}): {', '.join(to_check)}")
    if errors:
        print(f"\n{len(errors)} ERRORI:")
        print("\n".join("  - " + e for e in errors))
        sys.exit(1)
    print("OK: nessun errore")


if __name__ == "__main__":
    main()
