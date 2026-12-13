# 🍸 SQL Bartender Analyst

Edukacyjna gra przeglądarkowa: sterujesz robotem-barmanem, pisząc zapytania SQL do bazy z koktajlami,
składnikami, przepisami i sprzedażą. Goście zamawiają drinki, a managerka prosi o raporty.

Cała baza (SQLite przez [sql.js](https://sql.js.org)) działa w przeglądarce, bez żadnego serwera.

## Uruchomienie (VS Code + terminal)

Potrzebujesz [Node.js](https://nodejs.org) w wersji 20 lub nowszej (`node -v`).

```bash
git clone https://github.com/kamkas93/sql_bartender_analyst_the_game.git
cd sql_bartender_analyst_the_game
npm install      # raz, instaluje zależności
npm run dev      # uruchamia grę, otwórz adres z terminala (zwykle http://localhost:5173)
```

Inne polecenia:

| Polecenie | Co robi |
|-----------|---------|
| `npm test` | sprawdza, czy rozwiązania wszystkich poziomów działają |
| `npm run build` | buduje wersję produkcyjną do folderu `dist/` |
| `npm run preview` | podgląd zbudowanej wersji |

## Struktura projektu

```
src/
  db/seed.sql        # schemat i dane startowe (koktajle, składniki, przepisy, zamówienia)
  db/database.ts     # uruchamianie zapytań, każde na świeżej kopii bazy
  levels/levels.ts   # lista zadań — tu dopisujesz nowe poziomy
  game/checker.ts    # porównanie wyniku gracza z wynikiem zapytania wzorcowego
  App.tsx            # interfejs gry
```

### Tabele

- `cocktails`: koktajle w karcie (nazwa, szkło, metoda, cena, czy z alkoholem)
- `ingredients`: składniki (kategoria, jednostka, koszt jednostki, % alkoholu, stan magazynu)
- `recipes`: przepisy: który składnik i ile wchodzi do którego koktajlu
- `orders`: zamówienia (data i godzina, stolik, gość)
- `order_items`: pozycje zamówień (koktajl, liczba sztuk)

W grze „dziś” to 13 grudnia 2026, a zamówienia są z 11, 12 i 13 grudnia.

Kolumny tekstowe mają `COLLATE NOCASE`, więc `WHERE name = 'mojito'` znajdzie „Mojito”. Uwaga: SQLite ignoruje wielkość liter tylko dla liter łacińskich bez ogonków (A–Z).

## Jak dodać własne zadanie

Dopisz obiekt na końcu tablicy w `src/levels/levels.ts`:

```ts
{
  id: 'gin-lover',                 // unikalny identyfikator
  title: 'Fan ginu',
  character: 'guest',              // 'guest' | 'manager' | 'robot'
  speaker: 'Filip, stolik 5',
  story: 'Uwielbiam gin! Co macie z ginem?',
  task: 'Pokaż nazwy koktajli zawierających gin.',
  hints: ['Podpowiedź 1', 'Podpowiedź 2', 'Ostatnia podpowiedź = pełne rozwiązanie'],
  solution: `SELECT c.name FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE i.name = 'Gin';`,
  successMessage: 'Filip dostaje Negroni i jest zachwycony.',
}
```

Gra uruchamia zapytanie gracza i `solution`, a potem porównuje wyniki. Domyślnie nazwy kolumn
i kolejność wierszy nie mają znaczenia. Opcje w polu `check`:

- `orderBy: [1]`: wiersze muszą być posortowane wg kolumny o indeksie 1 (liczone od 0); remisy mogą być w dowolnej kolejności,
- `checkColumnNames: true`: nazwy kolumn muszą się zgadzać (np. gdy zadanie wymaga aliasu).

### Typowe błędy z podpowiedziami

Pole `mistakes` pozwala zamienić ogólny komunikat („oczekiwano 5 wierszy”) na podpowiedź w klimacie gry:

```ts
mistakes: [
  {
    // błędne zapytanie: jeśli wynik gracza jest taki sam, pokazujemy message
    query: `SELECT ... JOIN cocktails c ON c.id = i.id ...`,
    message: 'Robot pomylił numery koktajli z numerami składników!',
  },
  {
    // albo wzorzec szukany w tekście zapytania gracza
    pattern: /ordered_at\s*=\s*'2026-12-12'/i,
    message: 'Kolumna ordered_at zawiera też godzinę...',
  },
],
```

Porównanie po wyniku (`query`) działa niezależnie od aliasów i formatowania gracza, więc zwykle jest lepsze niż `pattern`.

### Ogólne podpowiedzi robota

Niezależnie od zadania robot (`src/game/robotHelp.ts`):

- tłumaczy błędy SQLite i podpowiada najbliższą nazwę („Nie znam kolumny „nmae”. Chodziło Ci o „name”?”),
- wyłapuje podejrzane fragmenty: znak działania lub brak porównania w `ON`, kolumnę `*_at` (data z godziną) porównaną bez `date()`, `= NULL`,
- ostrzega, gdy wynik ma więcej wierszy niż największa tabela (prawdopodobnie zły warunek JOIN).

Podpowiedzi z `mistakes` w zadaniu mają pierwszeństwo przed tymi ogólnymi.

Po dodaniu poziomu uruchom `npm test`: test sprawdza, że rozwiązanie działa, ostatnia podpowiedź jest poprawna, a każdy błąd z `mistakes` jest faktycznie błędny i rozpoznawany.

Postęp gracza zapisuje się w `localStorage` przeglądarki. Przycisk „🍸 Nowa zmiana” (po potwierdzeniu) czyści postęp, a numerki u góry pozwalają przejść do dowolnego zadania.
