import type { CheckOptions } from '../game/checker';
import type { Text } from '../i18n';

export type Character = 'guest' | 'manager' | 'robot';

/** Postacie narysowane w pixel art (foldery w public/sprites/characters/). */
export const CHARACTER_SPRITES = ['pani-halina', 'pan-zenon', 'ania', 'bartek', 'celina', 'gosia', 'ula', 'leon', 'jack', 'rx-8', 'rx-8-awaria'] as const;
export type CharacterSprite = (typeof CHARACTER_SPRITES)[number];

/**
 * Typowy błąd gracza i podpowiedź, która go wyjaśnia.
 * Błąd rozpoznajemy na dwa sposoby (wystarczy jeden):
 * - `query`: przykładowe błędne zapytanie; jeśli wynik gracza jest taki sam jak jego wynik, pokazujemy `message`,
 * - `pattern`: wyrażenie regularne sprawdzane na tekście zapytania gracza (dodaj flagę i, np. /price\s*</i).
 */
export interface Mistake {
  query?: Text;
  pattern?: RegExp;
  message: Text;
}

/**
 * Pola typu Text podajesz jako { pl: '…', en: '…' }.
 * Zwykły string oznacza ten sam tekst w obu językach (przydatne np. dla SQL).
 */
export interface Level {
  id: string;
  title: Text;
  /**
   * Trudność 1–5 (gwiazdki), liczona w obrębie poziomu gry (pole `pack`).
   * Poziom 1: 1 = SELECT/AS/DISTINCT, 2 = WHERE/ORDER BY/LIMIT, 3 = AND/IN/BETWEEN,
   * 4 = LIKE/IS NULL/funkcje agregujące, 5 = GROUP BY/HAVING i jeden prosty JOIN.
   */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /**
   * Poziom gry (w kodzie „pack”): 1 = łatwe–średnie, 2 = średnie–trudne, 3 = bardzo trudne.
   * Poziom 1 ma po trzy zadania na każdą trudność; w kolejnych jest najwyżej trzy na trudność.
   */
  pack: 1 | 2 | 3;
  /** Kto zleca zadanie: gość, manager albo sam robot. */
  character: Character;
  /** Własna ikonka postaci (emoji). Domyślnie zależy od `character`. */
  avatar?: string;
  /**
   * Animowana postać pixel art zamiast emoji: nazwa folderu w public/sprites/characters/
   * (np. 'pani-halina'). Gdy brak, pokazujemy `avatar` albo emoji zależne od `character`.
   */
  sprite?: CharacterSprite;
  /** Postać, która przygląda się zadaniu przy barze (np. Pan Zenon podczas awarii robota). */
  audience?: { sprite: CharacterSprite; name: Text };
  /** Imię postaci wyświetlane w dymku. */
  speaker: Text;
  /** Wypowiedź postaci (fabuła). */
  story: Text;
  /** Konkretne polecenie dla gracza: co ma zwrócić zapytanie. */
  task: Text;
  /**
   * Nazwy kolumn wyniku pokazywane pod poleceniem („Kolumny wyniku: …”).
   * Domyślnie brane z wyniku `solution`; podaj własne, gdy tam są np. COUNT(*) albo aliasy.
   */
  columns?: Text[];
  /** Podpowiedzi odkrywane po kolei. */
  hints: Text[];
  /**
   * Zapytanie wzorcowe: wynik gracza porównujemy z jego wynikiem.
   * Jeśli porównuje nazwy składników (różne w PL i EN), podaj { pl, en }.
   */
  solution: Text;
  check?: CheckOptions;
  /** Typowe błędy z podpowiedziami w klimacie gry, pokazywane zamiast ogólnego komunikatu. */
  mistakes?: Mistake[];
  /** Tekst startowy w edytorze. {{query:<id>}} wstawia zapytanie gracza z zadania <id> (albo jego rozwiązanie). */
  starterSql?: Text;
  /** Komunikat po zaliczeniu. */
  successMessage: Text;

  // ── Zadania, w których gracz zmienia dane (INSERT/UPDATE/DELETE) ──
  /**
   * SQL wykonywany przy starcie zadania (np. tworzy tabele robocze i wypełnia shaker).
   * Jeśli jest ustawiony, stan bazy zostaje między poleceniami gracza aż do „Od nowa”.
   */
  setup?: Text;
  /**
   * Zapytanie odczytujące stan po zmianach. Jeśli jest ustawione, zadanie sprawdza STAN bazy:
   * porównujemy wynik stateQuery u gracza z wynikiem po wykonaniu `solution` na świeżej bazie.
   * Wtedy `query` w `mistakes` to błędne polecenia zmieniające dane.
   */
  stateQuery?: string;
  /** Tabela (shaker/glass), dla której robot wypisze różnice składnik po składniku. */
  diffTable?: 'shaker' | 'glass';
  /** Wydarzenie specjalne, np. seria „Awaria robota”, ze swoim wyglądem. */
  event?: 'breakdown';
}
