# Przewodnik stylu: SQL Bartender Analyst

Krótko: **czysta, nowoczesna gra z akcentami pixel art.** Wszystkie kolory, czcionki,
odstępy, zaokrąglenia i cienie są w jednym pliku: [`src/theme.css`](../src/theme.css).

## Jak zmienić wygląd

1. Otwórz `src/theme.css`.
2. Zmień wartość zmiennej, np. `--color-accent: #f2a541;` na inny kolor.
3. Zapisz. Gra w `npm run dev` odświeży się sama i zmiana będzie widoczna wszędzie.

W `src/styles.css` nie wpisujemy kolorów ani czcionek na sztywno (np. `#f2a541`,
`font-family: Arial`), tylko zmienne: `var(--color-accent)`, `var(--font-ui)`.
Potrzebujesz nowego koloru? Dodaj go najpierw do `theme.css` z krótkim opisem.

## Kolory

| Zmienna | Do czego |
|---|---|
| `--color-bg` | tło strony |
| `--color-surface` | panele |
| `--color-surface-raised` | dymek postaci, najechanie myszką |
| `--color-surface-sunken` | wnęki w panelu: podpowiedzi, edytor, stanowiska |
| `--color-text` / `--color-text-muted` | zwykły tekst / tekst pomocniczy |
| `--color-accent` | pomarańczowy akcent: główny przycisk, gwiazdki, aktywne rzeczy |
| `--color-accent-soft` | ciemne tło pod akcentem (treść zadania) |
| `--color-ok` / `--color-bad` | dobrze / źle (wynik, robot, alarm) |
| `--color-info` | niebieski: klucze obce i strzałki na Mapie zaplecza |

Każdy kolor stanu ma wersję `-soft` (ciemne tło) i czasem `-bright` (jasny tekst).

## Czcionki (tylko trzy)

| Zmienna | Czcionka | Gdzie |
|---|---|---|
| `--font-ui` | Inter | cały zwykły tekst, przyciski, nagłówki paneli, podpowiedzi |
| `--font-pixel` | Pixelify Sans (cyfry: Silkscreen) | logo gry i elementy pixel art (klasa `.pixel`) |
| `--font-code` | JetBrains Mono | to, co jest SQL-em: edytor, nazwy tabel i kolumn, `<code>` |

Ligatury są wyłączone, żeby `<=` wyglądało jak `<=`, a nie jak `≤`.

## Dwa „światy”: czysty i pixel art

**Czysty (domyślny):** zaokrąglone rogi (`--radius-sm/md/lg`), miękki cień, czcionka UI.
Tak wyglądają panele, przyciski, numerki zadań, edytor i wynik.

**Pixel art (akcent):** dodaj klasę `pixel` do elementu. Dostaje ostre rogi
(`--radius-pixel`), twardy cień (`--shadow-pixel-*`) i pikselową czcionkę w nagłówkach
i przyciskach. Używają jej:

- okna Zasady gry i Napiwki (`Welcome.tsx`),
- Mapa zaplecza (`BackroomMap.tsx`),
- robot z shakerem (`RobotShaker.tsx`),
- alarm „Awaria robota” (`App.tsx`),
- logo gry (`h1`).

Postacie i robot to zawsze pixel art (PNG z `image-rendering: pixelated`).

Zasada: pixel art tam, gdzie jest „coś specjalnego” (postać, okno fabuły, mapa, alarm).
Tam, gdzie gracz pracuje (zadanie, edytor, wynik), wygląd zostaje czysty i czytelny.

## Rozmiary, odstępy, zaokrąglenia

- Tekst: `--text-xs` (0.75rem) … `--text-2xl` (1.6rem), edytor `--text-code`.
- Odstępy co 4 px: `--space-1` (4px) … `--space-5` (24px).
- Zaokrąglenia: `--radius-sm` 6px, `--radius-md` 8px, `--radius-lg` 12px, `--radius-pill`, `--radius-pixel` 0.
