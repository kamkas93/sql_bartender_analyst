import type { Level } from './types';

/**
 * Lista poziomów gry. Żeby dodać nowe zadanie, dopisz obiekt na końcu tablicy.
 * Wynik zapytania gracza jest porównywany z wynikiem pola `solution`
 * (nazwy kolumn i kolejność wierszy są ignorowane, chyba że ustawisz `check`).
 */
export const levels: Level[] = [
  {
    id: 'menu',
    title: 'Pierwszy gość',
    character: 'guest',
    speaker: 'Ania, stolik 3',
    story: 'Dzień dobry, robocie! Pierwszy raz tutaj. Co macie w karcie i ile to kosztuje?',
    task: 'Pokaż nazwę i cenę wszystkich koktajli z tabeli cocktails.',
    hints: [
      'Dane o koktajlach są w tabeli cocktails. Zajrzyj do panelu „Zaplecze”, żeby zobaczyć jej kolumny.',
      'Składnia: SELECT kolumna1, kolumna2 FROM tabela;',
      'SELECT name, price FROM cocktails;',
    ],
    solution: 'SELECT name, price FROM cocktails;',
    starterSql: '-- Napisz zapytanie i wciśnij Ctrl+Enter\nSELECT ',
    mistakes: [
      {
        query: 'SELECT * FROM cocktails;',
        message: 'Robot wydrukował całą kartę z rodzajem szkła i metodą przygotowania. Ania prosiła tylko o nazwy i ceny. Zamiast * wypisz konkretne kolumny.',
      },
    ],
    successMessage: 'Robot drukuje kartę i podaje ją Ani z lekkim ukłonem. 🖨️',
  },
  {
    id: 'no-alcohol',
    title: 'Kierowca',
    character: 'guest',
    speaker: 'Bartek, stolik 7',
    story: 'Dziś prowadzę, więc żadnego alkoholu. Co możesz mi zaproponować?',
    task: 'Pokaż nazwę i cenę koktajli bezalkoholowych (is_alcoholic = 0).',
    hints: [
      'Wiersze filtrujemy klauzulą WHERE, która stoi po FROM.',
      'Kolumna is_alcoholic ma wartość 1 dla drinków z alkoholem i 0 dla bezalkoholowych.',
      'SELECT name, price FROM cocktails WHERE is_alcoholic = 0;',
    ],
    solution: 'SELECT name, price FROM cocktails WHERE is_alcoholic = 0;',
    mistakes: [
      {
        query: 'SELECT name, price FROM cocktails WHERE is_alcoholic = 1;',
        message: 'Robot prawie podał Bartkowi drinka z rumem! Wartość 1 oznacza koktajl z alkoholem, a Bartek prowadzi.',
      },
    ],
    successMessage: 'Bartek wybiera Virgin Mojito. Robot przezornie chowa butelkę rumu. 🌿',
  },
  {
    id: 'budget',
    title: 'Ograniczony budżet',
    character: 'guest',
    speaker: 'Celina, stolik 1',
    story: 'Mam w portfelu dokładnie 25 zł. Co mogę za to dostać? Zacznij od najtańszych, proszę.',
    task: 'Pokaż nazwę i cenę koktajli kosztujących najwyżej 25 zł, posortowanych od najtańszego.',
    hints: [
      'Do porównań służą operatory <, <=, >, >=. „Najwyżej 25” to price <= 25.',
      'Sortowanie robi ORDER BY kolumna, domyślnie rosnąco (ASC).',
      'SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price;',
    ],
    solution: 'SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price;',
    check: { orderBy: [1] },
    mistakes: [
      {
        query: 'SELECT name, price FROM cocktails WHERE price < 25 ORDER BY price;',
        message: 'Celina ma dokładnie 25 zł, więc drink za 25 zł też wchodzi w grę. Znak < pomija tę cenę, a <= ją uwzględnia.',
      },
      {
        query: 'SELECT name, price FROM cocktails WHERE price <= 25 ORDER BY price DESC;',
        message: 'Lista jest odwrócona: Celina prosiła, żeby zacząć od najtańszych. DESC sortuje malejąco, a ASC (domyślnie) rosnąco.',
      },
    ],
    successMessage: 'Celina bierze Cuba Libre za 24 zł i jeszcze zostaje jej złotówka na napiwek. 🪙',
  },
  {
    id: 'mojito-recipe',
    title: 'Robot zapomniał przepisu',
    character: 'robot',
    speaker: 'Robo-barman RX-8',
    story:
      'BZZT. Zamówienie: Mojito. Błąd pamięci: brak przepisu. Proszę o listę składników i ilości. Tabela recipes zawiera tylko numery id, a ja potrzebuję nazw!',
    task: 'Pokaż nazwę składnika, ilość (amount) i jednostkę (unit) dla każdego składnika Mojito.',
    hints: [
      'Potrzebujesz trzech tabel: cocktails (nazwa drinka), recipes (ilości) i ingredients (nazwy składników).',
      'Łącz tabele przez JOIN ... ON, np. recipes.cocktail_id = cocktails.id oraz recipes.ingredient_id = ingredients.id.',
      'SELECT i.name, r.amount, i.unit\nFROM recipes r\nJOIN cocktails c ON c.id = r.cocktail_id\nJOIN ingredients i ON i.id = r.ingredient_id\nWHERE c.name = \'Mojito\';',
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
        message:
          'Robot pomylił numery koktajli z numerami składników! cocktails.id i ingredients.id to dwie różne numeracje. Koktajl łącz z przepisem: cocktails.id = recipes.cocktail_id.',
      },
      {
        query: `SELECT i.name, r.amount, i.unit FROM recipes r
JOIN ingredients i ON i.id = r.cocktail_id
JOIN cocktails c ON c.id = r.cocktail_id
WHERE c.name = 'Mojito';`,
        message:
          'Robot sięgnął po składnik o numerze koktajlu. Składnik łączy się z przepisem przez recipes.ingredient_id, a nie recipes.cocktail_id.',
      },
      {
        query: `SELECT i.name, r.amount, i.unit FROM recipes r
JOIN ingredients i ON i.id = r.ingredient_id;`,
        message: 'Robot wyrzucił na bar składniki wszystkich koktajli naraz! Dodaj WHERE, żeby wybrać tylko Mojito.',
      },
    ],
    successMessage: 'RX-8 odzyskuje pamięć, ugniata miętę i z dumą podaje Mojito. 🍃',
  },
  {
    id: 'yesterday-report',
    title: 'Raport dla managera',
    character: 'manager',
    speaker: 'Pani Halina, managerka',
    story:
      'Dzień dobry. Dziś jest 13 grudnia. Potrzebuję na biurku raportu: ile sztuk każdego koktajlu sprzedaliśmy wczoraj, czyli 12 grudnia. Najlepiej sprzedające się na górze.',
    task: 'Dla każdego koktajlu sprzedanego 12.12.2026 pokaż jego nazwę i łączną liczbę sztuk (suma quantity), od największej sprzedaży.',
    hints: [
      'Zamówienia są w orders (data w ordered_at), a pozycje zamówień w order_items (cocktail_id, quantity).',
      'Datę z kolumny ordered_at wyciągniesz funkcją date(ordered_at). Sumę policzysz przez SUM(...) z GROUP BY.',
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
        message:
          'Kolumna ordered_at zawiera też godzinę, np. 2026-12-12 18:45, więc nigdy nie jest równa samej dacie. Wyciągnij datę funkcją date(ordered_at).',
      },
      {
        query: `SELECT c.name, COUNT(*) AS sold FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN cocktails c ON c.id = oi.cocktail_id
WHERE date(o.ordered_at) = '2026-12-12'
GROUP BY c.name ORDER BY sold DESC;`,
        message:
          'COUNT(*) liczy pozycje zamówień, a nie sztuki. Ktoś mógł zamówić 3 Mojito w jednej pozycji. Zsumuj kolumnę quantity przez SUM.',
      },
      {
        query: `SELECT c.name, SUM(oi.quantity) AS sold FROM order_items oi
JOIN cocktails c ON c.id = oi.cocktail_id
GROUP BY c.name ORDER BY sold DESC;`,
        message: 'Ten raport obejmuje wszystkie dni. Pani Halina pyta tylko o wczoraj, czyli 12 grudnia.',
      },
    ],
    successMessage: 'Pani Halina kiwa głową: „Mojito znowu wygrywa. Zamówcie więcej mięty”. 📈',
  },
];
