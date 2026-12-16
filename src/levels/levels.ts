import type { Level } from './types';
import { breakdownLevels } from './breakdown';
import { basicsLevels } from './basics';

/**
 * Lista zadań gry. Żeby dodać nowe zadanie, dopisz obiekt do tablicy i wstaw jego id do LEVEL_ORDER (na końcu pliku).
 * Teksty podajesz w obu językach: { pl: '…', en: '…' }.
 * Wynik zapytania gracza jest porównywany z wynikiem pola `solution`
 * (nazwy kolumn i kolejność wierszy są ignorowane, chyba że ustawisz `check`).
 * Rozwiązanie musi działać na obu wersjach bazy (seed.sql i seed.en.sql),
 * więc nie porównuj w nim nazw składników, tylko np. nazwy koktajli, które są wspólne.
 * `starterSql` (opcjonalny) wstawia do edytora początek zapytania z komentarzem SQL (--).
 * Komentarz musi pasować do fabuły zadania (kto prosi, co się dzieje), być krótki i zabawny,
 * nie zdradzać rozwiązania i mieć wersję PL i EN.
 */
const allLevels: Level[] = [
  {
    // Trudność 1/5
    id: 'menu',
    difficulty: 1,
    pack: 1,
    title: { pl: 'Pierwszy gość', en: 'The first guest' },
    character: 'guest',
    sprite: 'ania',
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
        pl: 'Dane o koktajlach są w tabeli cocktails (jej kolumny zobaczysz w panelu „Zaplecze”). Składnia: SELECT kolumna1, kolumna2 FROM tabela;',
        en: 'Cocktail data lives in the cocktails table (its columns are in the "Backroom" panel). Syntax: SELECT column1, column2 FROM table;',
      },
      'SELECT name, price FROM cocktails;',
    ],
    solution: 'SELECT name, price FROM cocktails;',
    starterSql: {
      pl: '-- Ania czeka na kartę. Co jest w menu i za ile?\nSELECT ',
      en: "-- Ania is waiting for the menu. What's on it and for how much?\nSELECT ",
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
    // Trudność 2/5
    id: 'no-alcohol',
    difficulty: 2,
    pack: 1,
    title: { pl: 'Kierowca', en: 'The driver' },
    character: 'guest',
    sprite: 'bartek',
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
        pl: 'Wiersze filtruje klauzula WHERE, która stoi po FROM. Kolumna is_alcoholic ma 1 dla drinków z alkoholem i 0 dla bezalkoholowych.',
        en: 'Rows are filtered with a WHERE clause, which goes after FROM. The is_alcoholic column is 1 for alcoholic drinks and 0 for alcohol-free ones.',
      },
      'SELECT name, price FROM cocktails WHERE is_alcoholic = 0;',
    ],
    solution: 'SELECT name, price FROM cocktails WHERE is_alcoholic = 0;',
    // Kolejność kolumn dowolna: price, name też jest dobrze (prośba Kamila).
    check: { anyColumnOrder: true },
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
    // Trudność 2/5
    id: 'budget',
    difficulty: 2,
    pack: 1,
    title: { pl: 'Ograniczony budżet', en: 'On a budget' },
    character: 'guest',
    sprite: 'celina',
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
        pl: '„Najwyżej 25” to w WHERE warunek price <= 25. Sortuje ORDER BY kolumna, domyślnie rosnąco (ASC).',
        en: '"At most 25" is the WHERE condition price <= 25. ORDER BY column sorts the rows, ascending (ASC) by default.',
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
    // Trudność 4/5: LIKE i symbol %. Zadanie dedykowane Uli, żonie autora gry. 💛
    id: 'margarita-fan',
    difficulty: 4,
    pack: 1,
    title: { pl: 'Fanka Margarity', en: 'The Margarita fan' },
    character: 'guest',
    sprite: 'ula',
    speaker: { pl: 'Ula, stolik 4', en: 'Ula, table 4' },
    story: {
      pl: 'Cześć, robocie! Margarita to moja miłość od pierwszego łyka: sól na rancie, limonka i trochę słońca w kieliszku. 🍋 Macie może jakieś inne Margarity niż klasyczna?',
      en: 'Hi, robot! Margarita has been my love since the first sip: salt on the rim, lime and a little sunshine in a glass. 🍋 Do you have any other Margaritas besides the classic one?',
    },
    task: {
      pl: 'Pokaż nazwę i cenę wszystkich koktajli, które mają w nazwie słowo „Margarita” (w dowolnym miejscu).',
      en: 'Show the name and price of every cocktail with the word "Margarita" anywhere in its name.',
    },
    hints: [
      {
        pl: 'Do wyszukiwania fragmentu tekstu służy LIKE. Znak % oznacza „dowolny ciąg znaków”.',
        en: 'LIKE searches for a piece of text. The % sign means "any sequence of characters".',
      },
      {
        pl: "'%Margarita%' pasuje do tekstu, w którym Margarita jest na początku, w środku albo na końcu.",
        en: "'%Margarita%' matches text with Margarita at the start, in the middle or at the end.",
      },
      "SELECT name, price FROM cocktails WHERE name LIKE '%Margarita%';",
    ],
    solution: "SELECT name, price FROM cocktails WHERE name LIKE '%Margarita%';",
    mistakes: [
      {
        query: "SELECT name, price FROM cocktails WHERE name = 'Margarita';",
        message: {
          pl: `Robot znalazł tylko klasyczną Margaritę. Znak = szuka dokładnie takiego tekstu, a 'Margarita%' tylko nazw zaczynających się od Margarita. Żeby znaleźć też „Strawberry Margarita” i „Tommy's Margarita”, użyj LIKE '%Margarita%'.`,
          en: `The robot found only the classic Margarita. The = sign looks for exactly that text, and 'Margarita%' only for names starting with Margarita. To find "Strawberry Margarita" and "Tommy's Margarita" too, use LIKE '%Margarita%'.`,
        },
      },
      {
        pattern: /LIKE\s*'margarita'/i,
        message: {
          pl: 'LIKE bez znaku % działa jak zwykłe =. Dodaj % przed i po słowie Margarita.',
          en: 'LIKE without % works just like =. Add % before and after the word Margarita.',
        },
      },
    ],
    successMessage: {
      pl: 'Ula zamawia wszystkie trzy Margarity, „żeby porównać”. Robot robi ze soli na rancie małe serduszka. 💛🍸',
      en: 'Ula orders all three Margaritas "to compare". The robot shapes the salt on the rims into tiny hearts. 💛🍸',
    },
  },
  {
    // Trudność 4/5: funkcje agregujące bez GROUP BY + ROUND (przyda się w poziomie 2 przy kosztach i marżach)
    id: 'menu-stats',
    difficulty: 4,
    pack: 1,
    title: { pl: 'Karta w liczbach', en: 'The menu in numbers' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Planuję nową kartę. Potrzebuję czterech liczb: ile mamy koktajli, jaka jest średnia cena, najniższa i najwyższa. Tylko średnią podaj do groszy, bo ostatnio robot wydrukował mi ogonek na pół kartki.',
      en: 'I am planning a new menu. I need four numbers: how many cocktails we have, the average price, the lowest and the highest. Just give me the average to the grosz: last time the robot printed half a page of decimals.',
    },
    task: {
      pl: 'Pokaż w jednym wierszu: liczbę koktajli, średnią cenę zaokrągloną do 2 miejsc po przecinku, najniższą cenę i najwyższą cenę (w tej kolejności).',
      en: 'Show in a single row: the number of cocktails, the average price rounded to 2 decimal places, the lowest price and the highest price (in that order).',
    },
    columns: [{ pl: 'liczba koktajli', en: 'cocktail count' }, { pl: 'średnia cena', en: 'average price' }, { pl: 'najniższa cena', en: 'lowest price' }, { pl: 'najwyższa cena', en: 'highest price' }],
    starterSql: {
      pl: '-- Pani Halina nie znosi ogonków po przecinku. Robot je uwielbia.\n',
      en: '-- Ms Halina hates long decimals. The robot adores them.\n',
    },
    hints: [
      {
        pl: 'Funkcje agregujące liczą jedną wartość z wielu wierszy: COUNT, AVG, MIN, MAX. Możesz użyć kilku w jednym SELECT, oddzielając je przecinkami.',
        en: 'Aggregate functions calculate one value from many rows: COUNT, AVG, MIN, MAX. You can use several in one SELECT, separated by commas.',
      },
      {
        pl: 'ROUND(liczba, 2) zaokrągla do dwóch miejsc po przecinku, czyli do groszy. Funkcje można zagnieżdżać: ROUND(AVG(...), 2).',
        en: 'ROUND(number, 2) rounds to two decimal places, so to the grosz (the Polish cent). Functions can be nested: ROUND(AVG(...), 2).',
      },
      'SELECT COUNT(*), ROUND(AVG(price), 2), MIN(price), MAX(price) FROM cocktails;',
    ],
    solution: 'SELECT COUNT(*), ROUND(AVG(price), 2), MIN(price), MAX(price) FROM cocktails;',
    // Liczby porównujemy dokładnie: niezaokrąglona średnia nie przejdzie, gracz ma poznać ROUND.
    check: { exactNumbers: true },
    mistakes: [
      {
        query: 'SELECT COUNT(*), AVG(price), MIN(price), MAX(price) FROM cocktails;',
        message: {
          pl: 'Pani Halina patrzy na średnią 26,956521739… i odsuwa kartkę: „Do groszy, proszę!”. Owiń AVG w ROUND(..., 2).',
          en: 'Ms Halina looks at the average 26.956521739… and pushes the paper away: "To the grosz, please!" Wrap AVG in ROUND(..., 2).',
        },
      },
      {
        query: 'SELECT COUNT(*), ROUND(AVG(price)), MIN(price), MAX(price) FROM cocktails;',
        message: {
          pl: 'Teraz robot zaokrąglił do pełnych złotych i zgubił grosze. Dopisz drugi argument: ROUND(AVG(price), 2).',
          en: 'Now the robot rounded to whole złoty and lost the grosze. Add the second argument: ROUND(AVG(price), 2).',
        },
      },
      {
        query: 'SELECT COUNT(*), ROUND(SUM(price), 2), MIN(price), MAX(price) FROM cocktails;',
        message: {
          pl: 'SUM dodaje wszystkie ceny, a Pani Halina chce średnią. Średnią liczy AVG.',
          en: 'SUM adds up all the prices, but Ms Halina wants the average. AVG calculates the average.',
        },
      },
      {
        query: 'SELECT COUNT(*), ROUND(AVG(price), 2), MAX(price), MIN(price) FROM cocktails;',
        message: {
          pl: 'Liczby się zgadzają, ale najniższa i najwyższa cena zamieniły się miejscami. Najpierw MIN, potem MAX.',
          en: 'The numbers are right, but the lowest and highest prices swapped places. MIN first, then MAX.',
        },
      },
    ],
    successMessage: {
      pl: 'Pani Halina zapisuje liczby w notesie: „Średnio prawie 27 zł. Da się podnieść”. 📊',
      en: 'Ms Halina writes the numbers down: "Almost 27 zł on average. We can raise that." 📊',
    },
  },
  {
    // Trudność 5/5: pierwsze GROUP BY z COUNT(*) i ORDER BY ... DESC (pomost między agregatami a „Stałymi bywalcami”)
    id: 'glass-count',
    difficulty: 5,
    pack: 1,
    title: { pl: 'Braki w szkle', en: 'Running out of glasses' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Na zapleczu zaczyna brakować szkła, muszę coś domówić. Przy okazji jestem ciekawa: jakiego szkła używamy najczęściej? Tego zamówię najwięcej.',
      en: 'We are running short of glasses in the back, so I need to reorder. And I am curious: which glass do we use most often? I will order the most of that one.',
    },
    task: {
      pl: 'Dla każdego rodzaju szkła (glass) pokaż, w ilu koktajlach jest używany. Najczęściej używane szkło na górze.',
      en: 'For each glass type (glass) show how many cocktails use it. The most used glass at the top.',
    },
    columns: ['glass', { pl: 'liczba koktajli', en: 'number of cocktails' }],
    hints: [
      {
        pl: 'COUNT(*) znasz z poprzedniego zadania, ale tam liczył całą tabelę. GROUP BY glass dzieli koktajle na grupy, po jednej na każdy rodzaj szkła, i wtedy COUNT(*) liczy każdą grupę osobno.',
        en: 'You know COUNT(*) from the previous task, but there it counted the whole table. GROUP BY glass splits the cocktails into groups, one per glass type, and then COUNT(*) counts each group separately.',
      },
      {
        pl: 'GROUP BY piszesz po FROM. Na koniec posortuj malejąco po liczbie: ORDER BY COUNT(*) DESC (albo nadaj kolumnie alias i sortuj po nim).',
        en: 'GROUP BY goes after FROM. Finally sort by the count, descending: ORDER BY COUNT(*) DESC (or give the column an alias and sort by it).',
      },
      'SELECT glass, COUNT(*) AS cocktails_count\nFROM cocktails\nGROUP BY glass\nORDER BY cocktails_count DESC;',
    ],
    solution: `SELECT glass, COUNT(*) AS cocktails_count
FROM cocktails
GROUP BY glass
ORDER BY cocktails_count DESC;`,
    // Kolejność kolumn dowolna: COUNT(*), glass też jest dobrze (prośba Kamila).
    check: { orderBy: [1], anyColumnOrder: true },
    mistakes: [
      {
        query: 'SELECT glass, COUNT(*) FROM cocktails;',
        message: {
          pl: 'Wyszedł jeden wiersz z liczbą wszystkich koktajli, bo COUNT(*) policzył całą tabelę naraz. Dodaj GROUP BY glass, żeby liczyć osobno dla każdego szkła.',
          en: 'You got a single row with the count of all cocktails, because COUNT(*) counted the whole table at once. Add GROUP BY glass to count each glass separately.',
        },
      },
      {
        query: 'SELECT glass, COUNT(*) AS n FROM cocktails GROUP BY glass ORDER BY n;',
        message: {
          pl: 'Liczby są dobre, ale na górze jest najrzadziej używane szkło. Sortuj malejąco: dopisz DESC.',
          en: 'The numbers are right, but the least used glass is at the top. Sort descending: add DESC.',
        },
      },
      {
        query: 'SELECT glass, COUNT(*) AS n FROM cocktails GROUP BY glass ORDER BY glass;',
        message: {
          pl: 'Teraz szkło jest ułożone alfabetycznie. Pani Halina chce mieć na górze to, którego potrzeba najwięcej: sortuj po liczbie, malejąco.',
          en: 'Now the glasses are in alphabetical order. Ms Halina wants the one needed most at the top: sort by the count, descending.',
        },
      },
    ],
    successMessage: {
      pl: 'Highball wygrywa: aż 8 koktajli! Pani Halina zamawia całą skrzynkę, a robot na wszelki wypadek owija łokcie folią bąbelkową. 🫧',
      en: 'Highball wins: 8 cocktails! Ms Halina orders a whole crate, and the robot wraps its elbows in bubble wrap, just in case. 🫧',
    },
  },
  {
    // Trudność 5/5: GROUP BY + HAVING (GROUP BY i COUNT gracz zna już z „Braków w szkle”)
    id: 'regulars',
    difficulty: 5,
    pack: 1,
    title: { pl: 'Stali bywalcy', en: 'The regulars' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Chcę rozdać karty stałego klienta. Kto złożył u nas co najmniej 3 zamówienia? Najaktywniejsi na górze.',
      en: 'I want to hand out loyalty cards. Who has placed at least 3 orders with us? Most active at the top.',
    },
    task: {
      pl: 'Pokaż imię gościa (guest_name) i liczbę jego zamówień, tylko dla gości z co najmniej 3 zamówieniami, od największej liczby.',
      en: 'Show the guest name (guest_name) and their number of orders, only for guests with at least 3 orders, highest first.',
    },
    columns: ['guest_name', { pl: 'liczba zamówień', en: 'number of orders' }],
    hints: [
      {
        pl: 'GROUP BY guest_name robi jedną grupę na każdego gościa, a COUNT(*) liczy wiersze w grupie.',
        en: 'GROUP BY guest_name makes one group per guest, and COUNT(*) counts the rows in each group.',
      },
      {
        pl: 'WHERE filtruje wiersze przed grupowaniem. Warunek na wyniku COUNT wpisz w HAVING, które stoi po GROUP BY.',
        en: 'WHERE filters rows before grouping. Put a condition on the COUNT result in HAVING, which goes after GROUP BY.',
      },
      'SELECT guest_name, COUNT(*) AS orders_count\nFROM orders\nGROUP BY guest_name\nHAVING COUNT(*) >= 3\nORDER BY orders_count DESC;',
    ],
    solution: `SELECT guest_name, COUNT(*) AS orders_count
FROM orders
GROUP BY guest_name
HAVING COUNT(*) >= 3
ORDER BY orders_count DESC;`,
    check: { orderBy: [1] },
    mistakes: [
      {
        query: 'SELECT guest_name, COUNT(*) AS n FROM orders GROUP BY guest_name ORDER BY n DESC;',
        message: {
          pl: 'Na liście są wszyscy goście, także ci z jednym zamówieniem. Dodaj HAVING COUNT(*) >= 3.',
          en: 'Every guest is on the list, including those with a single order. Add HAVING COUNT(*) >= 3.',
        },
      },
      {
        query: 'SELECT guest_name, COUNT(*) AS n FROM orders GROUP BY guest_name HAVING COUNT(*) > 3 ORDER BY n DESC;',
        message: {
          pl: '„Co najmniej 3” obejmuje też gości z dokładnie 3 zamówieniami. Użyj >= zamiast >.',
          en: '"At least 3" includes guests with exactly 3 orders too. Use >= instead of >.',
        },
      },
    ],
    successMessage: {
      pl: 'Gosia i Bartek dostają złote karty. Robot drukuje je z brokatem. ✨',
      en: 'Gosia and Bartek get gold cards. The robot prints them with glitter. ✨',
    },
  },
  {
    // Trudność 5/5: pierwszy i jedyny w poziomie 1 JOIN (dwie tabele). Rozgrzewka przed „Robot zapomniał przepisu” (poziom 2).
    id: 'receipt',
    difficulty: 5,
    pack: 1,
    title: { pl: 'Paragon z numerkami', en: 'A receipt full of numbers' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Piotr ze stolika 3 macha mi przed nosem paragonem nr 22. Drukarka robota wydrukowała same numerki: „koktajl 9, koktajl 10, koktajl 3”. Piotr twierdzi, że zamawiał drinki, a nie loterię. Odczytaj, co tam naprawdę jest!',
      en: 'Piotr from table 3 is waving receipt no. 22 in my face. The robot\'s printer printed only numbers: "cocktail 9, cocktail 10, cocktail 3". Piotr says he ordered drinks, not lottery tickets. Find out what is really on it!',
    },
    task: {
      pl: 'Pokaż nazwę koktajlu (name z cocktails) i ilość (quantity) dla każdej pozycji zamówienia nr 22 (order_id = 22). Połącz dwie tabele JOIN-em, aby uzyskać wynik. Właściwy klucz znajdziesz na „🗺️ Mapie zaplecza”.',
      en: 'Show the cocktail name (name from cocktails) and the quantity for every item of order no. 22 (order_id = 22). Join the two tables with JOIN to get the result. You will find the right key on the "🗺️ Backroom map".',
    },
    hints: [
      {
        pl: 'Pozycje zamówień są w order_items, ale tam jest tylko cocktail_id. Nazwy są w cocktails. JOIN łączy dwie tabele w jeden wynik: FROM order_items JOIN cocktails ON …',
        en: 'Order items live in order_items, but it only has cocktail_id. The names are in cocktails. JOIN glues two tables into one result: FROM order_items JOIN cocktails ON …',
      },
      {
        pl: 'W ON powiedz, które wiersze do siebie pasują: order_items.cocktail_id = cocktails.id. Potem odfiltruj zamówienie: WHERE order_items.order_id = 22.',
        en: 'In ON say which rows belong together: order_items.cocktail_id = cocktails.id. Then filter the order: WHERE order_items.order_id = 22.',
      },
      'SELECT cocktails.name, order_items.quantity\nFROM order_items\nJOIN cocktails ON order_items.cocktail_id = cocktails.id\nWHERE order_items.order_id = 22;',
    ],
    solution: `SELECT cocktails.name, order_items.quantity
FROM order_items
JOIN cocktails ON order_items.cocktail_id = cocktails.id
WHERE order_items.order_id = 22;`,
    mistakes: [
      {
        query: 'SELECT c.name, oi.quantity FROM order_items oi JOIN cocktails c ON c.id = oi.order_id WHERE oi.order_id = 22;',
        message: {
          pl: 'Robot połączył numer zamówienia z numerem koktajlu, więc na paragonie jest w kółko ten sam, przypadkowy drink. W ON porównaj order_items.cocktail_id z cocktails.id.',
          en: 'The robot matched the order number with the cocktail number, so the receipt shows the same random drink over and over. In ON compare order_items.cocktail_id with cocktails.id.',
        },
      },
      {
        query: 'SELECT c.name, oi.quantity FROM order_items oi JOIN cocktails c ON oi.cocktail_id = c.id;',
        message: {
          pl: 'Drukarka wypluwa paragony wszystkich gości naraz! Dodaj WHERE order_items.order_id = 22, żeby został tylko paragon Piotra.',
          en: 'The printer is spitting out every guest\'s receipt at once! Add WHERE order_items.order_id = 22 so only Piotr\'s receipt is left.',
        },
      },
      {
        query: 'SELECT c.name, oi.quantity FROM order_items oi JOIN cocktails c ON oi.cocktail_id = c.id WHERE oi.cocktail_id = 22;',
        message: {
          pl: '22 to numer zamówienia, a nie koktajlu. Filtruj po order_id, nie po cocktail_id.',
          en: '22 is the order number, not a cocktail number. Filter by order_id, not cocktail_id.',
        },
      },
    ],
    successMessage: {
      pl: 'Gin Fizz, dwie Margarity i trzy Daiquiri. Wszystko się zgadza! Piotr z ulgą płaci rachunek, a robot obiecuje drukarce aktualizację sterowników. 🧾',
      en: 'A Gin Fizz, two Margaritas and three Daiquiris. It all adds up! Piotr pays the bill with relief, and the robot promises the printer a driver update. 🧾',
    },
  },
  {
    // Trudność 1/5 w poziomie 2: JOIN trzech tabel (do grudnia 2026 było to zadanie 9 poziomu 1)
    id: 'mojito-recipe',
    difficulty: 1,
    pack: 2,
    title: { pl: 'Robot zapomniał przepisu', en: 'The robot forgot the recipe' },
    character: 'robot',
    sprite: 'rx-8',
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
    // Trudność 1/5 w poziomie 2: JOIN + LIKE na składnikach + DISTINCT (do grudnia 2026 było to zadanie 10 poziomu 1)
    id: 'rum-lover',
    difficulty: 1,
    pack: 2,
    title: { pl: 'Pirat przy barze', en: 'A pirate at the bar' },
    character: 'guest',
    avatar: '🏴‍☠️',
    sprite: 'jack',
    speaker: { pl: 'Jack, stolik 9', en: 'Jack, table 9' },
    story: {
      pl: 'Arrr! Piję tylko to, w czym jest rum. Obojętnie jaki: biały czy ciemny. Co macie i za ile?',
      en: 'Arrr! I only drink things with rum in them. Any rum, white or dark. What have you got and for how much?',
    },
    task: {
      pl: 'Pokaż nazwę i cenę każdego koktajlu, który zawiera składnik z „rum” w nazwie. Każdy koktajl ma się pojawić tylko raz.',
      en: 'Show the name and price of every cocktail that contains an ingredient with "rum" in its name. Each cocktail should appear only once.',
    },
    hints: [
      {
        pl: 'Nazwy składników są w ingredients, a to, co wchodzi do koktajlu, w recipes. Połącz cocktails → recipes → ingredients.',
        en: 'Ingredient names are in ingredients, and what goes into each cocktail is in recipes. Join cocktails → recipes → ingredients.',
      },
      {
        pl: "Rodzaje rumu mają różne nazwy, więc zamiast = użyj LIKE '%rum%'.",
        en: "There are different kinds of rum, so use LIKE '%rum%' instead of =.",
      },
      {
        pl: 'Niektóre koktajle, np. Mai Tai, mają dwa rumy, więc pojawią się dwa razy. SELECT DISTINCT usuwa powtórzone wiersze.',
        en: 'Some cocktails, like the Mai Tai, have two rums, so they show up twice. SELECT DISTINCT removes duplicate rows.',
      },
      "SELECT DISTINCT c.name, c.price\nFROM cocktails c\nJOIN recipes r ON r.cocktail_id = c.id\nJOIN ingredients i ON i.id = r.ingredient_id\nWHERE i.name LIKE '%rum%';",
    ],
    solution: `SELECT DISTINCT c.name, c.price
FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE i.name LIKE '%rum%';`,
    mistakes: [
      {
        query: `SELECT c.name, c.price FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE i.name LIKE '%rum%';`,
        message: {
          pl: 'Jack dostał dwa Mai Tai! Mai Tai ma biały i ciemny rum, więc JOIN zwrócił go dwa razy, raz dla każdego rumu. Dodaj DISTINCT po SELECT.',
          en: 'Jack got two Mai Tais! The Mai Tai has both white and dark rum, so the JOIN returned it twice, once per rum. Add DISTINCT after SELECT.',
        },
      },
      {
        pattern: /i\w*\.name\s*=\s*'[^']*rum[^']*'|\bname\s*=\s*'(rum|biały rum|white rum)'/i,
        message: {
          pl: 'Znak = szuka jednej konkretnej nazwy, a rumów jest kilka. Użyj LIKE z %, żeby złapać wszystkie.',
          en: 'The = sign looks for one exact name, but there are several rums. Use LIKE with % to catch them all.',
        },
      },
      {
        query: `SELECT c.name, c.price FROM cocktails c
JOIN ingredients i ON c.id = i.id
WHERE i.name LIKE '%rum%';`,
        message: {
          pl: 'Robot pomylił numery koktajli z numerami składników! Koktajl nr 1 to nie składnik nr 1. Między cocktails a ingredients stoi tabela recipes: cocktails.id = recipes.cocktail_id oraz recipes.ingredient_id = ingredients.id.',
          en: "The robot mixed up cocktail numbers with ingredient numbers! Cocktail no. 1 is not ingredient no. 1. The recipes table sits between cocktails and ingredients: cocktails.id = recipes.cocktail_id and recipes.ingredient_id = ingredients.id.",
        },
      },
      {
        query: "SELECT name, price FROM cocktails WHERE name LIKE '%rum%';",
        message: {
          pl: 'Robot szukał rumu w nazwach koktajli, a rum kryje się w składnikach. Dołącz recipes i ingredients.',
          en: 'The robot looked for rum in the cocktail names, but the rum hides in the ingredients. Join recipes and ingredients.',
        },
      },
    ],
    successMessage: {
      pl: 'Jack zamawia Mai Tai z dwoma rumami i śpiewa szanty. Robot dołącza basem. 🦜',
      en: 'Jack orders a double-rum Mai Tai and sings sea shanties. The robot joins in on bass. 🦜',
    },
  },
    {
    // Trudność 2/5 w poziomie 2: IN + JOIN + DISTINCT
    id: 'sour-drinks',
    difficulty: 2,
    pack: 2,
    title: { pl: 'Coś kwaśnego', en: 'Something sour' },
    character: 'guest',
    sprite: 'leon',
    speaker: { pl: 'Leon, stolik 2', en: 'Leon, table 2' },
    story: {
      pl: 'Nie lubię słodkich drinków. Co macie kwaśnego?',
      en: "I don't like sweet drinks. What do you have that's sour?",
    },
    task: {
      pl: 'Pokaż nazwy koktajli, które zawierają przynajmniej jeden kwaśny składnik: sok z limonki, sok z cytryny albo limonkę. Każdy koktajl tylko raz.',
      en: 'Show the names of cocktails that contain at least one sour ingredient: lime juice, lemon juice or lime. Each cocktail only once.',
    },
    hints: [
      {
        pl: "Zamiast pisać name = 'A' OR name = 'B' OR name = 'C', możesz napisać name IN ('A', 'B', 'C').",
        en: "Instead of name = 'A' OR name = 'B' OR name = 'C', you can write name IN ('A', 'B', 'C').",
      },
      {
        pl: 'Nazwy składników sprawdź w tabeli ingredients (przycisk „pokaż”). Koktajl z dwoma kwaśnymi składnikami pojawi się dwa razy, więc dodaj DISTINCT.',
        en: 'Check the exact ingredient names in the ingredients table (the "show" button). A cocktail with two sour ingredients will appear twice, so add DISTINCT.',
      },
      {
        pl: "SELECT DISTINCT c.name\nFROM cocktails c\nJOIN recipes r ON r.cocktail_id = c.id\nJOIN ingredients i ON i.id = r.ingredient_id\nWHERE i.name IN ('Sok z limonki', 'Sok z cytryny', 'Limonka');",
        en: "SELECT DISTINCT c.name\nFROM cocktails c\nJOIN recipes r ON r.cocktail_id = c.id\nJOIN ingredients i ON i.id = r.ingredient_id\nWHERE i.name IN ('Lime juice', 'Lemon juice', 'Lime');",
      },
    ],
    solution: {
      pl: `SELECT DISTINCT c.name
FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE i.name IN ('Sok z limonki', 'Sok z cytryny', 'Limonka');`,
      en: `SELECT DISTINCT c.name
FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE i.name IN ('Lime juice', 'Lemon juice', 'Lime');`,
    },
    mistakes: [
      {
        query: {
          pl: "SELECT DISTINCT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name IN ('Sok z limonki', 'Sok z cytryny');",
          en: "SELECT DISTINCT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name IN ('Lime juice', 'Lemon juice');",
        },
        message: {
          pl: 'Brakuje Shirley Temple! Kawałek limonki też jest kwaśny. Dopisz do listy IN trzeci składnik: limonkę.',
          en: 'Shirley Temple is missing! A piece of lime is sour too. Add the third ingredient, lime, to the IN list.',
        },
      },
      {
        query: {
          pl: "SELECT DISTINCT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name = 'Sok z limonki';",
          en: "SELECT DISTINCT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name = 'Lime juice';",
        },
        message: {
          pl: 'Robot szukał tylko soku z limonki, więc pominął drinki z cytryną. Znak = porównuje z jedną wartością. Żeby sprawdzić całą listę, użyj IN (...).',
          en: 'The robot only looked for lime juice, so it missed the lemon drinks. The = sign compares with one value. To check a whole list, use IN (...).',
        },
      },
      {
        query: {
          pl: "SELECT DISTINCT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name IN ('Sok z limonki', 'Sok z cytryny', 'Limonka') AND c.is_alcoholic = 1;",
          en: "SELECT DISTINCT c.name FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id WHERE i.name IN ('Lime juice', 'Lemon juice', 'Lime') AND c.is_alcoholic = 1;",
        },
        message: {
          pl: 'Leon nie mówił nic o alkoholu. Pokaż też kwaśne drinki bezalkoholowe.',
          en: 'Leon said nothing about alcohol. Show the sour alcohol-free drinks too.',
        },
      },
    ],
    successMessage: {
      pl: 'Leon wybiera Whiskey Sour i krzywi się z zadowoleniem. Robot notuje: „gość lubi kwaśne”. 🍋',
      en: 'Leon picks a Whiskey Sour and puckers up happily. The robot notes: "guest likes sour". 🍋',
    },
  },
  // Seria „Awaria robota” jest w poziomie 3 (zadania 21–26): src/levels/breakdown.ts
  ...breakdownLevels,
  {
    // Trudność 4/5 w poziomie 2: JOIN + GROUP BY + SUM iloczynu. Pierwsza połowa liczenia marży (grudzień 2026).
    id: 'cocktail-cost',
    difficulty: 4,
    pack: 2,
    title: { pl: 'Ile nas kosztuje koktajl?', en: 'What does a cocktail cost us?' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Księgowa chce wiedzieć, na czym zarabiamy. Zacznijmy od kosztów: ile płacimy za składniki jednego koktajlu? Najdroższe w produkcji na górze.',
      en: 'The accountant wants to know where we make money. Let’s start with costs: how much do we pay for the ingredients of one cocktail? Most expensive to make at the top.',
    },
    task: {
      pl: 'Dla każdego koktajlu pokaż nazwę i koszt składników na jedną porcję (tzw. beverage_cost: suma amount × price_per_unit, zaokrąglona do groszy), od najdroższego.',
      en: 'For each cocktail show the name and the ingredient cost of one serving (the so-called beverage_cost: sum of amount × price_per_unit, rounded to 2 decimals), most expensive first.',
    },
    columns: ['name', { pl: 'koszt', en: 'cost' }],
    starterSql: {
      pl: '-- Księgowa liczy każdy grosz. Robot też musi.\n',
      en: '-- The accountant counts every penny. So must the robot.\n',
    },
    hints: [
      {
        pl: 'Koszt jednego składnika w koktajlu to r.amount * i.price_per_unit. Połącz cocktails, recipes i ingredients.',
        en: 'The cost of one ingredient in a cocktail is r.amount * i.price_per_unit. Join cocktails, recipes and ingredients.',
      },
      {
        pl: 'Koszt całego koktajlu to SUM tych iloczynów. Pogrupuj tylko po koktajlu (GROUP BY c.id, c.name), nie po składniku. Grosze? ROUND(..., 2), jak średnia w „Karcie w liczbach”.',
        en: 'The whole cocktail costs the SUM of those products. Group only by cocktail (GROUP BY c.id, c.name), not by ingredient. Decimals? ROUND(..., 2), like the average in "The menu in numbers".',
      },
      `SELECT c.name,
       ROUND(SUM(r.amount * i.price_per_unit), 2) AS cost
FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id, c.name
ORDER BY cost DESC;`,
    ],
    solution: `SELECT c.name,
       ROUND(SUM(r.amount * i.price_per_unit), 2) AS cost
FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id, c.name
ORDER BY cost DESC;`,
    check: { orderBy: [1] },
    mistakes: [
      {
        // Grupowanie także po składniku (np. GROUP BY c.name, i.name albo GROUP BY 1, 2 z nazwą składnika w SELECT).
        pattern: /group\s+by\b(?:(?!\border\b|\bhaving\b)[^;])*?(\bi\.\w+|ingredient|\b1\s*,\s*2\b)/i,
        message: {
          pl: 'Księgowa dostała listę składników, a nie koktajli! Każdy koktajl ma być w jednym wierszu. Grupuj tylko po koktajlu i nie pokazuj nazwy składnika.',
          en: 'The accountant got a list of ingredients, not cocktails! Each cocktail should be one row. Group only by cocktail and leave the ingredient name out.',
        },
      },
      {
        query: `SELECT c.name, SUM(i.price_per_unit) AS cost
FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id ORDER BY cost DESC;`,
        message: {
          pl: 'Robot policzył cenę jednego mililitra każdego składnika, a nie całej porcji. Pomnóż price_per_unit przez amount.',
          en: 'The robot added up the price of a single ml of each ingredient, not the whole portion. Multiply price_per_unit by amount.',
        },
      },
      {
        query: `SELECT c.name, SUM(r.amount * i.price_per_unit) AS cost
FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id ORDER BY cost;`,
        message: {
          pl: 'Koszty są dobre, ale na górze są najtańsze drinki. Posortuj malejąco: ORDER BY ... DESC.',
          en: 'The costs are right, but the cheapest drinks are at the top. Sort descending: ORDER BY ... DESC.',
        },
      },
    ],
    successMessage: {
      pl: 'Koszty na stole! Pani Halina: „Teraz zobaczmy, ile z tego zostaje w kasie”. 🧾',
      en: 'Costs on the table! Ms Halina: "Now let’s see how much of it stays in the till." 🧾',
    },
  },
  {
    // Trudność 5/5 w poziomie 2: podzapytanie w FROM + obliczenia na kolumnach. Druga połowa: marża z kosztu.
    id: 'margins',
    difficulty: 5,
    pack: 2,
    title: { pl: 'Na czym zarabiamy?', en: 'Where do we make money?' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Koszty już znamy. Teraz marża, czyli to, co zostaje nam z ceny drinka po zapłaceniu za składniki. Drink za 30 zł, którego składniki kosztują 10 zł, ma marżę 20 zł. Wynik posortuj od największej marży.',
      en: 'We know the costs now. Next is the margin: what is left of a drink’s price after paying for the ingredients. A 30 zł drink whose ingredients cost 10 zł has a 20 zł margin. Sort the result from the highest margin.',
    },
    task: {
      pl: 'Dla każdego koktajlu pokaż nazwę, koszt składników i marżę (price minus koszt), od największej marży. Szkielet zapytania czeka w edytorze w komentarzu /* ... */, a w nawiasie jest Twoje zapytanie z zadania 20. Usuń komentarz i uzupełnij luki ___.',
      en: 'For each cocktail show the name, the ingredient cost and the margin (price minus cost), highest margin first. A query skeleton is waiting in the editor inside a /* ... */ comment, with your query from task 20 in the brackets. Remove the comment and fill in the ___ gaps.',
    },
    columns: ['name', { pl: 'koszt', en: 'cost' }, { pl: 'marża', en: 'margin' }],
    starterSql: {
      pl: '-- Halina zapakowała koszty w nawias. Usuń /* */ i uzupełnij ___.\n/*\nSELECT k.*,\n       c.price - ___ AS margin\nFROM (\n  {{query:cocktail-cost}}\n) AS k\nJOIN cocktails c ON c.name = k.name\nORDER BY ___ DESC;\n*/\n',
      en: '-- Halina boxed the costs in brackets. Remove /* */, fill the ___.\n/*\nSELECT k.*,\n       c.price - ___ AS margin\nFROM (\n  {{query:cocktail-cost}}\n) AS k\nJOIN cocktails c ON c.name = k.name\nORDER BY ___ DESC;\n*/\n',
    },
    hints: [
      {
        pl: 'Usuń /* i */, to tylko komentarz. Zapytanie w nawiasie we FROM to podzapytanie: robot najpierw je wykonuje, a jego wynik (nazwa i koszt) traktuje jak zwykłą tabelę o nazwie k. k.* oznacza wszystkie kolumny tej tabeli. Do k dołączamy cocktails, bo tam jest cena.',
        en: 'Remove /* and */, it is just a comment. A query in brackets inside FROM is a subquery: the robot runs it first and treats its result (name and cost) as an ordinary table called k. k.* means all columns of that table. We join cocktails to k because that is where the price is.',
      },
      {
        pl: 'Pierwsza luka to koszt z tabeli k: k. i nazwa kolumny z kosztem, którą nadałeś w zadaniu 20 (np. k.cost). Druga luka to kolumna, po której sortujemy, żeby najbardziej opłacalne były na górze: margin.',
        en: 'The first gap is the cost from table k: k. plus the name you gave the cost column in task 20 (e.g. k.cost). The second gap is the column we sort by so the most profitable drinks are on top: margin.',
      },
      `SELECT k.*,
       ROUND(c.price - k.cost, 2) AS margin
FROM (
  SELECT c.name,
         ROUND(SUM(r.amount * i.price_per_unit), 2) AS cost
  FROM cocktails c
  JOIN recipes r ON r.cocktail_id = c.id
  JOIN ingredients i ON i.id = r.ingredient_id
  GROUP BY c.id, c.name
) AS k
JOIN cocktails c ON c.name = k.name
ORDER BY margin DESC;`,
    ],
    solution: `SELECT k.*,
       ROUND(c.price - k.cost, 2) AS margin
FROM (
  SELECT c.name,
         ROUND(SUM(r.amount * i.price_per_unit), 2) AS cost
  FROM cocktails c
  JOIN recipes r ON r.cocktail_id = c.id
  JOIN ingredients i ON i.id = r.ingredient_id
  GROUP BY c.id, c.name
) AS k
JOIN cocktails c ON c.name = k.name
ORDER BY margin DESC;`,
    check: { orderBy: [2] },
    mistakes: [
      {
        query: `SELECT c.name, SUM(r.amount * i.price_per_unit) AS cost, SUM(r.amount * i.price_per_unit) - c.price AS margin
FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id ORDER BY c.price - SUM(r.amount * i.price_per_unit) DESC;`,
        message: {
          pl: 'Marże wyszły na minusie, jakbyśmy dopłacali gościom! Odejmij odwrotnie: cena minus koszt.',
          en: 'The margins came out negative, as if we paid the guests! Subtract the other way round: price minus cost.',
        },
      },
      {
        query: `SELECT c.name, SUM(r.amount * i.price_per_unit) AS cost, c.price - SUM(r.amount * i.price_per_unit) AS margin
FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id ORDER BY cost DESC;`,
        message: {
          pl: 'Marże są dobre, ale lista dalej jest ułożona po koszcie, jak w zadaniu 20. Pani Halina chce na górze najbardziej opłacalne: ORDER BY margin DESC.',
          en: 'The margins are right, but the list is still sorted by cost, like in task 20. Ms Halina wants the most profitable on top: ORDER BY margin DESC.',
        },
      },
      {
        // Grupowanie także po składniku (np. GROUP BY c.name, i.name albo GROUP BY 1, 2 z nazwą składnika w SELECT).
        pattern: /group\s+by\b(?:(?!\border\b|\bhaving\b)[^;])*?(\bi\.\w+|ingredient_id\s*(,|$|\)|order)|\bingredient\b|\b1\s*,\s*2\b)/i,
        message: {
          pl: 'Księgowa dostała listę składników, a nie koktajli! Każdy koktajl ma być w jednym wierszu. Grupuj tylko po koktajlu i nie pokazuj nazwy składnika.',
          en: 'The accountant got a list of ingredients, not cocktails! Each cocktail should be one row. Group only by cocktail and leave the ingredient name out.',
        },
      },
      {
        query: `SELECT c.name, SUM(i.price_per_unit) AS cost, c.price - SUM(i.price_per_unit) AS margin
FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id ORDER BY margin DESC;`,
        message: {
          pl: 'Robot policzył cenę jednego mililitra każdego składnika, a nie całej porcji. Pomnóż price_per_unit przez amount.',
          en: 'The robot added up the price of a single ml of each ingredient, not the whole portion. Multiply price_per_unit by amount.',
        },
      },
      {
        query: `SELECT c.name, SUM(r.amount * i.price_per_unit) AS cost, c.price - SUM(r.amount * i.price_per_unit) AS margin
FROM cocktails c JOIN recipes r ON r.cocktail_id = c.id JOIN ingredients i ON i.id = r.ingredient_id
GROUP BY c.id ORDER BY margin;`,
        message: {
          pl: 'Liczby są dobre, ale na górze są najmniej opłacalne drinki. Posortuj malejąco: ORDER BY margin DESC.',
          en: 'The numbers are right, but the least profitable drinks are at the top. Sort descending: ORDER BY margin DESC.',
        },
      },
    ],
    successMessage: {
      pl: 'Old Fashioned wygrywa z marżą prawie 23 zł. Pani Halina: „Robot dostaje premię. W oleju”. 🛢️',
      en: 'Old Fashioned wins with a margin of almost 23 zł. Ms Halina: "The robot gets a bonus. In oil." 🛢️',
    },
  },
  {
    // Trudność 3/5 w poziomie 2: JOIN + GROUP BY + daty (Kamil, grudzień 2026: przed zadaniami o koszcie i marży, bo te są trudniejsze)
    id: 'yesterday-report',
    difficulty: 3,
    pack: 2,
    title: { pl: 'Raport dla managera', en: 'A report for the manager' },
    character: 'manager',
    sprite: 'pani-halina',
    speaker: { pl: 'Pani Halina, managerka', en: 'Ms Halina, the manager' },
    story: {
      pl: 'Dzień dobry. Dziś jest 13 grudnia. Potrzebuję na biurku raportu: ile sztuk każdego koktajlu sprzedaliśmy wczoraj, czyli 12 grudnia. Najlepiej sprzedające się na górze.',
      en: 'Good morning. Today is 13 December. I need a report on my desk: how many of each cocktail we sold yesterday, 12 December. Best sellers at the top.',
    },
    task: {
      pl: 'Dla każdego koktajlu sprzedanego 12.12.2026 pokaż jego nazwę i łączną liczbę sztuk (suma quantity), od największej sprzedaży.',
      en: 'For each cocktail sold on 2026-12-12, show its name and the total number sold (sum of quantity), highest first.',
    },
    columns: ['name', { pl: 'suma quantity', en: 'sum of quantity' }],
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
  ...basicsLevels,
];

/**
 * Kolejność zadań w grze.
 * Poziom 1 (łatwe–średnie, 15 zadań): po trzy zadania na każdą trudność 1–5, najwyżej jeden prosty JOIN.
 * Poziom 2 (średnie–trudne) zaczyna się od zadań z kilkoma JOIN-ami.
 * Poziom 3 (bardzo trudne) zaczyna się od serii „Awaria robota” (DML, jak na końcu ścieżki nauki).
 */
const LEVEL_ORDER = [
  // Poziom 1
  'menu', 'menu-board', 'glass-inventory',
  'no-alcohol', 'budget', 'top-three',
  'shaken-budget', 'stemmed-glasses', 'price-range',
  'margarita-fan', 'missing-tips', 'menu-stats',
  'glass-count', 'regulars', 'receipt',
  // Poziom 2
  'mojito-recipe', 'rum-lover', 'sour-drinks',
  'yesterday-report', 'cocktail-cost', 'margins',
  // Poziom 3: seria „Awaria robota” (DML: INSERT, UPDATE, DELETE), potem CTE i funkcje okna
  ...breakdownLevels.map((l) => l.id),
];

const byId = new Map(allLevels.map((l) => [l.id, l]));
if (byId.size !== LEVEL_ORDER.length) throw new Error('LEVEL_ORDER nie zawiera wszystkich zadań');
export const levels: Level[] = LEVEL_ORDER.map((id) => {
  const level = byId.get(id);
  if (!level) throw new Error(`Brak zadania o id ${id}`);
  return level;
});
