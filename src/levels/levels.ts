import type { Level } from './types';

/**
 * Lista poziomów gry. Żeby dodać nowe zadanie, dopisz obiekt na końcu tablicy.
 * Teksty podajesz w obu językach: { pl: '…', en: '…' }.
 * Wynik zapytania gracza jest porównywany z wynikiem pola `solution`
 * (nazwy kolumn i kolejność wierszy są ignorowane, chyba że ustawisz `check`).
 * Rozwiązanie musi działać na obu wersjach bazy (seed.sql i seed.en.sql),
 * więc nie porównuj w nim nazw składników, tylko np. nazwy koktajli, które są wspólne.
 */
export const levels: Level[] = [
  {
    id: 'menu',
    title: { pl: 'Pierwszy gość', en: 'The first guest' },
    character: 'guest',
    speaker: { pl: 'Ania, stolik 3', en: 'Ania, table 3' },
    story: {
      pl: 'Dzień dobry, robocie! Pierwszy raz tutaj. Co macie w karcie i ile to kosztuje?',
      en: "Hello, robot! It's my first time here. What's on the menu and how much does it cost?",
    },
    task: {
      pl: 'Pokaż nazwę i cenę wszystkich koktajli z tabeli cocktails.',
      en: 'Show the name and price of every cocktail in the cocktails table.',
    },
    hints: [
      {
        pl: 'Dane o koktajlach są w tabeli cocktails. Zajrzyj do panelu „Zaplecze”, żeby zobaczyć jej kolumny.',
        en: 'Cocktail data lives in the cocktails table. Open the "Backroom" panel to see its columns.',
      },
      { pl: 'Składnia: SELECT kolumna1, kolumna2 FROM tabela;', en: 'Syntax: SELECT column1, column2 FROM table;' },
      'SELECT name, price FROM cocktails;',
    ],
    solution: 'SELECT name, price FROM cocktails;',
    starterSql: {
      pl: '-- Napisz zapytanie i wciśnij Ctrl+Enter\nSELECT ',
      en: '-- Write a query and press Ctrl+Enter\nSELECT ',
    },
    mistakes: [
      {
        query: 'SELECT * FROM cocktails;',
        message: {
          pl: 'Robot wydrukował całą kartę z rodzajem szkła i metodą przygotowania. Ania prosiła tylko o nazwy i ceny. Zamiast * wypisz konkretne kolumny.',
          en: 'The robot printed the whole menu, glass types and methods included. Ania only asked for names and prices. List the specific columns instead of *.',
        },
      },
    ],
    successMessage: {
      pl: 'Robot drukuje kartę i podaje ją Ani z lekkim ukłonem. 🖨️',
      en: 'The robot prints the menu and hands it to Ania with a little bow. 🖨️',
    },
  },
  {
    id: 'no-alcohol',
    title: { pl: 'Kierowca', en: 'The driver' },
    character: 'guest',
    speaker: { pl: 'Bartek, stolik 7', en: 'Bartek, table 7' },
    story: {
      pl: 'Dziś prowadzę, więc żadnego alkoholu. Co możesz mi zaproponować?',
      en: "I'm driving tonight, so no alcohol. What can you offer me?",
    },
    task: {
      pl: 'Pokaż nazwę i cenę koktajli bezalkoholowych (is_alcoholic = 0).',
      en: 'Show the name and price of the alcohol-free cocktails (is_alcoholic = 0).',
    },
    hints: [
      {
        pl: 'Wiersze filtrujemy klauzulą WHERE, która stoi po FROM.',
        en: 'Rows are filtered with a WHERE clause, which goes after FROM.',
      },
      {
        pl: 'Kolumna is_alcoholic ma wartość 1 dla drinków z alkoholem i 0 dla bezalkoholowych.',
        en: 'The is_alcoholic column is 1 for alcoholic drinks and 0 for alcohol-free ones.',
      },
      'SELECT name, price FROM cocktails WHERE is_alcoholic = 0;',
    ],
    solution: 'SELECT name, price FROM cocktails WHERE is_alcoholic = 0;',
    mistakes: [
      {
        query: 'SELECT name, price FROM cocktails WHERE is_alcoholic = 1;',
        message: {
          pl: 'Robot prawie podał Bartkowi drinka z rumem! Wartość 1 oznacza koktajl z alkoholem, a Bartek prowadzi.',
          en: 'The robot almost served Bartek a rum drink! The value 1 means an alcoholic cocktail, and Bartek is driving.',
        },
      },
    ],
    successMessage: {
      pl: 'Bartek wybiera Virgin Mojito. Robot przezornie chowa butelkę rumu. 🌿',
      en: 'Bartek picks a Virgin Mojito. The robot wisely hides the rum bottle. 🌿',
    },
  },
  {
    id: 'budget',
    title: { pl: 'Ograniczony budżet', en: 'On a budget' },
    character: 'guest',
    speaker: { pl: 'Celina, stolik 1', en: 'Celina, table 1' },
    story: {
      pl: 'Mam w portfelu dokładnie 25 zł. Co mogę za to dostać? Zacznij od najtańszych, proszę.',
      en: 'I have exactly 25 zł in my wallet. What can I get for that? Start with the cheapest, please.',
    },
    task: {
      pl: 'Pokaż nazwę i cenę koktajli kosztujących najwyżej 25 zł, posortowanych od najtańszego.',
      en: 'Show the name and price of cocktails costing at most 25 zł, sorted from the cheapest.',
    },
    hints: [
      {
        pl: 'Do porównań służą operatory <, <=, >, >=. „Najwyżej 25” to price <= 25.',
        en: 'Use the operators <, <=, >, >= for comparisons. "At most 25" is price <= 25.',
      },
      {
        pl: 'Sortowanie robi ORDER BY kolumna, domyślnie rosnąco (ASC).',
        en: 'ORDER BY column sorts the rows, ascending (ASC) by default.',
      },
      'SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price;',
    ],
    solution: 'SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price;',
    check: { orderBy: [1] },
    mistakes: [
      {
        query: 'SELECT name, price FROM cocktails WHERE price < 25 ORDER BY price;',
        message: {
          pl: 'Celina ma dokładnie 25 zł, więc drink za 25 zł też wchodzi w grę. Znak < pomija tę cenę, a <= ją uwzględnia.',
          en: 'Celina has exactly 25 zł, so a 25 zł drink is fine too. The < sign leaves that price out, while <= includes it.',
        },
      },
      {
        query: 'SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price DESC;',
        message: {
          pl: 'Lista jest odwrócona: Celina prosiła, żeby zacząć od najtańszych. DESC sortuje malejąco, a ASC (domyślnie) rosnąco.',
          en: 'The list is upside down: Celina asked to start with the cheapest. DESC sorts descending, ASC (the default) ascending.',
        },
      },
    ],
    successMessage: {
      pl: 'Celina bierze Cuba Libre za 24 zł i jeszcze zostaje jej złotówka na napiwek. 🪙',
      en: 'Celina orders a Cuba Libre for 24 zł and still has 1 zł left for a tip. 🪙',
    },
  },
  {
    id: 'mojito-recipe',
    title: { pl: 'Robot zapomniał przepisu', en: 'The robot forgot the recipe' },
    character: 'robot',
    speaker: { pl: 'Robo-barman RX-8', en: 'Robo-bartender RX-8' },
    story: {
      pl: 'BZZT. Zamówienie: Mojito. Błąd pamięci: brak przepisu. Proszę o listę składników i ilości. Tabela recipes zawiera tylko numery id, a ja potrzebuję nazw!',
      en: 'BZZT. Order: Mojito. Memory error: recipe missing. Please provide the ingredients and amounts. The recipes table only has id numbers, and I need names!',
    },
    task: {
      pl: 'Pokaż nazwę składnika, ilość (amount) i jednostkę (unit) dla każdego składnika Mojito.',
      en: 'Show the ingredient name, amount and unit for every ingredient of the Mojito.',
    },
    hints: [
      {
        pl: 'Potrzebujesz trzech tabel: cocktails (nazwa drinka), recipes (ilości) i ingredients (nazwy składników).',
        en: 'You need three tables: cocktails (drink name), recipes (amounts) and ingredients (ingredient names).',
      },
      {
        pl: 'Łącz tabele przez JOIN ... ON, np. recipes.cocktail_id = cocktails.id oraz recipes.ingredient_id = ingredients.id.',
        en: 'Join the tables with JOIN ... ON, e.g. recipes.cocktail_id = cocktails.id and recipes.ingredient_id = ingredients.id.',
      },
      "SELECT i.name, r.amount, i.unit\nFROM recipes r\nJOIN cocktails c ON c.id = r.cocktail_id\nJOIN ingredients i ON i.id = r.ingredient_id\nWHERE c.name = 'Mojito';",
    ],
    solution: `SELECT i.name, r.amount, i.unit
FROM recipes r
JOIN cocktails c ON c.id = r.cocktail_id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE c.name = 'Mojito';`,
    mistakes: [
      {
        query: `SELECT i.name, r.amount, i.unit FROM ingredients i
JOIN recipes r ON i.id = r.ingredient_id
JOIN cocktails c ON c.id = i.id
WHERE c.name = 'Mojito';`,
        message: {
          pl: 'Robot pomylił numery koktajli z numerami składników! cocktails.id i ingredients.id to dwie różne numeracje. Koktajl łącz z przepisem: cocktails.id = recipes.cocktail_id.',
          en: 'The robot mixed up cocktail numbers with ingredient numbers! cocktails.id and ingredients.id are two separate numberings. Join the cocktail to the recipe: cocktails.id = recipes.cocktail_id.',
        },
      },
      {
        query: `SELECT i.name, r.amount, i.unit FROM recipes r
JOIN ingredients i ON i.id = r.cocktail_id
JOIN cocktails c ON c.id = r.cocktail_id
WHERE c.name = 'Mojito';`,
        message: {
          pl: 'Robot sięgnął po składnik o numerze koktajlu. Składnik łączy się z przepisem przez recipes.ingredient_id, a nie recipes.cocktail_id.',
          en: "The robot grabbed the ingredient with the cocktail's number. Ingredients join the recipe through recipes.ingredient_id, not recipes.cocktail_id.",
        },
      },
      {
        query: `SELECT i.name, r.amount, i.unit FROM recipes r
JOIN ingredients i ON i.id = r.ingredient_id;`,
        message: {
          pl: 'Robot wyrzucił na bar składniki wszystkich koktajli naraz! Dodaj WHERE, żeby wybrać tylko Mojito.',
          en: "The robot dumped every cocktail's ingredients on the bar at once! Add a WHERE to pick only the Mojito.",
        },
      },
    ],
    successMessage: {
      pl: 'RX-8 odzyskuje pamięć, ugniata miętę i z dumą podaje Mojito. 🍃',
      en: 'RX-8 gets its memory back, muddles the mint and proudly serves a Mojito. 🍃',
    },
  },
  {
    id: 'yesterday-report',
    title: { pl: 'Raport dla managera', en: 'A report for the manager' },
    character: 'manager',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Dzień dobry. Dziś jest 13 grudnia. Potrzebuję na biurku raportu: ile sztuk każdego koktajlu sprzedaliśmy wczoraj, czyli 12 grudnia. Najlepiej sprzedające się na górze.',
      en: 'Good morning. Today is 13 December. I need a report on my desk: how many of each cocktail we sold yesterday, 12 December. Best sellers at the top.',
    },
    task: {
      pl: 'Dla każdego koktajlu sprzedanego 12.12.2026 pokaż jego nazwę i łączną liczbę sztuk (suma quantity), od największej sprzedaży.',
      en: 'For each cocktail sold on 2026-12-12, show its name and the total number sold (sum of quantity), highest first.',
    },
    hints: [
      {
        pl: 'Zamówienia są w orders (data w ordered_at), a pozycje zamówień w order_items (cocktail_id, quantity).',
        en: 'Orders are in orders (date in ordered_at), and order lines are in order_items (cocktail_id, quantity).',
      },
      {
        pl: 'Datę z kolumny ordered_at wyciągniesz funkcją date(ordered_at). Sumę policzysz przez SUM(...) z GROUP BY.',
        en: 'Get the date out of ordered_at with date(ordered_at). Calculate the total with SUM(...) and GROUP BY.',
      },
      `SELECT c.name, SUM(oi.quantity) AS sold
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN cocktails c ON c.id = oi.cocktail_id
WHERE date(o.ordered_at) = '2026-12-12'
GROUP BY c.name
ORDER BY sold DESC;`,
    ],
    solution: `SELECT c.name, SUM(oi.quantity) AS sold
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN cocktails c ON c.id = oi.cocktail_id
WHERE date(o.ordered_at) = '2026-12-12'
GROUP BY c.name
ORDER BY sold DESC;`,
    check: { orderBy: [1] },
    mistakes: [
      {
        pattern: /ordered_at\s*=\s*'2026-12-12'/i,
        message: {
          pl: 'Kolumna ordered_at zawiera też godzinę, np. 2026-12-12 18:45, więc nigdy nie jest równa samej dacie. Wyciągnij datę funkcją date(ordered_at).',
          en: 'The ordered_at column also holds the time, e.g. 2026-12-12 18:45, so it never equals a bare date. Extract the date with date(ordered_at).',
        },
      },
      {
        query: `SELECT c.name, COUNT(*) AS sold FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN cocktails c ON c.id = oi.cocktail_id
WHERE date(o.ordered_at) = '2026-12-12'
GROUP BY c.name ORDER BY sold DESC;`,
        message: {
          pl: 'COUNT(*) liczy pozycje zamówień, a nie sztuki. Ktoś mógł zamówić 3 Mojito w jednej pozycji. Zsumuj kolumnę quantity przez SUM.',
          en: 'COUNT(*) counts order lines, not drinks. Someone may have ordered 3 Mojitos in one line. Add up the quantity column with SUM.',
        },
      },
      {
        query: `SELECT c.name, SUM(oi.quantity) AS sold FROM order_items oi
JOIN cocktails c ON c.id = oi.cocktail_id
GROUP BY c.name ORDER BY sold DESC;`,
        message: {
          pl: 'Ten raport obejmuje wszystkie dni. Pani Halina pyta tylko o wczoraj, czyli 12 grudnia.',
          en: 'This report covers every day. Ms Halina only asked about yesterday, 12 December.',
        },
      },
    ],
    successMessage: {
      pl: 'Pani Halina kiwa głową: „Mojito znowu wygrywa. Zamówcie więcej mięty”. 📈',
      en: 'Ms Halina nods: "Mojito wins again. Order more mint." 📈',
    },
  },
];
