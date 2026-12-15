# SQL Bartender Analyst

## Wygląd

- Kolory, czcionki, odstępy, zaokrąglenia i cienie są tylko w `src/theme.css` (zmienne CSS).
  W `src/styles.css` i komponentach używaj `var(--...)`, nie wpisuj kolorów ani czcionek na sztywno.
  Nowy kolor lub rozmiar dodaj najpierw do `theme.css`.
- Styl: czysty, nowoczesny interfejs z akcentami pixel art. Pixel art (klasa `.pixel`) tylko dla
  postaci, logo, Mapy zaplecza i specjalnych okien. Szczegóły: `docs/STYLE_GUIDE.md`.
- Trzy czcionki: `--font-ui` (tekst i przyciski), `--font-pixel` (akcenty `.pixel`), `--font-code` (SQL).
