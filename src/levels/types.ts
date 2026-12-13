import type { CheckOptions } from '../game/checker';
import type { Text } from '../i18n';

export type Character = 'guest' | 'manager' | 'robot';

/**
 * Typowy błąd gracza i podpowiedź, która go wyjaśnia.
 * Błąd rozpoznajemy na dwa sposoby (wystarczy jeden):
 * - `query`: przykładowe błędne zapytanie; jeśli wynik gracza jest taki sam jak jego wynik, pokazujemy `message`,
 * - `pattern`: wyrażenie regularne sprawdzane na tekście zapytania gracza (dodaj flagę i, np. /price\s*</i).
 */
export interface Mistake {
  query?: string;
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
   * Poziom trudności 1–5. Paczka 1: 1 = pierwszy SELECT, 2 = WHERE/ORDER BY/LIKE,
   * 3 = funkcje agregujące i GROUP BY, 4 = JOIN, 5 = JOIN + GROUP BY + obliczenia.
   */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** Kto zleca zadanie: gość, manager albo sam robot. */
  character: Character;
  /** Własna ikonka postaci (emoji). Domyślnie zależy od `character`. */
  avatar?: string;
  /** Imię postaci wyświetlane w dymku. */
  speaker: Text;
  /** Wypowiedź postaci (fabuła). */
  story: Text;
  /** Konkretne polecenie dla gracza: co ma zwrócić zapytanie. */
  task: Text;
  /** Podpowiedzi odkrywane po kolei. */
  hints: Text[];
  /** Zapytanie wzorcowe: wynik gracza porównujemy z jego wynikiem. */
  solution: string;
  check?: CheckOptions;
  /** Typowe błędy z podpowiedziami w klimacie gry, pokazywane zamiast ogólnego komunikatu. */
  mistakes?: Mistake[];
  /** Tekst startowy w edytorze. */
  starterSql?: Text;
  /** Komunikat po zaliczeniu. */
  successMessage: Text;
}
