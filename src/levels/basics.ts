import type { Level } from './types';

/**
 * Krótkie zadania poziomu 1 dodane w grudniu 2026, każde uczy jednej nowej rzeczy:
 * AS, DISTINCT, LIMIT, AND, IN, BETWEEN, IS NULL.
 * Kolejność i gwiazdki ustala lista `LEVEL_ORDER` w levels.ts.
 */
export const basicsLevels: Level[] = [
  {
    // AS: aliasy kolumn
    id: 'menu-board',
    difficulty: 1,
    pack: 1,
    title: { pl: 'Tablica przy wejściu', en: 'The board by the door' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Wieszam przy wejściu tablicę z kartą. Tylko że robot drukuje nagłówki „name” i „price” i goście myślą, że to menu dla programistów. Niech kolumny nazywają się po ludzku!',
      en: 'I am hanging a menu board by the door. But the robot prints the headers "name" and "price", and guests think it is a menu for programmers. Give the columns human names!',
    },
    task: {
      pl: 'Pokaż nazwę i cenę wszystkich koktajli, ale nazwij kolumny „koktajl” i „cena” (użyj AS).',
      en: 'Show the name and price of every cocktail, but name the columns "drink" and "cost" (use AS).',
    },
    hints: [
      {
        pl: 'AS nadaje kolumnie nową nazwę w wyniku. Na przykład: SELECT name AS koktajl …',
        en: 'AS gives a column a new name in the result. For example: SELECT name AS drink …',
      },
      {
        pl: 'Alias dopisujesz po każdej kolumnie osobno, a kolumny oddzielasz przecinkiem.',
        en: 'Write an alias after each column separately, and separate the columns with a comma.',
      },
      {
        pl: 'SELECT name AS koktajl, price AS cena FROM cocktails;',
        en: 'SELECT name AS drink, price AS cost FROM cocktails;',
      },
    ],
    solution: {
      pl: 'SELECT name AS koktajl, price AS cena FROM cocktails;',
      en: 'SELECT name AS drink, price AS cost FROM cocktails;',
    },
    check: { checkColumnNames: true },
    mistakes: [
      {
        pattern: /AS\s+["'`]?(cena|cost)["'`]?\s*,\s*name\b/i,
        message: {
          pl: 'Kolumny zamieniły się miejscami. Najpierw nazwa koktajlu, potem cena.',
          en: 'The columns swapped places. The drink name comes first, then the price.',
        },
      },
    ],
    successMessage: {
      pl: 'Tablica wisi. Pierwszy gość czyta ją na głos i nawet nie zauważa, że robot był kiedyś programistą. 🪧',
      en: 'The board is up. The first guest reads it out loud and never suspects the robot used to be a programmer. 🪧',
    },
  },
  {
    // DISTINCT: unikalne wartości
    id: 'glass-inventory',
    difficulty: 1,
    pack: 1,
    title: { pl: 'Spis szkła', en: 'Glassware check' },
    character: 'robot',
    sprite: 'rx-8',
    speaker: { pl: 'Robo-barman RX-8', en: 'Robo-bartender RX-8' },
    story: {
      pl: 'BZZT. Inwentaryzacja szkła. Moja lista ma 23 pozycje: highball, highball, highball, coupe, highball… Wykryto powtórzenia. Potrzebuję każdego rodzaju szkła tylko raz.',
      en: 'BZZT. Glassware inventory. My list has 23 entries: highball, highball, highball, coupe, highball… Duplicates detected. I need each glass type only once.',
    },
    task: {
      pl: 'Pokaż listę rodzajów szkła (glass) używanych w koktajlach, każdy rodzaj tylko raz.',
      en: 'Show the list of glass types (glass) used in cocktails, each type only once.',
    },
    hints: [
      {
        pl: 'SELECT glass FROM cocktails pokaże szkło dla każdego koktajlu, więc wiele razy to samo.',
        en: 'SELECT glass FROM cocktails shows the glass for every cocktail, so the same one many times.',
      },
      {
        pl: 'Słowo DISTINCT zaraz po SELECT usuwa powtórzone wiersze.',
        en: 'The word DISTINCT right after SELECT removes repeated rows.',
      },
      'SELECT DISTINCT glass FROM cocktails;',
    ],
    solution: 'SELECT DISTINCT glass FROM cocktails;',
    mistakes: [
      {
        query: 'SELECT glass FROM cocktails;',
        message: {
          pl: 'BZZT. Lista nadal ma 23 pozycje, a highball powtarza się 8 razy. Dodaj DISTINCT zaraz po SELECT.',
          en: 'BZZT. The list still has 23 entries and highball shows up 8 times. Add DISTINCT right after SELECT.',
        },
      },
    ],
    successMessage: {
      pl: 'Siedem rodzajów szkła. RX-8 ustawia je na półce od najwyższego do najniższego i jest z siebie bardzo dumny. 🥃',
      en: 'Seven glass types. RX-8 lines them up on the shelf from tallest to shortest and is very proud of itself. 🥃',
    },
  },
  {
    // ORDER BY … DESC + LIMIT
    id: 'top-three',
    difficulty: 2,
    pack: 1,
    title: { pl: 'Tylko to, co najlepsze', en: 'Only the best' },
    character: 'guest',
    sprite: 'jack',
    speaker: { pl: 'Jack, stolik 9', en: 'Jack, table 9' },
    story: {
      pl: 'Arrr! Dziś płacę złotymi dublonami, więc nie będę pił byle czego. Dawaj trzy najdroższe drinki w tej tawernie!',
      en: 'Arrr! Tonight I pay in gold doubloons, so I will not drink just anything. Bring me the three most expensive drinks in this tavern!',
    },
    task: {
      pl: 'Pokaż nazwę i cenę 3 najdroższych koktajli, od najdroższego.',
      en: 'Show the name and price of the 3 most expensive cocktails, most expensive first.',
    },
    hints: [
      {
        pl: 'Najpierw posortuj od najdroższego: ORDER BY price DESC.',
        en: 'First sort from the most expensive: ORDER BY price DESC.',
      },
      {
        pl: 'LIMIT 3 na samym końcu zapytania zostawia tylko trzy pierwsze wiersze.',
        en: 'LIMIT 3 at the very end of the query keeps only the first three rows.',
      },
      'SELECT name, price FROM cocktails ORDER BY price DESC LIMIT 3;',
    ],
    solution: 'SELECT name, price FROM cocktails ORDER BY price DESC LIMIT 3;',
    check: { orderBy: [1] },
    mistakes: [
      {
        query: 'SELECT name, price FROM cocktails ORDER BY price LIMIT 3;',
        message: {
          pl: 'Arrr, to najtańsze drinki w tawernie! Bez DESC sortowanie idzie od najmniejszej ceny. Dopisz DESC po price.',
          en: 'Arrr, these are the cheapest drinks in the tavern! Without DESC the sort starts from the lowest price. Add DESC after price.',
        },
      },
      {
        query: 'SELECT name, price FROM cocktails ORDER BY price DESC;',
        message: {
          pl: 'Jack chciał trzy drinki, a nie całą kartę. Dopisz na końcu LIMIT 3.',
          en: 'Jack wanted three drinks, not the whole menu. Add LIMIT 3 at the end.',
        },
      },
    ],
    successMessage: {
      pl: 'Old Fashioned, Mai Tai i Espresso Martini. Jack płaci dublonem i każe robotowi zachować resztę „na olej”. 🪙',
      en: 'Old Fashioned, Mai Tai and Espresso Martini. Jack pays with a doubloon and tells the robot to keep the change "for oil". 🪙',
    },
  },
  {
    // AND: dwa warunki naraz
    id: 'shaken-budget',
    difficulty: 3,
    pack: 1,
    title: { pl: 'Wstrząśnięte, nie zamieszane', en: 'Shaken, not stirred' },
    character: 'guest',
    sprite: 'gosia',
    speaker: { pl: 'Gosia, stolik 4', en: 'Gosia, table 4' },
    story: {
      pl: 'Uwielbiam patrzeć, jak robot macha shakerem! Poproszę coś wstrząsanego, ale do 28 zł, bo jutro jeszcze kino.',
      en: 'I love watching the robot work the shaker! I would like something shaken, but no more than 28 zł, because there is the cinema tomorrow.',
    },
    task: {
      pl: 'Pokaż nazwę i cenę koktajli, które są wstrząsane (method = \'wstrząsany\') i kosztują najwyżej 28 zł.',
      en: 'Show the name and price of cocktails that are shaken (method = \'shaken\') and cost at most 28 zł.',
    },
    hints: [
      {
        pl: 'W WHERE możesz połączyć dwa warunki słowem AND. Wtedy wiersz musi spełnić oba.',
        en: 'In WHERE you can join two conditions with AND. Then a row must meet both.',
      },
      {
        pl: "Pierwszy warunek to method = 'wstrząsany', drugi to price <= 28.",
        en: "The first condition is method = 'shaken', the second is price <= 28.",
      },
      {
        pl: "SELECT name, price FROM cocktails WHERE method = 'wstrząsany' AND price <= 28;",
        en: "SELECT name, price FROM cocktails WHERE method = 'shaken' AND price <= 28;",
      },
    ],
    solution: {
      pl: "SELECT name, price FROM cocktails WHERE method = 'wstrząsany' AND price <= 28;",
      en: "SELECT name, price FROM cocktails WHERE method = 'shaken' AND price <= 28;",
    },
    mistakes: [
      {
        query: {
          pl: "SELECT name, price FROM cocktails WHERE method = 'wstrząsany' OR price <= 28;",
          en: "SELECT name, price FROM cocktails WHERE method = 'shaken' OR price <= 28;",
        },
        message: {
          pl: 'OR wystarczy jeden spełniony warunek, więc wpadły też drinki niewstrząsane i te droższe. Gosia chce obu naraz: użyj AND.',
          en: 'With OR one condition is enough, so non-shaken and pricier drinks got in too. Gosia wants both at once: use AND.',
        },
      },
      {
        query: {
          pl: "SELECT name, price FROM cocktails WHERE method = 'wstrząsany' AND price < 28;",
          en: "SELECT name, price FROM cocktails WHERE method = 'shaken' AND price < 28;",
        },
        message: {
          pl: '„Do 28 zł” obejmuje też drinki za równe 28 zł. Użyj <= zamiast <.',
          en: '"No more than 28 zł" includes drinks at exactly 28 zł. Use <= instead of <.',
        },
      },
    ],
    successMessage: {
      pl: 'Gin Fizz, Daiquiri i Gimlet. Gosia bierze Gimleta i nagrywa, jak robot szejkuje. Film ma już 200 polubień. 📱',
      en: 'Gin Fizz, Daiquiri and Gimlet. Gosia picks the Gimlet and films the robot shaking it. The video already has 200 likes. 📱',
    },
  },
  {
    // IN: lista wartości
    id: 'stemmed-glasses',
    difficulty: 3,
    pack: 1,
    title: { pl: 'Krytyk i kieliszki', en: 'The critic and the glasses' },
    character: 'guest',
    sprite: 'pan-zenon',
    speaker: { pl: 'Pan Zenon, krytyk kulinarny', en: 'Mr Zenon, food critic' },
    story: {
      pl: 'Szanowny robocie. Pijam wyłącznie z kieliszków na nóżce: coupe albo martini. Szklanki zostawiam ludziom bez klasy. Co mogę zamówić?',
      en: 'Dear robot. I drink only from stemmed glasses: coupe or martini. Tumblers are for people without class. What can I order?',
    },
    task: {
      pl: "Pokaż nazwę i szkło (glass) koktajli podawanych w szkle 'coupe' albo 'martini'. Użyj IN.",
      en: "Show the name and glass of cocktails served in a 'coupe' or a 'martini' glass. Use IN.",
    },
    hints: [
      {
        pl: "IN sprawdza, czy wartość jest na liście: glass IN ('coupe', 'martini').",
        en: "IN checks whether a value is on a list: glass IN ('coupe', 'martini').",
      },
      {
        pl: "To samo co glass = 'coupe' OR glass = 'martini', tylko krócej. Przydaje się przy dłuższych listach.",
        en: "It means the same as glass = 'coupe' OR glass = 'martini', only shorter. Handy for longer lists.",
      },
      "SELECT name, glass FROM cocktails WHERE glass IN ('coupe', 'martini');",
    ],
    solution: "SELECT name, glass FROM cocktails WHERE glass IN ('coupe', 'martini');",
    mistakes: [
      {
        query: "SELECT name, glass FROM cocktails WHERE glass = 'coupe';",
        message: {
          pl: 'Pan Zenon unosi brew: „A martini? Zapomniałeś o martini”. Na liście w IN muszą być oba kieliszki.',
          en: 'Mr Zenon raises an eyebrow: "And the martini? You forgot the martini." Both glasses must be on the IN list.',
        },
      },
      {
        query: "SELECT name, glass FROM cocktails WHERE glass = 'martini';",
        message: {
          pl: 'Pan Zenon: „A coupe? Najelegantszy kieliszek świata!”. Dodaj coupe do listy w IN.',
          en: 'Mr Zenon: "And the coupe? The most elegant glass in the world!" Add coupe to the IN list.',
        },
      },
    ],
    successMessage: {
      pl: 'Pan Zenon wybiera Espresso Martini i notuje w kajeciku: „Robot zna się na szkle. Cztery gwiazdki”. ⭐',
      en: 'Mr Zenon picks an Espresso Martini and writes in his notebook: "The robot knows its glassware. Four stars." ⭐',
    },
  },
  {
    // BETWEEN: zakres wartości (z końcami)
    id: 'price-range',
    difficulty: 3,
    pack: 1,
    title: { pl: 'Składka na drinki', en: 'Chipping in for drinks' },
    character: 'guest',
    sprite: 'ania',
    speaker: { pl: 'Ania, stolik 3', en: 'Ania, table 3' },
    story: {
      pl: 'Wróciłam z koleżankami! Zrobiłyśmy zrzutkę: każda może wydać od 25 do 27 zł. Ani grosza więcej, ani mniej, bo inaczej będą kłótnie o resztę.',
      en: 'I am back with my friends! We chipped in: each of us can spend from 25 to 27 zł. Not a grosz more or less, or we will argue about the change.',
    },
    task: {
      pl: 'Pokaż nazwę i cenę koktajli kosztujących od 25 do 27 zł (włącznie). Użyj BETWEEN.',
      en: 'Show the name and price of cocktails costing from 25 to 27 zł (inclusive). Use BETWEEN.',
    },
    hints: [
      {
        pl: 'BETWEEN a AND b wybiera wartości od a do b, razem z a i b.',
        en: 'BETWEEN a AND b picks values from a to b, including a and b.',
      },
      {
        pl: 'To skrót od price >= 25 AND price <= 27.',
        en: 'It is short for price >= 25 AND price <= 27.',
      },
      'SELECT name, price FROM cocktails WHERE price BETWEEN 25 AND 27;',
    ],
    solution: 'SELECT name, price FROM cocktails WHERE price BETWEEN 25 AND 27;',
    mistakes: [
      {
        query: 'SELECT name, price FROM cocktails WHERE price > 25 AND price < 27;',
        message: {
          pl: 'Zgubiły się drinki za równe 25 i 27 zł. Koleżanki chcą zakresu z końcami: użyj BETWEEN 25 AND 27 (albo >= i <=).',
          en: 'The drinks at exactly 25 and 27 zł went missing. The friends want the range including both ends: use BETWEEN 25 AND 27 (or >= and <=).',
        },
      },
    ],
    successMessage: {
      pl: 'Gin Fizz, Daiquiri, Tequila Sunrise i Moscow Mule. Każda bierze coś innego, a potem i tak wszystkie próbują wszystkiego. 🍹',
      en: 'Gin Fizz, Daiquiri, Tequila Sunrise and Moscow Mule. Each takes something different, and then they all taste everything anyway. 🍹',
    },
  },
  {
    // IS NULL: puste wartości
    id: 'missing-tips',
    difficulty: 4,
    pack: 1,
    title: { pl: 'Zaginione napiwki', en: 'The missing tips' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Robot zapisuje napiwki w kolumnie tip, ale przy kilku zamówieniach nic nie wpisał. Nie 0 zł, tylko kompletnie nic! Muszę wiedzieć, które to, zanim słoik „NA OLEJ” zrobi się podejrzanie pełny.',
      en: 'The robot records tips in the tip column, but for a few orders it entered nothing. Not 0 zł, absolutely nothing! I need to know which ones before the "OIL FUND" jar gets suspiciously full.',
    },
    task: {
      pl: 'Pokaż numer zamówienia (id) i imię gościa (guest_name) dla zamówień, które nie mają wpisanego napiwku (tip jest pusty, czyli NULL).',
      en: 'Show the order number (id) and guest name (guest_name) for orders with no tip entered (tip is empty, i.e. NULL).',
    },
    hints: [
      {
        pl: 'Puste pole w bazie to NULL. NULL to „brak wartości”, a nie zero.',
        en: 'An empty field in the database is NULL. NULL means "no value", not zero.',
      },
      {
        pl: 'NULL-a nie da się porównać znakiem =. Zamiast tego pisze się tip IS NULL.',
        en: 'You cannot compare NULL with =. Write tip IS NULL instead.',
      },
      'SELECT id, guest_name FROM orders WHERE tip IS NULL;',
    ],
    solution: 'SELECT id, guest_name FROM orders WHERE tip IS NULL;',
    mistakes: [
      {
        pattern: /tip\s*=\s*NULL/i,
        message: {
          pl: 'tip = NULL zawsze daje pusty wynik, bo NULL nie jest równy niczemu, nawet innemu NULL. Napisz tip IS NULL.',
          en: 'tip = NULL always returns nothing, because NULL is not equal to anything, not even another NULL. Write tip IS NULL.',
        },
      },
      {
        query: 'SELECT id, guest_name FROM orders WHERE tip = 0;',
        message: {
          pl: 'To zamówienia, przy których ktoś wpisał 0 zł. Ten gość po prostu nie dał napiwku. Szukamy pustych pól: tip IS NULL.',
          en: 'These are orders where someone entered 0 zł. That guest simply gave no tip. We are looking for empty fields: tip IS NULL.',
        },
      },
      {
        query: 'SELECT id, guest_name FROM orders WHERE tip IS NOT NULL;',
        message: {
          pl: 'IS NOT NULL znajduje zamówienia, które MAJĄ wpisany napiwek. Potrzebujemy odwrotnie: tip IS NULL.',
          en: 'IS NOT NULL finds orders that DO have a tip entered. We need the opposite: tip IS NULL.',
        },
      },
    ],
    successMessage: {
      pl: 'Pięć zamówień bez napiwku. Robot tłumaczy, że „zapomniał”, ale w słoiku na olej coś podejrzanie brzęczy. 🫙',
      en: 'Five orders without a tip. The robot says it "forgot", but something rattles suspiciously in the oil jar. 🫙',
    },
  },
];
