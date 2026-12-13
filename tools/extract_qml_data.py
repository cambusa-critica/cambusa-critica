#!/usr/bin/env python3
"""Estrae i dati (ricette, ingredienti, listino, menu modello) dai ListModel QML
della vecchia app Qt e li salva come JSON in data/.

Uso:  python3 tools/extract_qml_data.py [cartella_models] [cartella_output]

Il parser gestisce il sottoinsieme di QML usato nei modelli:
  ListModel { id: x  ListElement { chiave: valore; ... } ... }
dove valore è stringa, numero, booleano o lista [ListElement{...}, ...].
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_MODELS = ROOT / "legacy/qt-app/qml/CambusaCritica/models"
DEFAULT_OUT = ROOT / "data"

TOKEN_RE = re.compile(r"""
    (?P<ws>\s+)
  | (?P<lcomment>//[^\n]*)
  | (?P<bcomment>/\*.*?\*/)
  | (?P<string>"(?:[^"\\]|\\.)*")
  | (?P<number>-?\d+(?:\.\d+)?)
  | (?P<ident>[A-Za-z_][A-Za-z0-9_.]*)
  | (?P<punct>[{}\[\]:;,])
""", re.VERBOSE | re.DOTALL)


def tokenize(text):
    pos = 0
    out = []
    while pos < len(text):
        m = TOKEN_RE.match(text, pos)
        if not m:
            line = text.count("\n", 0, pos) + 1
            raise SyntaxError(f"carattere inatteso {text[pos]!r} alla riga {line}")
        kind = m.lastgroup
        if kind not in ("ws", "lcomment", "bcomment"):
            out.append((kind, m.group()))
        pos = m.end()
    return out


class Parser:
    def __init__(self, tokens):
        self.t = tokens
        self.i = 0

    def peek(self):
        return self.t[self.i] if self.i < len(self.t) else (None, None)

    def take(self, value=None):
        tok = self.peek()
        if value is not None and tok[1] != value:
            raise SyntaxError(f"atteso {value!r}, trovato {tok[1]!r} (token {self.i})")
        self.i += 1
        return tok

    def parse_file(self):
        # salta gli import
        while self.peek()[1] == "import":
            self.take()
            self.take()  # nome modulo
            if self.peek()[0] == "number":
                self.take()
        return self.parse_object()

    def parse_object(self):
        kind, name = self.take()
        if kind != "ident":
            raise SyntaxError(f"atteso nome di tipo, trovato {name!r}")
        self.take("{")
        props, children = {}, []
        while self.peek()[1] != "}":
            k, v = self.peek()
            if v in (";", ","):
                self.take()
                continue
            nxt = self.t[self.i + 1][1]
            if nxt == "{":
                children.append(self.parse_object())
            elif nxt == ":":
                self.take()
                self.take(":")
                props[v] = self.parse_value()
            else:
                raise SyntaxError(f"membro inatteso {v!r} seguito da {nxt!r}")
        self.take("}")
        return {"type": name, "props": props, "children": children}

    def parse_value(self):
        kind, v = self.peek()
        if kind == "string":
            self.take()
            return json.loads(v)
        if kind == "number":
            self.take()
            return float(v) if "." in v else int(v)
        if v == "[":
            self.take()
            items = []
            while self.peek()[1] != "]":
                if self.peek()[1] == ",":
                    self.take()
                    continue
                items.append(element_to_dict(self.parse_object()))
            self.take("]")
            return items
        if v in ("true", "false"):
            self.take()
            return v == "true"
        if kind == "ident":  # es. id: primiModel
            self.take()
            return v
        raise SyntaxError(f"valore inatteso {v!r}")


def element_to_dict(obj):
    if obj["type"] != "ListElement":
        raise SyntaxError(f"atteso ListElement, trovato {obj['type']}")
    return obj["props"]


def parse_model(path):
    root = Parser(tokenize(path.read_text(encoding="utf-8"))).parse_file()
    if root["type"] != "ListModel":
        raise SyntaxError(f"{path.name}: radice {root['type']} invece di ListModel")
    return [element_to_dict(c) for c in root["children"]]


# --- normalizzazione per tipo di modello -----------------------------------

RECIPE_MODELS = {
    "Breakfast": "colazione",
    "Primo": "primo",
    "Secondo": "secondo",
    "Contorni": "contorno",
    "FullMeal": "piatto_unico",
    "Frutta": "frutta",
    "Pane": "pane",
    "Snacks": "merenda",
}


def normalize_recipe(e, category):
    mesi = e.get("mesi", [])
    return {
        "name": e["name"],
        "category": category,
        "flags": e.get("flag", "").split(),
        # nella vecchia app: ele 0 = serve elettricità/cucina, route 1 = adatta a uscite/route
        "ele": e.get("ele"),
        "route": e.get("route"),
        "time_min": e.get("time"),
        "calorie": e.get("calorie"),
        # mesi in cui la ricetta è proponibile con ingredienti freschi di stagione
        "months_fresh": [m["ind"] for m in mesi if m.get("fresco") == 1],
        "ingredients": [
            {"name": i["name_ing"], "dose": i["dose"], "unit": i["unit"]}
            for i in e.get("ingredients", [])
            if i.get("name_ing")
        ],
        "recipe": e.get("recipe", ""),
    }


def main():
    models = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_MODELS
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else DEFAULT_OUT
    out.mkdir(parents=True, exist_ok=True)

    recipes = []
    for model, category in RECIPE_MODELS.items():
        items = parse_model(models / f"{model}.qml")
        recipes += [normalize_recipe(e, category) for e in items]

    ingredients = parse_model(models / "Ingredienti.qml")
    listino = parse_model(models / "CCListino.qml")
    menu_templates = parse_model(models / "MenuCC.qml")

    files = {
        "recipes.json": recipes,
        "ingredients.json": ingredients,
        "listino.json": listino,
        "menu_templates.json": menu_templates,
    }
    for name, data in files.items():
        (out / name).write_text(
            json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
        )

    # report di controllo
    print(f"ricette: {len(recipes)}")
    for cat in RECIPE_MODELS.values():
        print(f"  {cat:13s} {sum(r['category'] == cat for r in recipes)}")
    print(f"ingredienti: {len(ingredients)}  listino: {len(listino)}  menu modello: {len(menu_templates)}")

    known = {i["name"].lower() for i in ingredients}
    missing = sorted({
        ing["name"] for r in recipes for ing in r["ingredients"]
        if ing["name"].lower() not in known
    })
    if missing:
        print(f"ATTENZIONE: {len(missing)} ingredienti usati nelle ricette ma assenti da Ingredienti.qml:")
        print("  " + ", ".join(missing))

    names = {r["name"] for r in recipes}
    keys = ["br", "pr1", "pr2", "prc", "pr3", "prf", "prp", "sn",
            "ce1", "ce2", "cec", "ce3", "cef", "cep"]
    unknown = sorted({
        d[k] for m in menu_templates for d in m.get("ricette", [])
        for k in keys if k in d and d[k] not in names
    })
    if unknown:
        print(f"ATTENZIONE: {len(unknown)} piatti nei menu modello non trovati tra le ricette:")
        print("  " + ", ".join(unknown))


if __name__ == "__main__":
    main()
