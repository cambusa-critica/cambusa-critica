#!/usr/bin/env python3
"""Controlla la coerenza dei dati in data/. Esce con codice 1 se trova errori.

Uso:  python3 tools/check_data.py
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
ALLERGENS = {"glutine", "crostacei", "uova", "pesce", "arachidi", "soia", "latte", "frutta_guscio",
             "sedano", "senape", "sesamo", "solfiti", "lupini", "molluschi"}
SECTIONS = {"Fresco", "Frigo", "Carne-Pesce", "Secco", "Conserve", "Condimenti", "Pane", "Altro"}
# gruppo alimentare degli ingredienti: serve a ricavare i gruppi delle ricette personali (app/src/lib/personali.ts)
GROUPS = {"FRUTTA", "VERDURA", "LEGUMI", "PESCE", "CARNEROSSA", "CARNEBIANCA", "AFFETTATO", "UOVA", "FORMAGGIO", "PATATE", "DESSERT"}
MEAT_FISH = {"PESCE", "CARNEROSSA", "CARNEBIANCA", "AFFETTATO"}


def slug(s):
    """Come slug() in app/src/lib/data.ts: l'id di una ricetta è "categoria--slug(nome)"."""
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return re.sub(r"(^-|-$)", "", re.sub(r"[^a-z0-9]+", "-", s))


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

    by_name = {i["name"].lower(): i for i in ingredients}
    for i in ingredients:
        for a in i.get("allergeni", []):
            if a not in ALLERGENS:
                errors.append(f"ingrediente '{i['name']}': allergene sconosciuto '{a}'")
        alt = i.get("senza_glutine")
        if alt and (alt.lower() not in by_name or "glutine" in by_name[alt.lower()].get("allergeni", [])):
            errors.append(f"ingrediente '{i['name']}': alternativa senza glutine '{alt}' assente o con glutine")
        if alt is None and "glutine" in i.get("allergeni", []):
            errors.append(f"ingrediente '{i['name']}': contiene glutine ma manca senza_glutine")
        # frigo: true = va tenuto in frigo; false = al fresco in dispensa resiste (stagionati, uova, latte a lunga conservazione)
        if i.get("sezione") in ("Frigo", "Carne-Pesce") and not isinstance(i.get("frigo"), bool):
            errors.append(f"ingrediente '{i['name']}': indica se va tenuto in frigo (campo frigo: true o false)")
    # ingredienti completi (hanno il prezzo): sono quelli che si possono scegliere nelle ricette personali, quindi devono
    # avere tutti i dati. Gli altri (residui della 3.1) restano in archivio ma non si possono scegliere.
    for i in ingredients:
        if i.get("tipo") or "prezzo" not in i:
            continue
        name, group = i["name"], i.get("gruppo")
        if not i.get("fonte"):
            errors.append(f"ingrediente '{name}': manca la fonte delle kcal")
        elif not re.match(r"CREA \d{6} – |USDA FDC \d{6} – |calcolo: ", i["fonte"]):
            errors.append(f"ingrediente '{name}': la fonte delle kcal deve essere una voce CREA o USDA con il codice, o un calcolo")
        if i.get("sezione") == "Altro":
            errors.append(f"ingrediente '{name}': manca il reparto della spesa")
        if group is not None and group not in GROUPS:
            errors.append(f"ingrediente '{name}': gruppo sconosciuto '{group}'")
        if (group in MEAT_FISH) != (i.get("vegetariano") is False):
            errors.append(f"ingrediente '{name}': gruppo ({group}) e campo vegetariano non vanno d'accordo")
        for g, allergen in (("PESCE", "pesce"), ("FORMAGGIO", "latte"), ("UOVA", "uova")):
            if group == g and allergen not in i.get("allergeni", []):
                errors.append(f"ingrediente '{name}': gruppo {g} ma manca l'allergene {allergen}")
    # gruppo CEREALI = cereali integrali: ce l'hanno le ricette con almeno 20 g a testa di un ingrediente integrale
    for r in recipes:
        whole = any(i["unit"] == "gr" and i["dose"] >= 20 and by_name.get(i["name"].lower(), {}).get("integrale")
                    for i in r["ingredients"])
        if whole != ("CEREALI" in r["flags"]):
            errors.append(f"ricetta '{r['name']}': il gruppo CEREALI {'manca' if whole else 'va tolto'} (vale solo per gli integrali)")
    for r in recipes:
        if r.get("solo_route") and r["route"] != 1:
            errors.append(f"ricetta '{r['name']}': solo_route ma non adatta alla route")
        if r["auto"] and r["route"] == 1:
            cold = [i["name"] for i in r["ingredients"] if by_name.get(i["name"].lower(), {}).get("frigo")]
            if cold:
                errors.append(f"ricetta '{r['name']}': adatta alla route ma con ingredienti da frigo ({', '.join(cold)})")
    for r in recipes:
        alt = r.get("alternativa_veg")
        if alt:
            alt_r = next((x for x in recipes if x["category"] == r["category"] and x["name"] == alt), None)
            if alt_r is None:
                errors.append(f"ricetta '{r['name']}': alternativa vegetariana '{alt}' non trovata")
            elif any(by_name.get(i["name"].lower(), {}).get("vegetariano") is False for i in alt_r["ingredients"]):
                errors.append(f"ricetta '{r['name']}': l'alternativa '{alt}' non è vegetariana")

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

    # stagionalità: una ricetta non può essere "di stagione" in un mese in cui uno dei suoi ingredienti
    # freschi (quelli con "calendario") non lo è, a meno che la ricetta spieghi come fare (nota_stagione).
    # Aromi come sedano, cipolla, aglio e limone non hanno calendario: non limitano la ricetta.
    # compatibilità con i menù salvati dagli utenti: contengono gli id delle ricette (categoria + nome)
    ids = {f"{r['category']}--{slug(r['name'])}" for r in recipes if r["name"] != "NIENTE"}
    aliases = load("alias-ricette.json")
    for old, new in aliases.items():
        if new not in ids:
            errors.append(f"alias '{old}' → '{new}': la ricetta di destinazione non esiste")
    # menù della 3.1: la posizione di ogni piatto nei suoi elenchi deve portare a una ricetta attuale
    for model, voci in load("legacy-3.1.json").items():
        if model.startswith("_"):
            continue
        for i, v in enumerate(voci):
            if v:
                cat, name = v.split("|", 1)
                rid = f"{cat}--{slug(name)}"
                if rid not in ids and aliases.get(rid) not in ids:
                    errors.append(f"legacy-3.1.json {model}[{i}]: '{v}' non è più una ricetta (aggiorna il nome o aggiungi un alias)")
    published = set(load("ricette-pubblicate.json"))
    for rid in sorted(ids - published):
        errors.append(f"ricetta nuova '{rid}': aggiungila a ricette-pubblicate.json, così resterà protetta")
    for rid in published:
        if rid not in ids and rid not in aliases:
            errors.append(f"ricetta '{rid}' sparita: i menù salvati la usano. Ripristinala o aggiungi in "
                          f"alias-ricette.json il suo nuovo id")

    # le ricette personali degli utenti ricordano gli ingredienti per nome: uno pubblicato non si toglie e non si rinomina
    # senza indicare in alias-ingredienti.json (nome vecchio in minuscolo → nome nuovo) dove trovarlo
    choosable = {i["name"] for i in ingredients if "prezzo" in i or i.get("tipo") == "non_acquistare"}
    ing_aliases = load("alias-ingredienti.json")
    for old, new in ing_aliases.items():
        if new not in choosable:
            errors.append(f"alias-ingredienti.json: '{old}' → '{new}', che non è un ingrediente completo")
    ing_published = set(load("ingredienti-pubblicati.json"))
    for name in sorted(choosable - ing_published):
        errors.append(f"ingrediente nuovo '{name}': aggiungilo a ingredienti-pubblicati.json, così resterà protetto")
    for name in sorted(ing_published - choosable):
        if name.lower() not in ing_aliases:
            errors.append(f"ingrediente '{name}' sparito o incompleto: le ricette personali lo usano. Aggiungi un alias in alias-ingredienti.json")

    calendar = {x["name"]: set(x["mesi"]) for k in ("frutta", "verdura") for x in load("stagionalita.json")[k]}
    for i in ingredients:
        if "calendario" in i and i["calendario"] not in calendar:
            errors.append(f"ingrediente '{i['name']}': voce di calendario '{i['calendario']}' inesistente")
    for r in recipes:
        if r.get("nota_stagione") or "NIENTE" in r["flags"]:
            continue
        for i in r["ingredients"]:
            c = by_name.get(i["name"].lower(), {}).get("calendario")
            off = sorted(set(r["months_fresh"]) - calendar.get(c, set(range(1, 13))))
            if off:
                errors.append(f"ricetta '{r['name']}': di stagione nei mesi {off}, ma '{i['name']}' no")

    # errori già trovati una volta: sale con la virgola persa, legumi secchi senza ammollo (i fagioli rossi poco cotti
    # sono tossici), refusi. Le lenticchie non hanno bisogno dell'ammollo.
    typo = re.compile(r" {2}|\bun p[òó]|\bun po(?!['’a-zà])| [,.;]|[,;][a-z]|[a-zà]\.[A-Z]")
    for r in recipes:
        for i in r["ingredients"]:
            info, name = by_name.get(i["name"].lower(), {}), i["name"].lower()
            if name.startswith("sale") and i["unit"] == "gr" and i["dose"] > 2:
                errors.append(f"ricetta '{r['name']}': {i['dose']} g di sale a testa, il massimo è 2")
            if (info.get("sezione") == "Secco" and info.get("gruppo") == "LEGUMI"
                    and not name.startswith(("farina", "lenticchie")) and not re.search(r"ammoll", r["recipe"].lower())):
                errors.append(f"ricetta '{r['name']}': '{i['name']}' è un legume secco ma il testo non parla di ammollo")
        found = typo.search(r["recipe"])
        if found:
            errors.append(f"ricetta '{r['name']}': refuso vicino a «{r['recipe'][max(0, found.start() - 15):found.end() + 10]}»")

    to_check = [i["name"] for i in ingredients if "da verificare" in i.get("note", "")]
    used = {i["name"].lower() for r in recipes for i in r["ingredients"]}
    no_source = sorted(i["name"] for i in ingredients
                       if i["name"].lower() in used and not i.get("fonte") and i.get("tipo") is None)

    print(f"{len(recipes)} ricette, {len(ingredients)} ingredienti, {len(templates)} menu modello")
    if to_check:
        print(f"kcal da verificare ({len(to_check)}): {', '.join(to_check)}")
    no_price = sorted(i["name"] for i in ingredients
                      if i["name"].lower() in used and "prezzo" not in i and i.get("tipo") is None)
    if no_price:
        print(f"senza prezzo ({len(no_price)}): {', '.join(no_price)}")
    if no_source:
        print(f"kcal senza fonte CREA ({len(no_source)}): {', '.join(no_source)}")
    if errors:
        print(f"\n{len(errors)} ERRORI:")
        print("\n".join("  - " + e for e in errors))
        sys.exit(1)
    print("OK: nessun errore")


if __name__ == "__main__":
    main()
