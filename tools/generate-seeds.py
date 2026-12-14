"""
Generuje dane startowe gry w dwóch językach: src/db/seed.sql (PL) i src/db/seed.en.sql (EN).
Generates the game's seed data in two languages.

Uruchomienie / usage:  python3 tools/generate-seeds.py
Dane są losowane z ustalonym ziarnem, więc wynik jest zawsze ten sam.
"""
import os
import random
random.seed(42)
ingredients = [
 # name, category, unit, price_per_unit (PLN per unit), abv, stock
 ("Biały rum","alkohol","ml",0.12,40,2100),
 ("Ciemny rum","alkohol","ml",0.15,40,900),
 ("Wódka","alkohol","ml",0.10,40,3000),
 ("Gin","alkohol","ml",0.14,40,1800),
 ("Tequila","alkohol","ml",0.16,38,1200),
 ("Triple sec","likier","ml",0.11,30,800),
 ("Campari","likier","ml",0.13,25,700),
 ("Słodki wermut","wino","ml",0.07,15,750),
 ("Aperol","likier","ml",0.09,11,1000),
 ("Prosecco","wino","ml",0.05,11,4500),
 ("Bourbon","alkohol","ml",0.18,40,1000),
 ("Likier kawowy","likier","ml",0.10,20,600),
 ("Sok z limonki","sok","ml",0.03,0,1500),
 ("Sok z cytryny","sok","ml",0.03,0,1200),
 ("Sok żurawinowy","sok","ml",0.02,0,2000),
 ("Sok ananasowy","sok","ml",0.02,0,2000),
 ("Sok pomarańczowy","sok","ml",0.02,0,2500),
 ("Syrop cukrowy","syrop","ml",0.02,0,1500),
 ("Syrop grenadina","syrop","ml",0.03,0,700),
 ("Woda gazowana","napój","ml",0.005,0,10000),
 ("Piwo imbirowe","napój","ml",0.02,0,4000),
 ("Mleczko kokosowe","inne","ml",0.04,0,1000),
 ("Espresso","inne","ml",0.08,0,5000),
 ("Mięta","dodatek","listek",0.10,0,300),
 ("Limonka","dodatek","sztuka",1.20,0,40),
 ("Angostura","dodatek","kropla",0.05,44,500),
 ("Cukier trzcinowy","dodatek","łyżeczka",0.15,0,200),
 ("Truskawki","dodatek","sztuka",0.80,0,60),
 ("Syrop migdałowy","syrop","ml",0.06,0,700),
 ("Syrop z agawy","syrop","ml",0.05,0,600),
]
# name, glass, method, price, is_alcoholic, recipe [(ingredient, amount)]
cocktails = [
 ("Mojito","highball","budowany",28,1,[("Biały rum",50),("Sok z limonki",25),("Syrop cukrowy",20),("Mięta",8),("Woda gazowana",80)]),
 ("Cuba Libre","highball","budowany",24,1,[("Biały rum",50),("Sok z limonki",10),("Woda gazowana",120)]),
 ("Daiquiri","coupe","wstrząsany",26,1,[("Biały rum",60),("Sok z limonki",25),("Syrop cukrowy",15)]),
 ("Piña Colada","hurricane","blendowany",30,1,[("Biały rum",50),("Mleczko kokosowe",40),("Sok ananasowy",90)]),
 ("Cosmopolitan","martini","wstrząsany",29,1,[("Wódka",40),("Triple sec",15),("Sok żurawinowy",30),("Sok z limonki",15)]),
 ("Moscow Mule","kubek miedziany","budowany",27,1,[("Wódka",50),("Sok z limonki",15),("Piwo imbirowe",120)]),
 ("Espresso Martini","martini","wstrząsany",32,1,[("Wódka",50),("Likier kawowy",20),("Espresso",30),("Syrop cukrowy",10)]),
 ("Negroni","old fashioned","mieszany",31,1,[("Gin",30),("Campari",30),("Słodki wermut",30)]),
 ("Gin Fizz","highball","wstrząsany",25,1,[("Gin",50),("Sok z cytryny",25),("Syrop cukrowy",15),("Woda gazowana",60)]),
 ("Margarita","coupe","wstrząsany",29,1,[("Tequila",50),("Triple sec",20),("Sok z limonki",25)]),
 ("Tequila Sunrise","highball","budowany",26,1,[("Tequila",45),("Sok pomarańczowy",120),("Syrop grenadina",15)]),
 ("Aperol Spritz","kieliszek do wina","budowany",28,1,[("Aperol",60),("Prosecco",90),("Woda gazowana",30)]),
 ("Old Fashioned","old fashioned","mieszany",34,1,[("Bourbon",60),("Cukier trzcinowy",1),("Angostura",3)]),
 ("Whiskey Sour","old fashioned","wstrząsany",30,1,[("Bourbon",50),("Sok z cytryny",25),("Syrop cukrowy",20)]),
 ("Virgin Mojito","highball","budowany",18,0,[("Sok z limonki",25),("Syrop cukrowy",20),("Mięta",8),("Woda gazowana",150)]),
 ("Shirley Temple","highball","budowany",16,0,[("Piwo imbirowe",150),("Syrop grenadina",20),("Limonka",1)]),
 ("Virgin Colada","hurricane","blendowany",19,0,[("Mleczko kokosowe",50),("Sok ananasowy",120)]),
 ("Sunset Lemonade","highball","budowany",15,0,[("Sok z cytryny",30),("Sok pomarańczowy",80),("Syrop grenadina",10),("Woda gazowana",60),("Limonka",1)]),
 ("Strawberry Mojito","highball","budowany",30,1,[("Biały rum",50),("Sok z limonki",25),("Syrop cukrowy",15),("Mięta",8),("Truskawki",3),("Woda gazowana",60)]),
 ("Mai Tai","old fashioned","wstrząsany",34,1,[("Biały rum",30),("Ciemny rum",30),("Triple sec",15),("Sok z limonki",25),("Syrop migdałowy",15)]),
 ("Gimlet","coupe","wstrząsany",28,1,[("Gin",60),("Sok z limonki",20),("Syrop cukrowy",15)]),
 # Margarity dla Uli (zadanie 4). Nie ma ich jeszcze w zamówieniach, więc raporty się nie zmieniają.
 ("Strawberry Margarita","coupe","blendowany",31,1,[("Tequila",50),("Triple sec",15),("Sok z limonki",25),("Truskawki",4),("Syrop cukrowy",10)]),
 ("Tommy's Margarita","old fashioned","wstrząsany",30,1,[("Tequila",60),("Sok z limonki",30),("Syrop z agawy",15)]),
]
def q(s): return "'" + s.replace("'","''") + "'"

EN = {
    # składniki / ingredients
    "Biały rum": "White rum", "Ciemny rum": "Dark rum", "Wódka": "Vodka", "Gin": "Gin", "Tequila": "Tequila",
    "Triple sec": "Triple sec", "Campari": "Campari", "Słodki wermut": "Sweet vermouth", "Aperol": "Aperol",
    "Prosecco": "Prosecco", "Bourbon": "Bourbon", "Likier kawowy": "Coffee liqueur", "Sok z limonki": "Lime juice",
    "Sok z cytryny": "Lemon juice", "Sok żurawinowy": "Cranberry juice", "Sok ananasowy": "Pineapple juice",
    "Sok pomarańczowy": "Orange juice", "Syrop cukrowy": "Simple syrup", "Syrop grenadina": "Grenadine",
    "Woda gazowana": "Soda water", "Piwo imbirowe": "Ginger beer", "Mleczko kokosowe": "Coconut cream",
    "Espresso": "Espresso", "Mięta": "Mint", "Limonka": "Lime", "Angostura": "Angostura bitters",
    "Cukier trzcinowy": "Cane sugar", "Truskawki": "Strawberries", "Syrop migdałowy": "Orgeat syrup",
    "Syrop z agawy": "Agave syrup",
    # kategorie / categories
    "alkohol": "spirit", "likier": "liqueur", "wino": "wine", "sok": "juice", "syrop": "syrup", "napój": "mixer",
    "dodatek": "garnish", "inne": "other",
    # jednostki / units
    "ml": "ml", "listek": "leaf", "sztuka": "piece", "kropla": "dash", "łyżeczka": "teaspoon",
    # szkło / glass
    "highball": "highball", "coupe": "coupe", "hurricane": "hurricane", "martini": "martini",
    "kubek miedziany": "copper mug", "old fashioned": "old fashioned", "kieliszek do wina": "wine glass",
    # metoda / method
    "budowany": "built", "wstrząsany": "shaken", "mieszany": "stirred", "blendowany": "blended",
}

SCHEMA = {
"pl": """-- Dane startowe gry SQL Bartender Analyst (PL). Plik generowany przez tools/generate-seeds.py.

CREATE TABLE ingredients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE,      -- nazwa składnika
  category TEXT NOT NULL COLLATE NOCASE,  -- alkohol, likier, wino, sok, syrop, napój, dodatek, inne
  unit TEXT NOT NULL COLLATE NOCASE,      -- jednostka: ml, listek, sztuka, kropla, łyżeczka
  price_per_unit REAL NOT NULL,           -- koszt zakupu jednej jednostki (zł)
  abv REAL NOT NULL,                      -- zawartość alkoholu w %
  stock REAL NOT NULL                     -- stan magazynu w jednostkach
);

CREATE TABLE cocktails (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE,
  glass TEXT NOT NULL COLLATE NOCASE,     -- rodzaj szkła
  method TEXT NOT NULL COLLATE NOCASE,    -- budowany, wstrząsany, mieszany, blendowany
  price REAL NOT NULL,                    -- cena w karcie (zł)
  is_alcoholic INTEGER NOT NULL           -- 1 = z alkoholem, 0 = bezalkoholowy
);

CREATE TABLE recipes (
  cocktail_id INTEGER NOT NULL REFERENCES cocktails(id),
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
  amount REAL NOT NULL,                   -- ilość w jednostce składnika
  PRIMARY KEY (cocktail_id, ingredient_id)
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  ordered_at TEXT NOT NULL COLLATE NOCASE, -- data i godzina 'RRRR-MM-DD GG:MM'
  table_no INTEGER NOT NULL,               -- numer stolika
  guest_name TEXT NOT NULL COLLATE NOCASE,
  tip REAL                                 -- napiwek w zł; NULL = nikt go jeszcze nie wpisał
);

CREATE TABLE order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id),
  cocktail_id INTEGER NOT NULL REFERENCES cocktails(id),
  quantity INTEGER NOT NULL
);
""",
"en": """-- SQL Bartender Analyst seed data (EN). Generated by tools/generate-seeds.py.

CREATE TABLE ingredients (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE,      -- ingredient name
  category TEXT NOT NULL COLLATE NOCASE,  -- spirit, liqueur, wine, juice, syrup, mixer, garnish, other
  unit TEXT NOT NULL COLLATE NOCASE,      -- unit: ml, leaf, piece, dash, teaspoon
  price_per_unit REAL NOT NULL,           -- purchase cost of one unit (PLN)
  abv REAL NOT NULL,                      -- alcohol by volume, %
  stock REAL NOT NULL                     -- units in stock
);

CREATE TABLE cocktails (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL COLLATE NOCASE,
  glass TEXT NOT NULL COLLATE NOCASE,     -- glass type
  method TEXT NOT NULL COLLATE NOCASE,    -- built, shaken, stirred, blended
  price REAL NOT NULL,                    -- menu price (PLN)
  is_alcoholic INTEGER NOT NULL           -- 1 = alcoholic, 0 = alcohol-free
);

CREATE TABLE recipes (
  cocktail_id INTEGER NOT NULL REFERENCES cocktails(id),
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id),
  amount REAL NOT NULL,                   -- amount in the ingredient's unit
  PRIMARY KEY (cocktail_id, ingredient_id)
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  ordered_at TEXT NOT NULL COLLATE NOCASE, -- date and time 'YYYY-MM-DD HH:MM'
  table_no INTEGER NOT NULL,               -- table number
  guest_name TEXT NOT NULL COLLATE NOCASE,
  tip REAL                                 -- tip in PLN; NULL = nobody has entered it yet
);

CREATE TABLE order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id),
  cocktail_id INTEGER NOT NULL REFERENCES cocktails(id),
  quantity INTEGER NOT NULL
);
""",
}

def generate(lang):
    random.seed(42)
    t = (lambda x: EN.get(x, x)) if lang == "en" else (lambda x: x)
    out = [SCHEMA[lang]]
    ing_id = {}
    for i,(n,c,u,p,a,s) in enumerate(ingredients,1):
        ing_id[n]=i
        out.append(f"INSERT INTO ingredients VALUES ({i}, {q(t(n))}, {q(t(c))}, {q(t(u))}, {p}, {a}, {s});")
    out.append("")
    for i,(n,g,m,p,al,_) in enumerate(cocktails,1):
        out.append(f"INSERT INTO cocktails VALUES ({i}, {q(n)}, {q(t(g))}, {q(t(m))}, {p}, {al});")
    out.append("")
    for i,(n,g,m,p,al,r) in enumerate(cocktails,1):
        for ing,amt in r:
            out.append(f"INSERT INTO recipes VALUES ({i}, {ing_id[ing]}, {amt});")
    out.append("")
    names = ["Ania","Bartek","Celina","Darek","Ewa","Filip","Gosia","Hubert","Iza","Jacek","Kasia","Leon","Magda","Nikodem","Ola","Piotr","Róża","Szymon","Tola","Wiktor"]
    weights = [9,5,6,4,6,5,5,4,5,7,4,6,6,3,3,4,2,3]
    oid=0; items=[]
    # Napiwki (dodane później) losuje osobny generator, żeby reszta danych się nie zmieniła.
    # Część jest pusta (NULL, do zadania z IS NULL), a część to wpisane 0 zł.
    tip_rng = random.Random(1337)
    def tip():
        r = tip_rng.random()
        if r < 0.2: return "NULL"
        if r < 0.3: return "0"
        return str(tip_rng.choice([2, 3, 5, 5, 8, 10, 15, 20]))
    for day,n in (("2026-12-11",14),("2026-12-12",22),("2026-12-13",6)):
        times = sorted(random.sample(range(17*60, 24*60), n)) if day!="2026-12-13" else sorted(random.sample(range(16*60, 18*60), n))
        for tm in times:
            oid+=1
            out.append(f"INSERT INTO orders VALUES ({oid}, '{day} {tm//60:02d}:{tm%60:02d}', {random.randint(1,12)}, {q(random.choice(names))}, {tip()});")
            for c in set(random.choices(range(1,len(weights)+1), weights=weights, k=random.randint(1,3))):
                items.append(f"INSERT INTO order_items VALUES ({oid}, {c}, {random.choice([1,1,1,2,2,3])});")
    # Strawberry Mojito (dodany później) trafia do kilku zamówień osobnym generatorem,
    # żeby reszta danych pozostała bez zmian.
    sm_id = cocktails.index(next(c for c in cocktails if c[0] == "Strawberry Mojito")) + 1
    extra = random.Random(2026)
    for order_id in sorted(extra.sample(range(1, oid + 1), 6)):
        items.append(f"INSERT INTO order_items VALUES ({order_id}, {sm_id}, {extra.choice([1,1,2])});")
    mt_id = cocktails.index(next(c for c in cocktails if c[0] == "Mai Tai")) + 1
    extra = random.Random(1944)  # rok narodzin Mai Tai
    for order_id in sorted(extra.sample(range(1, oid + 1), 4)):
        items.append(f"INSERT INTO order_items VALUES ({order_id}, {mt_id}, 1);")
    out.append("")
    out += items
    return "\n".join(out) + "\n"

root = os.path.join(os.path.dirname(__file__), "..", "src", "db")
for lang, fname in (("pl", "seed.sql"), ("en", "seed.en.sql")):
    with open(os.path.join(root, fname), "w", encoding="utf-8") as f:
        f.write(generate(lang))
