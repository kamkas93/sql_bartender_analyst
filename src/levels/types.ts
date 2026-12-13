import type { CheckOptions } from '../game/checker';

export type Character = 'guest' | 'manager' | 'robot';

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
  /** Tekst startowy w edytorze. */
  starterSql?: string;
  /** Komunikat po zaliczeniu. */
  successMessage: string;
}
