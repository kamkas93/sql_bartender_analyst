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
  db/seed.sql        # schemat i dane startowe po polsku (koktajle, składniki, przepisy, zamówienia)
  db/seed.en.sql     # to samo po angielsku (nazwy składników, kategorie, szkło, metody)
  i18n.ts            # teksty interfejsu PL/EN i zapamiętany wybór języka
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

## Hosting (GitHub Pages)

Każdy push do `main` buduje grę i publikuje ją na https://kamkas93.github.io/sql_bartender_analyst_the_game/
(workflow `.github/workflows/deploy.yml`). Jednorazowo trzeba włączyć Pages:
Settings → Pages → Build and deployment → Source: **GitHub Actions**.

## Odblokowywanie zadań i tryb DEV

Kolejne zadanie otwiera się dopiero po rozwiązaniu poprzedniego (zablokowane mają 🔒).
Tryb DEV odblokowuje wszystkie zadania i ma przełącznik „🛠 DEV” w nagłówku:

- w `npm run dev` jest dostępny i domyślnie włączony,
- w zbudowanej wersji (np. na hostingu) jest ukryty; pokazuje się tylko po dopisaniu `?dev=1` do adresu.

## Wersja językowa (PL / EN)

Przełącznik PL/EN jest w prawym górnym rogu, a wybór zapisuje się w przeglądarce.
Każdy język ma własną wersję bazy: po angielsku składniki to np. „White rum” zamiast „Biały rum”.
Nazwy koktajli, liczby i daty są takie same w obu wersjach.

Obie bazy generuje skrypt `tools/generate-seeds.py`. Żeby zmienić dane, edytuj skrypt i uruchom
`python3 tools/generate-seeds.py`, dzięki czemu oba pliki zostaną zgodne.

## Zadania i trudność

Poziom 1 (łatwe–średnie) ma 15 zadań, po trzy na każdą trudność. Kończy się na jednym prostym JOIN-ie:

| Trudność | Zadania | Czego uczą |
|---|---|---|
| ★ | Pierwszy gość, Tablica przy wejściu, Spis szkła | SELECT, aliasy AS, DISTINCT |
| ★★ | Kierowca, Ograniczony budżet, Tylko to, co najlepsze | WHERE, ORDER BY, ORDER BY DESC + LIMIT |
| ★★★ | Wstrząśnięte, nie zamieszane, Krytyk i kieliszki, Składka na drinki | AND, IN, BETWEEN |
| ★★★★ | Fanka Margarity, Zaginione napiwki, Karta w liczbach | LIKE z %, IS NULL, COUNT/AVG/MIN/MAX |
| ★★★★★ | Braki w szkle, Stali bywalcy, Paragon z numerkami | GROUP BY + COUNT(*), HAVING, pierwszy JOIN (dwie tabele) |

Poziom 2 (średnie–trudne) ma własną skalę trudności 1–5 i jest w przebudowie (plan: JOIN-y, w tym LEFT JOIN, funkcje, CASE, GROUP BY/HAVING, UNION, podzapytania):

| Trudność | Zadania | Czego uczą |
|---|---|---|
| ★ | Robot zapomniał przepisu, Pirat przy barze | JOIN trzech tabel, JOIN + LIKE + DISTINCT |
| ★★ | Coś kwaśnego | IN + JOIN + DISTINCT |
| ★★★★ | Na czym zarabiamy? | JOIN + GROUP BY, obliczenia i marże |
| ★★★★★ | Raport dla managera | JOIN + GROUP BY + daty |

Poziom 3 (bardzo trudne) zaczyna się od serii „Awaria robota”, bo zmiany danych (DML) są na końcu ścieżki nauki. Później dojdą CTE i funkcje okna:

| Trudność | Zadania | Czego uczą |
|---|---|---|
| ★ | Awaria! Sprawdź przepis, Do shakera! | JOIN trzech tabel, INSERT … VALUES |
| ★★ | Ups, ręka się omsknęła, Wstrząśnięte czy zmieszane? | UPDATE i DELETE z WHERE, INSERT … SELECT |
| ★★★ | Przelej do kieliszka, Robot wraca | INSERT … SELECT + DELETE, JOIN czterech tabel |

Kolejność zadań w grze ustala lista `LEVEL_ORDER` na końcu `src/levels/levels.ts`
(proste zadania poziomu 1 dopisane w grudniu 2026 są w `src/levels/basics.ts`).

### Seria „Awaria robota” (poziom 3, zadania 21–26)

Robot RX-8 ma awarię, a gracz ręcznie robi Gimleta dla krytyka Pana Zenona, zmieniając dane
w tabelach roboczych `shaker`, `prep` i `glass` (`src/levels/breakdown.ts`, `src/game/workbench.ts`).
Stan tych tabel zostaje między poleceniami, a „🚰 Wylej do zlewu” (`DELETE FROM shaker;`) i „↺ Od nowa” go czyszczą.

Takie zadania mają dodatkowe pola:

- `setup`: SQL wykonywany na starcie (tworzy tabele robocze, np. wypełnia shaker),
- `stateQuery`: zapytanie odczytujące stan; gra porównuje stan gracza ze stanem po wykonaniu `solution`,
- `diffTable`: `'shaker'` lub `'glass'`, wtedy robot wypisuje różnice składnik po składniku („za dużo: Biały rum…”),
- `event: 'breakdown'`: czerwony baner awarii; w `mistakes` pole `query` to błędne polecenia zmieniające dane.

Nowe zadanie oznacz polami `pack` (poziom gry) i `difficulty`. Gdy `solution` porównuje nazwy składników
(różne w PL i EN), podaj je jako `{ pl: '…', en: '…' }`; to samo dotyczy `query` w `mistakes`.

### Mapa zaplecza

Przycisk „🗺️ Mapa zaplecza” w panelu „Zaplecze” otwiera diagram tabel poziomu (kolumny, PK, FK, relacje 1/*),
bez wpływu na napiwek. Kolumny i klucze są czytane z bazy (`PRAGMA table_info` i `foreign_key_list`), a to,
które tabele pokazać na danym poziomie i gdzie je narysować, ustala `src/game/backroomMap.ts`.
Tabele z rozwiązania bieżącego zadania są podświetlone. Czcionka: Pixelify Sans (licencja OFL, `@fontsource/pixelify-sans`).

## Jak dodać własne zadanie

Dopisz obiekt do tablicy w `src/levels/levels.ts` i wstaw jego `id` w odpowiednie miejsce listy `LEVEL_ORDER`:

```ts
{
  // Trudność 4/5
  id: 'gin-lover',                 // unikalny identyfikator
  difficulty: 4,                   // 1–5 w obrębie poziomu, widoczne w grze jako gwiazdki
  pack: 1,                         // 1 = łatwe–średnie, 2 = średnie–trudne, 3 = bardzo trudne
  title: { pl: 'Fan ginu', en: 'Gin lover' },
  character: 'guest',              // 'guest' | 'manager' | 'robot'
  avatar: '🧔',                     // opcjonalnie: własna ikonka postaci
  speaker: { pl: 'Filip, stolik 5', en: 'Filip, table 5' },
  story: { pl: 'Uwielbiam gin! Co macie z ginem?', en: 'I love gin! What do you have with gin?' },
  task: { pl: 'Pokaż nazwy koktajli zawierających gin.', en: 'Show the names of cocktails that contain gin.' },
  columns: ['name'],              // opcjonalnie: kolumny wyniku (przycisk „Pokaż kolumny wyniku”; domyślnie z wyniku solution)
  hints: [
    { pl: 'Podpowiedź 1', en: 'Hint 1' },
    'SELECT ...',                  // zwykły string = ten sam tekst w obu językach (np. SQL)
  ],
  solution: `SELECT c.name FROM cocktails c
JOIN recipes r ON r.cocktail_id = c.id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE i.name = 'Gin';`,
  successMessage: { pl: 'Filip dostaje Negroni i jest zachwycony.', en: 'Filip gets a Negroni and is delighted.' },
}
```

Rozwiązanie musi działać na obu bazach, więc porównuj w nim nazwy koktajli (wspólne), a nie składników. Gra uruchamia zapytanie gracza i `solution`, a potem porównuje wyniki. Domyślnie nazwy kolumn
i kolejność wierszy nie mają znaczenia. Opcje w polu `check`:

- `orderBy: [1]`: wiersze muszą być posortowane wg kolumny o indeksie 1 (liczone od 0); remisy mogą być w dowolnej kolejności,
- `checkColumnNames: true`: nazwy kolumn muszą się zgadzać (np. gdy zadanie wymaga aliasu),
- `anyColumnOrder: true`: kolumny mogą być w dowolnej kolejności (np. `COUNT(*), glass` zamiast `glass, COUNT(*)`); indeksy w `orderBy` dotyczą kolumn z `solution`. Włączone w „Kierowca” i „Braki w szkle”. W pozostałych zadaniach gra przy dobrych danych w złej kolejności kolumn pisze wprost: „Prawie dobrze! … Ustaw je tak: …”.

### Typowe błędy z podpowiedziami

Pole `mistakes` pozwala zamienić ogólny komunikat („oczekiwano 5 wierszy”) na podpowiedź w klimacie gry:

```ts
mistakes: [
  {
    // błędne zapytanie: jeśli wynik gracza jest taki sam, pokazujemy message
    query: `SELECT ... JOIN cocktails c ON c.id = i.id ...`,
    message: { pl: 'Robot pomylił numery koktajli z numerami składników!', en: 'The robot mixed up cocktail and ingredient numbers!' },
  },
  {
    // albo wzorzec szukany w tekście zapytania gracza
    pattern: /ordered_at\s*=\s*'2026-12-12'/i,
    message: { pl: 'Kolumna ordered_at zawiera też godzinę...', en: 'The ordered_at column also holds the time...' },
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

Po dodaniu poziomu uruchom `npm test`: test sprawdza, że rozwiązanie działa, ostatnia podpowiedź jest poprawna, każdy błąd z `mistakes` jest faktycznie błędny i rozpoznawany, a wszystkie teksty mają wersję PL i EN.

Postęp gracza zapisuje się w `localStorage` przeglądarki. Przycisk „🍸 Nowa zmiana” (po potwierdzeniu) czyści postęp, a numerki u góry pozwalają przejść do dowolnego zadania.

## Grafika robota (pixel art)

Po uruchomieniu zapytania w rogu ekranu (na telefonie u góry) na ok. 2 s pojawia się robot: potrząsa shakerem, a potem cieszy się z dobrej odpowiedzi albo iskrzy przy błędzie. Klatki animacji to zwykłe pliki PNG w `public/sprites/robot/`:

| Plik | Kiedy jest pokazywany |
|---|---|
| `shake1.png`, `shake2.png` | na zmianę, 6 klatek po 120 ms (potrząsanie shakerem) |
| `success.png` | dobra odpowiedź |
| `fail.png` | błąd w zapytaniu albo zła odpowiedź |
| `idle.png` | zwykłe „Tylko uruchom” / „Wykonaj” bez sprawdzania |

Wymagania: kwadratowy PNG z przezroczystym tłem, najlepiej **32×32** (może być też 16×16 lub 64×64). Gra powiększa go do 96×96 px (64×64 na telefonie) bez rozmywania (`image-rendering: pixelated`), więc rozmiar powinien dzielić 96 bez reszty. Żeby podmienić grafikę, nadpisz pliki o tych samych nazwach i zrób commit. Obecne klatki to tylko szkic narysowany skryptem `tools/make-placeholder-sprites.py`.

Gdy w systemie włączone jest „ograniczenie ruchu”, robot od razu pokazuje wynik, bez potrząsania i konfetti.

## Postacie (pixel art)

W dymku z wypowiedzią zamiast emoji stoi animowana postać. Każda ma swój folder w `public/sprites/characters/` z czterema klatkami PNG 32×32:

| Plik | Kiedy jest pokazywany |
|---|---|
| `gesture1.png`, `gesture2.png` | na zmianę na początku pętli (macha, uśmiecha się, pobrzękuje kluczykami…) |
| `idle.png` | postać stoi |
| `blink.png` | mrugnięcie co jakiś czas |

Pętla trwa ok. 5 s (klatka po 250 ms). Gra powiększa klatki do 64×64 px (48×48 na telefonie). Postacie: `pani-halina`, `pan-zenon`, `ania`, `bartek`, `celina`, `gosia`, `leon`, `jack`, `rx-8` (robot w dymku, macha ręką) i `rx-8-awaria` (robot z iskrzącym łokciem w zadaniach z awarią). Klatki RX-8 rysuje ten sam skrypt z elementów robota z shakera. Zadanie wskazuje postać polem `sprite` (np. `sprite: 'gosia'`), a pole `audience` pokazuje kogoś, kto przygląda się z boku: tak przy awarii robota przy barze siedzi Pan Zenon. Nową postać dopisz do `CHARACTER_SPRITES` w `src/levels/types.ts`; `npm test` sprawdza, czy ma wszystkie klatki. Obecne rysunki to szkic ze skryptu `tools/make-character-sprites.py`: podmień pliki na własne (te same nazwy).

## Prawa autorskie / Copyright

© 2026 Kamil Kasiński. Wszelkie prawa zastrzeżone. Możesz grać na [oficjalnej stronie](https://kamkas93.github.io/sql_bartender_analyst_the_game/) i przeglądać kod, ale bez pisemnej zgody autora nie wolno kopiować, modyfikować, rozpowszechniać ani publikować gry lub jej części. Szczegóły w pliku [LICENSE](LICENSE). Biblioteki zewnętrzne zachowują swoje licencje open source (lista w `public/THIRD_PARTY_LICENSES.txt`, generowana przez `node tools/third-party-licenses.mjs`).

© 2026 Kamil Kasiński. All rights reserved. See [LICENSE](LICENSE).
