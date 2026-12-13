import type { CheckOptions } from '../game/checker';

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
  message: string;
}

export interface Level {
  id: string;
  title: string;
  /** Kto zleca zadanie: gość, manager albo sam robot. */
  character: Character;
  /** Imię postaci wyświetlane w dymku. */
  speaker: string;
  /** Wypowiedź postaci (fabuła). */
  story: string;
  /** Konkretne polecenie dla gracza: co ma zwrócić zapytanie. */
  task: string;
  /** Podpowiedzi odkrywane po kolei. */
  hints: string[];
  /** Zapytanie wzorcowe: wynik gracza porównujemy z jego wynikiem. */
  solution: string;
  check?: CheckOptions;
  /** Typowe błędy z podpowiedziami w klimacie gry, pokazywane zamiast ogólnego komunikatu. */
  mistakes?: Mistake[];
  /** Tekst startowy w edytorze. */
  starterSql?: string;
  /** Komunikat po zaliczeniu. */
  successMessage: string;
}
