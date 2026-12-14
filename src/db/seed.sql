-- Dane startowe gry SQL Bartender Analyst (PL). Plik generowany przez tools/generate-seeds.py.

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

INSERT INTO ingredients VALUES (1, 'Biały rum', 'alkohol', 'ml', 0.12, 40, 2100);
INSERT INTO ingredients VALUES (2, 'Ciemny rum', 'alkohol', 'ml', 0.15, 40, 900);
INSERT INTO ingredients VALUES (3, 'Wódka', 'alkohol', 'ml', 0.1, 40, 3000);
INSERT INTO ingredients VALUES (4, 'Gin', 'alkohol', 'ml', 0.14, 40, 1800);
INSERT INTO ingredients VALUES (5, 'Tequila', 'alkohol', 'ml', 0.16, 38, 1200);
INSERT INTO ingredients VALUES (6, 'Triple sec', 'likier', 'ml', 0.11, 30, 800);
INSERT INTO ingredients VALUES (7, 'Campari', 'likier', 'ml', 0.13, 25, 700);
INSERT INTO ingredients VALUES (8, 'Słodki wermut', 'wino', 'ml', 0.07, 15, 750);
INSERT INTO ingredients VALUES (9, 'Aperol', 'likier', 'ml', 0.09, 11, 1000);
INSERT INTO ingredients VALUES (10, 'Prosecco', 'wino', 'ml', 0.05, 11, 4500);
INSERT INTO ingredients VALUES (11, 'Bourbon', 'alkohol', 'ml', 0.18, 40, 1000);
INSERT INTO ingredients VALUES (12, 'Likier kawowy', 'likier', 'ml', 0.1, 20, 600);
INSERT INTO ingredients VALUES (13, 'Sok z limonki', 'sok', 'ml', 0.03, 0, 1500);
INSERT INTO ingredients VALUES (14, 'Sok z cytryny', 'sok', 'ml', 0.03, 0, 1200);
INSERT INTO ingredients VALUES (15, 'Sok żurawinowy', 'sok', 'ml', 0.02, 0, 2000);
INSERT INTO ingredients VALUES (16, 'Sok ananasowy', 'sok', 'ml', 0.02, 0, 2000);
INSERT INTO ingredients VALUES (17, 'Sok pomarańczowy', 'sok', 'ml', 0.02, 0, 2500);
INSERT INTO ingredients VALUES (18, 'Syrop cukrowy', 'syrop', 'ml', 0.02, 0, 1500);
INSERT INTO ingredients VALUES (19, 'Syrop grenadina', 'syrop', 'ml', 0.03, 0, 700);
INSERT INTO ingredients VALUES (20, 'Woda gazowana', 'napój', 'ml', 0.005, 0, 10000);
INSERT INTO ingredients VALUES (21, 'Piwo imbirowe', 'napój', 'ml', 0.02, 0, 4000);
INSERT INTO ingredients VALUES (22, 'Mleczko kokosowe', 'inne', 'ml', 0.04, 0, 1000);
INSERT INTO ingredients VALUES (23, 'Espresso', 'inne', 'ml', 0.08, 0, 5000);
INSERT INTO ingredients VALUES (24, 'Mięta', 'dodatek', 'listek', 0.1, 0, 300);
INSERT INTO ingredients VALUES (25, 'Limonka', 'dodatek', 'sztuka', 1.2, 0, 40);
INSERT INTO ingredients VALUES (26, 'Angostura', 'dodatek', 'kropla', 0.05, 44, 500);
INSERT INTO ingredients VALUES (27, 'Cukier trzcinowy', 'dodatek', 'łyżeczka', 0.15, 0, 200);
INSERT INTO ingredients VALUES (28, 'Truskawki', 'dodatek', 'sztuka', 0.8, 0, 60);
INSERT INTO ingredients VALUES (29, 'Syrop migdałowy', 'syrop', 'ml', 0.06, 0, 700);
INSERT INTO ingredients VALUES (30, 'Syrop z agawy', 'syrop', 'ml', 0.05, 0, 600);

INSERT INTO cocktails VALUES (1, 'Mojito', 'highball', 'budowany', 28, 1);
INSERT INTO cocktails VALUES (2, 'Cuba Libre', 'highball', 'budowany', 24, 1);
INSERT INTO cocktails VALUES (3, 'Daiquiri', 'coupe', 'wstrząsany', 26, 1);
INSERT INTO cocktails VALUES (4, 'Piña Colada', 'hurricane', 'blendowany', 30, 1);
INSERT INTO cocktails VALUES (5, 'Cosmopolitan', 'martini', 'wstrząsany', 29, 1);
INSERT INTO cocktails VALUES (6, 'Moscow Mule', 'kubek miedziany', 'budowany', 27, 1);
INSERT INTO cocktails VALUES (7, 'Espresso Martini', 'martini', 'wstrząsany', 32, 1);
INSERT INTO cocktails VALUES (8, 'Negroni', 'old fashioned', 'mieszany', 31, 1);
INSERT INTO cocktails VALUES (9, 'Gin Fizz', 'highball', 'wstrząsany', 25, 1);
INSERT INTO cocktails VALUES (10, 'Margarita', 'coupe', 'wstrząsany', 29, 1);
INSERT INTO cocktails VALUES (11, 'Tequila Sunrise', 'highball', 'budowany', 26, 1);
INSERT INTO cocktails VALUES (12, 'Aperol Spritz', 'kieliszek do wina', 'budowany', 28, 1);
INSERT INTO cocktails VALUES (13, 'Old Fashioned', 'old fashioned', 'mieszany', 34, 1);
INSERT INTO cocktails VALUES (14, 'Whiskey Sour', 'old fashioned', 'wstrząsany', 30, 1);
INSERT INTO cocktails VALUES (15, 'Virgin Mojito', 'highball', 'budowany', 18, 0);
INSERT INTO cocktails VALUES (16, 'Shirley Temple', 'highball', 'budowany', 16, 0);
INSERT INTO cocktails VALUES (17, 'Virgin Colada', 'hurricane', 'blendowany', 19, 0);
INSERT INTO cocktails VALUES (18, 'Sunset Lemonade', 'highball', 'budowany', 15, 0);
INSERT INTO cocktails VALUES (19, 'Strawberry Mojito', 'highball', 'budowany', 30, 1);
INSERT INTO cocktails VALUES (20, 'Mai Tai', 'old fashioned', 'wstrząsany', 34, 1);
INSERT INTO cocktails VALUES (21, 'Gimlet', 'coupe', 'wstrząsany', 28, 1);
INSERT INTO cocktails VALUES (22, 'Strawberry Margarita', 'coupe', 'blendowany', 31, 1);
INSERT INTO cocktails VALUES (23, 'Tommy''s Margarita', 'old fashioned', 'wstrząsany', 30, 1);

INSERT INTO recipes VALUES (1, 1, 50);
INSERT INTO recipes VALUES (1, 13, 25);
INSERT INTO recipes VALUES (1, 18, 20);
INSERT INTO recipes VALUES (1, 24, 8);
INSERT INTO recipes VALUES (1, 20, 80);
INSERT INTO recipes VALUES (2, 1, 50);
INSERT INTO recipes VALUES (2, 13, 10);
INSERT INTO recipes VALUES (2, 20, 120);
INSERT INTO recipes VALUES (3, 1, 60);
INSERT INTO recipes VALUES (3, 13, 25);
INSERT INTO recipes VALUES (3, 18, 15);
INSERT INTO recipes VALUES (4, 1, 50);
INSERT INTO recipes VALUES (4, 22, 40);
INSERT INTO recipes VALUES (4, 16, 90);
INSERT INTO recipes VALUES (5, 3, 40);
INSERT INTO recipes VALUES (5, 6, 15);
INSERT INTO recipes VALUES (5, 15, 30);
INSERT INTO recipes VALUES (5, 13, 15);
INSERT INTO recipes VALUES (6, 3, 50);
INSERT INTO recipes VALUES (6, 13, 15);
INSERT INTO recipes VALUES (6, 21, 120);
INSERT INTO recipes VALUES (7, 3, 50);
INSERT INTO recipes VALUES (7, 12, 20);
INSERT INTO recipes VALUES (7, 23, 30);
INSERT INTO recipes VALUES (7, 18, 10);
INSERT INTO recipes VALUES (8, 4, 30);
INSERT INTO recipes VALUES (8, 7, 30);
INSERT INTO recipes VALUES (8, 8, 30);
INSERT INTO recipes VALUES (9, 4, 50);
INSERT INTO recipes VALUES (9, 14, 25);
INSERT INTO recipes VALUES (9, 18, 15);
INSERT INTO recipes VALUES (9, 20, 60);
INSERT INTO recipes VALUES (10, 5, 50);
INSERT INTO recipes VALUES (10, 6, 20);
INSERT INTO recipes VALUES (10, 13, 25);
INSERT INTO recipes VALUES (11, 5, 45);
INSERT INTO recipes VALUES (11, 17, 120);
INSERT INTO recipes VALUES (11, 19, 15);
INSERT INTO recipes VALUES (12, 9, 60);
INSERT INTO recipes VALUES (12, 10, 90);
INSERT INTO recipes VALUES (12, 20, 30);
INSERT INTO recipes VALUES (13, 11, 60);
INSERT INTO recipes VALUES (13, 27, 1);
INSERT INTO recipes VALUES (13, 26, 3);
INSERT INTO recipes VALUES (14, 11, 50);
INSERT INTO recipes VALUES (14, 14, 25);
INSERT INTO recipes VALUES (14, 18, 20);
INSERT INTO recipes VALUES (15, 13, 25);
INSERT INTO recipes VALUES (15, 18, 20);
INSERT INTO recipes VALUES (15, 24, 8);
INSERT INTO recipes VALUES (15, 20, 150);
INSERT INTO recipes VALUES (16, 21, 150);
INSERT INTO recipes VALUES (16, 19, 20);
INSERT INTO recipes VALUES (16, 25, 1);
INSERT INTO recipes VALUES (17, 22, 50);
INSERT INTO recipes VALUES (17, 16, 120);
INSERT INTO recipes VALUES (18, 14, 30);
INSERT INTO recipes VALUES (18, 17, 80);
INSERT INTO recipes VALUES (18, 19, 10);
INSERT INTO recipes VALUES (18, 20, 60);
INSERT INTO recipes VALUES (18, 25, 1);
INSERT INTO recipes VALUES (19, 1, 50);
INSERT INTO recipes VALUES (19, 13, 25);
INSERT INTO recipes VALUES (19, 18, 15);
INSERT INTO recipes VALUES (19, 24, 8);
INSERT INTO recipes VALUES (19, 28, 3);
INSERT INTO recipes VALUES (19, 20, 60);
INSERT INTO recipes VALUES (20, 1, 30);
INSERT INTO recipes VALUES (20, 2, 30);
INSERT INTO recipes VALUES (20, 6, 15);
INSERT INTO recipes VALUES (20, 13, 25);
INSERT INTO recipes VALUES (20, 29, 15);
INSERT INTO recipes VALUES (21, 4, 60);
INSERT INTO recipes VALUES (21, 13, 20);
INSERT INTO recipes VALUES (21, 18, 15);
INSERT INTO recipes VALUES (22, 5, 50);
INSERT INTO recipes VALUES (22, 6, 15);
INSERT INTO recipes VALUES (22, 13, 25);
INSERT INTO recipes VALUES (22, 28, 4);
INSERT INTO recipes VALUES (22, 18, 10);
INSERT INTO recipes VALUES (23, 5, 60);
INSERT INTO recipes VALUES (23, 13, 30);
INSERT INTO recipes VALUES (23, 30, 15);

INSERT INTO orders VALUES (1, '2026-12-11 17:12', 7, 'Bartek', 10);
INSERT INTO orders VALUES (2, '2026-12-11 17:44', 9, 'Wiktor', 5);
INSERT INTO orders VALUES (3, '2026-12-11 17:52', 11, 'Szymon', 10);
INSERT INTO orders VALUES (4, '2026-12-11 17:57', 12, 'Nikodem', 10);
INSERT INTO orders VALUES (5, '2026-12-11 18:11', 2, 'Magda', 8);
INSERT INTO orders VALUES (6, '2026-12-11 18:54', 10, 'Iza', 5);
INSERT INTO orders VALUES (7, '2026-12-11 19:05', 2, 'Magda', 10);
INSERT INTO orders VALUES (8, '2026-12-11 19:20', 10, 'Leon', NULL);
INSERT INTO orders VALUES (9, '2026-12-11 21:39', 2, 'Magda', 15);
INSERT INTO orders VALUES (10, '2026-12-11 22:02', 6, 'Gosia', 10);
INSERT INTO orders VALUES (11, '2026-12-11 22:27', 9, 'Hubert', 15);
INSERT INTO orders VALUES (12, '2026-12-11 22:46', 11, 'Szymon', 8);
INSERT INTO orders VALUES (13, '2026-12-11 23:17', 4, 'Bartek', 10);
INSERT INTO orders VALUES (14, '2026-12-11 23:19', 6, 'Gosia', 20);
INSERT INTO orders VALUES (15, '2026-12-12 17:24', 11, 'Nikodem', 0);
INSERT INTO orders VALUES (16, '2026-12-12 17:46', 1, 'Darek', NULL);
INSERT INTO orders VALUES (17, '2026-12-12 17:56', 7, 'Filip', 20);
INSERT INTO orders VALUES (18, '2026-12-12 18:10', 9, 'Filip', 5);
INSERT INTO orders VALUES (19, '2026-12-12 18:18', 4, 'Ewa', 2);
INSERT INTO orders VALUES (20, '2026-12-12 18:21', 10, 'Kasia', NULL);
INSERT INTO orders VALUES (21, '2026-12-12 18:52', 1, 'Hubert', 2);
INSERT INTO orders VALUES (22, '2026-12-12 19:06', 3, 'Piotr', 5);
INSERT INTO orders VALUES (23, '2026-12-12 19:14', 12, 'Gosia', NULL);
INSERT INTO orders VALUES (24, '2026-12-12 20:05', 2, 'Hubert', 0);
INSERT INTO orders VALUES (25, '2026-12-12 20:24', 10, 'Szymon', 10);
INSERT INTO orders VALUES (26, '2026-12-12 20:39', 2, 'Bartek', NULL);
INSERT INTO orders VALUES (27, '2026-12-12 21:12', 6, 'Celina', 10);
INSERT INTO orders VALUES (28, '2026-12-12 21:20', 10, 'Piotr', 5);
INSERT INTO orders VALUES (29, '2026-12-12 21:35', 4, 'Darek', 8);
INSERT INTO orders VALUES (30, '2026-12-12 21:47', 7, 'Nikodem', 5);
INSERT INTO orders VALUES (31, '2026-12-12 21:58', 2, 'Bartek', 5);
INSERT INTO orders VALUES (32, '2026-12-12 21:59', 4, 'Gosia', 5);
INSERT INTO orders VALUES (33, '2026-12-12 22:21', 8, 'Szymon', 2);
INSERT INTO orders VALUES (34, '2026-12-12 23:21', 1, 'Celina', 20);
INSERT INTO orders VALUES (35, '2026-12-12 23:22', 8, 'Gosia', 2);
INSERT INTO orders VALUES (36, '2026-12-12 23:26', 5, 'Ola', 20);
INSERT INTO orders VALUES (37, '2026-12-13 16:19', 1, 'Tola', 10);
INSERT INTO orders VALUES (38, '2026-12-13 16:24', 9, 'Filip', 8);
INSERT INTO orders VALUES (39, '2026-12-13 16:27', 3, 'Celina', 0);
INSERT INTO orders VALUES (40, '2026-12-13 16:37', 10, 'Bartek', 2);
INSERT INTO orders VALUES (41, '2026-12-13 17:02', 11, 'Kasia', 10);
INSERT INTO orders VALUES (42, '2026-12-13 17:31', 11, 'Jacek', 5);

INSERT INTO order_items VALUES (1, 1, 1);
INSERT INTO order_items VALUES (2, 9, 3);
INSERT INTO order_items VALUES (3, 10, 1);
INSERT INTO order_items VALUES (3, 3, 1);
INSERT INTO order_items VALUES (4, 3, 1);
INSERT INTO order_items VALUES (4, 5, 1);
INSERT INTO order_items VALUES (5, 6, 1);
INSERT INTO order_items VALUES (6, 12, 2);
INSERT INTO order_items VALUES (7, 9, 3);
INSERT INTO order_items VALUES (8, 11, 1);
INSERT INTO order_items VALUES (8, 1, 1);
INSERT INTO order_items VALUES (8, 3, 1);
INSERT INTO order_items VALUES (9, 14, 1);
INSERT INTO order_items VALUES (9, 7, 1);
INSERT INTO order_items VALUES (10, 16, 2);
INSERT INTO order_items VALUES (10, 11, 3);
INSERT INTO order_items VALUES (10, 4, 1);
INSERT INTO order_items VALUES (11, 8, 1);
INSERT INTO order_items VALUES (12, 11, 1);
INSERT INTO order_items VALUES (13, 1, 2);
INSERT INTO order_items VALUES (13, 6, 3);
INSERT INTO order_items VALUES (14, 8, 1);
INSERT INTO order_items VALUES (14, 10, 1);
INSERT INTO order_items VALUES (14, 15, 1);
INSERT INTO order_items VALUES (15, 1, 2);
INSERT INTO order_items VALUES (15, 18, 1);
INSERT INTO order_items VALUES (15, 6, 2);
INSERT INTO order_items VALUES (16, 12, 1);
INSERT INTO order_items VALUES (16, 13, 1);
INSERT INTO order_items VALUES (16, 15, 1);
INSERT INTO order_items VALUES (17, 1, 3);
INSERT INTO order_items VALUES (17, 12, 1);
INSERT INTO order_items VALUES (18, 16, 3);
INSERT INTO order_items VALUES (18, 5, 2);
INSERT INTO order_items VALUES (18, 15, 2);
INSERT INTO order_items VALUES (19, 9, 2);
INSERT INTO order_items VALUES (19, 13, 1);
INSERT INTO order_items VALUES (20, 16, 1);
INSERT INTO order_items VALUES (20, 1, 1);
INSERT INTO order_items VALUES (21, 8, 1);
INSERT INTO order_items VALUES (21, 17, 2);
INSERT INTO order_items VALUES (21, 1, 1);
INSERT INTO order_items VALUES (22, 9, 1);
INSERT INTO order_items VALUES (22, 10, 2);
INSERT INTO order_items VALUES (22, 3, 3);
INSERT INTO order_items VALUES (23, 18, 2);
INSERT INTO order_items VALUES (23, 11, 2);
INSERT INTO order_items VALUES (23, 5, 2);
INSERT INTO order_items VALUES (24, 1, 1);
INSERT INTO order_items VALUES (25, 10, 1);
INSERT INTO order_items VALUES (26, 1, 1);
INSERT INTO order_items VALUES (27, 3, 1);
INSERT INTO order_items VALUES (27, 11, 3);
INSERT INTO order_items VALUES (27, 4, 2);
INSERT INTO order_items VALUES (28, 13, 2);
INSERT INTO order_items VALUES (29, 11, 1);
INSERT INTO order_items VALUES (30, 1, 3);
INSERT INTO order_items VALUES (30, 15, 3);
INSERT INTO order_items VALUES (31, 12, 1);
INSERT INTO order_items VALUES (31, 13, 1);
INSERT INTO order_items VALUES (32, 5, 1);
INSERT INTO order_items VALUES (32, 7, 1);
INSERT INTO order_items VALUES (33, 1, 2);
INSERT INTO order_items VALUES (34, 3, 2);
INSERT INTO order_items VALUES (35, 16, 1);
INSERT INTO order_items VALUES (35, 3, 2);
INSERT INTO order_items VALUES (36, 17, 2);
INSERT INTO order_items VALUES (36, 7, 3);
INSERT INTO order_items VALUES (37, 9, 2);
INSERT INTO order_items VALUES (37, 12, 2);
INSERT INTO order_items VALUES (37, 1, 2);
INSERT INTO order_items VALUES (38, 17, 1);
INSERT INTO order_items VALUES (39, 1, 2);
INSERT INTO order_items VALUES (39, 14, 1);
INSERT INTO order_items VALUES (39, 7, 2);
INSERT INTO order_items VALUES (40, 1, 1);
INSERT INTO order_items VALUES (40, 10, 1);
INSERT INTO order_items VALUES (40, 11, 1);
INSERT INTO order_items VALUES (41, 4, 1);
INSERT INTO order_items VALUES (42, 12, 1);
INSERT INTO order_items VALUES (42, 5, 1);
INSERT INTO order_items VALUES (7, 19, 2);
INSERT INTO order_items VALUES (8, 19, 2);
INSERT INTO order_items VALUES (15, 19, 2);
INSERT INTO order_items VALUES (21, 19, 1);
INSERT INTO order_items VALUES (33, 19, 2);
INSERT INTO order_items VALUES (40, 19, 2);
INSERT INTO order_items VALUES (4, 20, 1);
INSERT INTO order_items VALUES (15, 20, 1);
INSERT INTO order_items VALUES (17, 20, 1);
INSERT INTO order_items VALUES (29, 20, 1);
