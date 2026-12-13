import type { Level } from './types';
import { WORKBENCH_TABLES } from '../game/workbench';

/**
 * Seria „Awaria robota” (paczka 2, zadania powiązane fabularnie).
 * Robot RX-8 ma awarię, a gracz ręcznie przygotowuje Daiquiri dla krytyka kulinarnego,
 * zmieniając dane w tabelach roboczych: shaker → prep → glass.
 *
 * Daiquiri wg tabeli recipes: Biały rum (id 1) 60 ml, Sok z limonki (id 13) 25 ml, Syrop cukrowy (id 18) 15 ml.
 * Każde zadanie zaczyna od stanu opisanego w `setup`, więc da się je grać osobno.
 */

const SHAKER_STATE = 'SELECT ingredient_id, SUM(amount) FROM shaker GROUP BY ingredient_id;';
const DAIQUIRI_IN_SHAKER = 'INSERT INTO shaker VALUES (1, 60), (13, 25), (18, 15);';
const DAIQUIRI_PREP = "INSERT INTO prep SELECT method, glass FROM cocktails WHERE name = 'Daiquiri';";

const robot = {
  character: 'robot' as const,
  avatar: '💥',
  speaker: { pl: 'RX-8 (tryb awaryjny)', en: 'RX-8 (emergency mode)' },
  event: 'breakdown' as const,
  pack: 2 as const,
};

export const breakdownLevels: Level[] = [
  {
    // Trudność 2/5 w paczce 2: INSERT INTO ... VALUES
    id: 'breakdown-shaker',
    difficulty: 2,
    ...robot,
    title: { pl: 'Awaria! Do shakera', en: 'Breakdown! Into the shaker' },
    story: {
      pl: 'BZZT… KRZZ… Moje ramię zwarło się z dystrybutorem syropu i teraz z łokcia lecą iskry. 🔥 Przechodzę w tryb awaryjny. A przy barze siedzi Pan Zenon, najsurowszy krytyk kulinarny w mieście, i zamówił Daiquiri. Dziś to Ty jesteś moimi rękami. Ja umiem już tylko wykonywać polecenia SQL… i trochę dymić.',
      en: 'BZZT… KRZZ… My arm short-circuited with the syrup dispenser and now my elbow is throwing sparks. 🔥 Switching to emergency mode. And at the bar sits Mr Zenon, the harshest food critic in town, and he ordered a Daiquiri. Today you are my hands. All I can still do is run SQL commands… and smoke a little.',
    },
    task: {
      pl: 'Wrzuć do tabeli shaker składniki Daiquiri w ilościach z przepisu (tabela recipes). Każdy składnik to jeden wiersz (ingredient_id, amount). Na koniec kliknij „Gotowe, sprawdź!”.',
      en: 'Put the Daiquiri ingredients into the shaker table in the amounts from the recipe (recipes table). Each ingredient is one row (ingredient_id, amount). When done, click "Done, check it!".',
    },
    hints: [
      {
        pl: "Najpierw podejrzyj przepis:\nSELECT r.ingredient_id, r.amount FROM recipes r\nJOIN cocktails c ON c.id = r.cocktail_id\nWHERE c.name = 'Daiquiri';",
        en: "First peek at the recipe:\nSELECT r.ingredient_id, r.amount FROM recipes r\nJOIN cocktails c ON c.id = r.cocktail_id\nWHERE c.name = 'Daiquiri';",
      },
      {
        pl: 'Wiersze dodaje INSERT INTO tabela VALUES (…), (…); Jeden nawias to jeden składnik: (ingredient_id, amount).',
        en: 'Rows are added with INSERT INTO table VALUES (…), (…); One pair of brackets is one ingredient: (ingredient_id, amount).',
      },
      DAIQUIRI_IN_SHAKER,
    ],
    setup: WORKBENCH_TABLES,
    solution: DAIQUIRI_IN_SHAKER,
    stateQuery: SHAKER_STATE,
    diffTable: 'shaker',
    starterSql: { pl: '-- Shaker czeka. Ctrl+Enter wykonuje polecenie.\nINSERT INTO shaker VALUES ', en: '-- The shaker is waiting. Ctrl+Enter runs the command.\nINSERT INTO shaker VALUES ' },
    mistakes: [
      {
        query: 'INSERT INTO shaker VALUES (1, 50), (13, 25), (18, 20), (24, 8), (20, 80);',
        message: {
          pl: 'To przepis na Mojito! Mięta w shakerze do Daiquiri? Pan Zenon właśnie zapisał w kajeciku „barman pomylił bary”. Wylej do zlewu i spróbuj jeszcze raz.',
          en: 'That is the Mojito recipe! Mint in a Daiquiri shaker? Mr Zenon just wrote "bartender got lost" in his notebook. Pour it down the sink and try again.',
        },
      },
      {
        query: 'INSERT INTO shaker VALUES (1, 600), (13, 25), (18, 15);',
        message: {
          pl: '600 ml rumu?! Pan Zenon właśnie zamówił taksówkę… dla robota. O jedno zero za dużo. Popraw albo wylej do zlewu.',
          en: '600 ml of rum?! Mr Zenon just called a taxi… for the robot. One zero too many. Fix it or pour it down the sink.',
        },
      },
      {
        query: 'INSERT INTO shaker VALUES (1, 25), (13, 60), (18, 15);',
        message: {
          pl: 'Ilości się zamieniły: 60 ml soku z limonki i 25 ml rumu to raczej kwaśna lemoniada z nutą żalu. Sprawdź, która liczba należy do którego id.',
          en: 'The amounts got swapped: 60 ml of lime juice and 25 ml of rum is more of a sour lemonade with a hint of regret. Check which number belongs to which id.',
        },
      },
    ],
    successMessage: {
      pl: 'Shaker pełny! RX-8: „BZZT. Wykrywam idealne proporcje. Moje obwody są wzruszone”. 🔧',
      en: 'Shaker full! RX-8: "BZZT. Perfect proportions detected. My circuits are moved." 🔧',
    },
  },
  {
    // Trudność 2/5 w paczce 2: UPDATE i DELETE z WHERE
    id: 'breakdown-overpour',
    difficulty: 2,
    ...robot,
    title: { pl: 'Ups, ręka się omsknęła', en: 'Oops, my hand slipped' },
    story: {
      pl: 'KRZZT! Kiedy odwróciłeś się po lód, moje ramię dostało skurczu: dolało do shakera 100 ml rumu ekstra i chlusnęło sokiem pomarańczowym. Przepraszam. To był odruch. Pan Zenon niecierpliwie stuka łyżeczką o bar.',
      en: 'KRZZT! When you turned around for ice, my arm had a spasm: it poured an extra 100 ml of rum into the shaker and splashed in some orange juice. Sorry. It was a reflex. Mr Zenon is tapping his spoon on the bar impatiently.',
    },
    task: {
      pl: 'Napraw shaker: rumu (ingredient_id = 1) ma być 60 ml, a soku pomarańczowego (ingredient_id = 17) ma nie być wcale. Użyj UPDATE i DELETE, a potem kliknij „Gotowe, sprawdź!”.',
      en: 'Fix the shaker: there should be 60 ml of rum (ingredient_id = 1) and no orange juice (ingredient_id = 17) at all. Use UPDATE and DELETE, then click "Done, check it!".',
    },
    hints: [
      {
        pl: 'UPDATE tabela SET kolumna = wartość WHERE warunek; zmienia istniejące wiersze.',
        en: 'UPDATE table SET column = value WHERE condition; changes existing rows.',
      },
      {
        pl: 'DELETE FROM tabela WHERE warunek; usuwa wiersze. Uwaga: bez WHERE usuniesz WSZYSTKO!',
        en: 'DELETE FROM table WHERE condition; removes rows. Careful: without WHERE you delete EVERYTHING!',
      },
      'UPDATE shaker SET amount = 60 WHERE ingredient_id = 1;\nDELETE FROM shaker WHERE ingredient_id = 17;',
    ],
    setup: WORKBENCH_TABLES + 'INSERT INTO shaker VALUES (1, 160), (13, 25), (18, 15), (17, 40);',
    solution: 'UPDATE shaker SET amount = 60 WHERE ingredient_id = 1;\nDELETE FROM shaker WHERE ingredient_id = 17;',
    stateQuery: SHAKER_STATE,
    diffTable: 'shaker',
    mistakes: [
      {
        query: 'DELETE FROM shaker;',
        message: {
          pl: 'Chlup! Cały shaker poleciał do zlewu. DELETE bez WHERE usuwa wszystkie wiersze. Kliknij „Od nowa”, żeby odzyskać składniki (robot udaje, że tego nie widział).',
          en: 'Splash! The whole shaker went down the sink. DELETE without WHERE removes every row. Click "Start over" to get the ingredients back (the robot pretends it saw nothing).',
        },
      },
      {
        query: 'UPDATE shaker SET amount = 60;\nDELETE FROM shaker WHERE ingredient_id = 17;',
        message: {
          pl: 'UPDATE bez WHERE zmienił wszystkie wiersze: teraz w shakerze jest też 60 ml syropu. Pan Zenon dostał cukrzycy od samego patrzenia. Dodaj WHERE ingredient_id = 1.',
          en: 'UPDATE without WHERE changed every row: now there is 60 ml of syrup in the shaker too. Mr Zenon got a sugar rush just from looking. Add WHERE ingredient_id = 1.',
        },
      },
    ],
    successMessage: {
      pl: 'Proporcje uratowane! Pan Zenon przestaje stukać łyżeczką. To dobry znak… chyba. 🥄',
      en: 'Proportions saved! Mr Zenon stops tapping his spoon. That is a good sign… probably. 🥄',
    },
  },
  {
    // Trudność 3/5 w paczce 2: INSERT ... SELECT (albo VALUES)
    id: 'breakdown-method',
    difficulty: 3,
    ...robot,
    title: { pl: 'Wstrząśnięte czy zmieszane?', en: 'Shaken or stirred?' },
    story: {
      pl: 'BZZT. Moduł „wiedza barmańska” uszkodzony. Pamiętam tylko, że tabela prep czeka na dwie rzeczy: metodę przygotowania i rodzaj szkła. Jak to było z Daiquiri? Wstrząsane? Mieszane? Podawane w kaloszu? 👢',
      en: 'BZZT. "Bartending knowledge" module damaged. All I remember is that the prep table needs two things: the preparation method and the glass type. How was it with the Daiquiri? Shaken? Stirred? Served in a rubber boot? 👢',
    },
    task: {
      pl: 'Dodaj do tabeli prep jeden wiersz z metodą (method) i szkłem (glass) dla Daiquiri. Prawidłowe wartości są w tabeli cocktails. Na koniec „Gotowe, sprawdź!”.',
      en: 'Add one row to the prep table with the method and glass for the Daiquiri. The correct values are in the cocktails table. Then "Done, check it!".',
    },
    hints: [
      "SELECT method, glass FROM cocktails WHERE name = 'Daiquiri';",
      {
        pl: 'Możesz przepisać wartości ręcznie (INSERT INTO prep VALUES (…, …)) albo skopiować je od razu: INSERT INTO prep SELECT … FROM cocktails WHERE …',
        en: 'You can type the values by hand (INSERT INTO prep VALUES (…, …)) or copy them straight away: INSERT INTO prep SELECT … FROM cocktails WHERE …',
      },
      DAIQUIRI_PREP,
    ],
    setup: WORKBENCH_TABLES + DAIQUIRI_IN_SHAKER,
    solution: DAIQUIRI_PREP,
    stateQuery: 'SELECT method, glass FROM prep;',
    mistakes: [
      {
        query: { pl: "INSERT INTO prep VALUES ('budowany', 'coupe');", en: "INSERT INTO prep VALUES ('built', 'coupe');" },
        message: {
          pl: 'Daiquiri budowane prosto w kieliszku? Pan Zenon unosi brew tak wysoko, że prawie spada mu monokl. Daiquiri się wstrząsa!',
          en: 'A Daiquiri built straight in the glass? Mr Zenon raises an eyebrow so high his monocle nearly falls out. A Daiquiri is shaken!',
        },
      },
      {
        query: { pl: "INSERT INTO prep VALUES ('wstrząsany', 'highball');", en: "INSERT INTO prep VALUES ('shaken', 'highball');" },
        message: {
          pl: 'Daiquiri w wysokiej szklance highball wygląda jak smutna lemoniada. Ten drink podaje się w kieliszku coupe.',
          en: 'A Daiquiri in a tall highball glass looks like a sad lemonade. This drink is served in a coupe.',
        },
      },
      {
        query: "INSERT INTO prep SELECT method, glass FROM cocktails WHERE name = 'Mojito';",
        message: {
          pl: 'To ustawienia dla Mojito! RX-8 ma już pustkę w pamięci, nie dokładaj mu zamieszania. Szukamy Daiquiri.',
          en: 'Those are the Mojito settings! RX-8 has enough memory gaps already, do not confuse it more. We are looking for the Daiquiri.',
        },
      },
      {
        query: `${DAIQUIRI_PREP}\n${DAIQUIRI_PREP}`,
        message: {
          pl: 'W tabeli prep są dwa identyczne wiersze. Robot nie wie, czy ma wstrząsać raz, czy dwa razy, i zaczyna się trząść sam. Usuń duplikat (DELETE FROM prep;) i dodaj wiersz jeszcze raz.',
          en: 'The prep table has two identical rows. The robot cannot tell whether to shake once or twice, so it starts shaking itself. Remove them (DELETE FROM prep;) and add the row once.',
        },
      },
    ],
    successMessage: {
      pl: 'RX-8: „Wstrząsany, w kieliszku coupe. Tak! Przypominam sobie! A przynajmniej świetnie udaję”. Słychać BRRRRR, to Ty wstrząsasz shakerem. 🍸',
      en: 'RX-8: "Shaken, in a coupe. Yes! I remember now! Or at least I am pretending very well." You hear BRRRRR as you shake the shaker. 🍸',
    },
  },
  {
    // Trudność 3/5 w paczce 2: INSERT ... SELECT + DELETE
    id: 'breakdown-pour',
    difficulty: 3,
    ...robot,
    title: { pl: 'Przelej do kieliszka', en: 'Pour it into the glass' },
    story: {
      pl: 'Shaker wstrząśnięty, prep ustawiony. Teraz najtrudniejsze: przelać drinka do kieliszka. Moja ręka drży jak galaretka, więc to Ty przeniesiesz zawartość tabeli shaker do tabeli glass. I opróżnij potem shaker, bo zacznie pachnieć jak poniedziałek.',
      en: 'Shaker shaken, prep set. Now the hardest part: pouring the drink into the glass. My hand is wobbling like jelly, so you will move the contents of the shaker table into the glass table. And empty the shaker afterwards, or it will start smelling like a Monday.',
    },
    task: {
      pl: 'Skopiuj wszystkie wiersze z shaker do glass jednym poleceniem INSERT … SELECT, a potem opróżnij shaker. Na koniec „Gotowe, sprawdź!”.',
      en: 'Copy every row from shaker into glass with a single INSERT … SELECT, then empty the shaker. Then "Done, check it!".',
    },
    hints: [
      {
        pl: 'INSERT INTO glass SELECT … FROM shaker; wstawia wynik zapytania jako nowe wiersze. Nie trzeba przepisywać liczb!',
        en: 'INSERT INTO glass SELECT … FROM shaker; inserts the query result as new rows. No need to retype any numbers!',
      },
      {
        pl: 'Opróżnianie to DELETE FROM shaker; (tym razem bez WHERE, bo naprawdę chcesz wylać wszystko). Możesz też kliknąć „🚰 Wylej do zlewu”.',
        en: 'Emptying is DELETE FROM shaker; (this time without WHERE, because you really do want to pour out everything). You can also click "🚰 Pour down the sink".',
      },
      'INSERT INTO glass (ingredient_id, amount)\nSELECT ingredient_id, amount FROM shaker;\nDELETE FROM shaker;',
    ],
    setup: WORKBENCH_TABLES + DAIQUIRI_IN_SHAKER + DAIQUIRI_PREP,
    solution: 'INSERT INTO glass (ingredient_id, amount) SELECT ingredient_id, amount FROM shaker;\nDELETE FROM shaker;',
    stateQuery: `SELECT 'glass', ingredient_id, SUM(amount) FROM glass GROUP BY ingredient_id
UNION ALL SELECT 'shaker', ingredient_id, SUM(amount) FROM shaker GROUP BY ingredient_id;`,
    diffTable: 'glass',
    mistakes: [
      {
        query: 'INSERT INTO glass SELECT ingredient_id, amount FROM shaker;',
        message: {
          pl: 'Drink jest w kieliszku, ale w shakerze została druga porcja. RX-8 już się do niej przymierza z rurką… Opróżnij shaker!',
          en: 'The drink is in the glass, but a second serving is still in the shaker. RX-8 is already eyeing it with a straw… Empty the shaker!',
        },
      },
      {
        query: 'DELETE FROM shaker;\nINSERT INTO glass SELECT ingredient_id, amount FROM shaker;',
        message: {
          pl: 'Najpierw wylałeś shaker do zlewu, a potem przelałeś do kieliszka… powietrze. Pan Zenon pije je z godnością. Kolejność ma znaczenie! Kliknij „Od nowa”.',
          en: 'First you poured the shaker down the sink, then you poured… air into the glass. Mr Zenon sips it with dignity. Order matters! Click "Start over".',
        },
      },
      {
        query: 'INSERT INTO glass SELECT ingredient_id, amount FROM shaker;\nINSERT INTO glass SELECT ingredient_id, amount FROM shaker;\nDELETE FROM shaker;',
        message: {
          pl: 'Kieliszek się przelewa, a bar tonie w Daiquiri! Składniki trafiły do glass dwa razy. Kliknij „Od nowa” i przelej tylko raz.',
          en: 'The glass overflows and the bar is drowning in Daiquiri! The ingredients went into glass twice. Click "Start over" and pour only once.',
        },
      },
    ],
    successMessage: {
      pl: 'Ani kropli na barze! Pan Zenon bierze łyk, zamyka oczy i… notuje coś w kajeciku. Nikt nie wie co. 📝',
      en: 'Not a drop on the bar! Mr Zenon takes a sip, closes his eyes and… writes something in his notebook. Nobody knows what. 📝',
    },
  },
  {
    // Trudność 4/5 w paczce 2: JOIN czterech tabel (glass, ingredients, recipes, cocktails)
    id: 'breakdown-report',
    difficulty: 4,
    ...robot,
    avatar: '🤖',
    speaker: { pl: 'RX-8 (po restarcie)', en: 'RX-8 (rebooted)' },
    title: { pl: 'Robot wraca', en: 'The robot is back' },
    story: {
      pl: '*bzzt* *klik* *pling* RESTART ZAKOŃCZONY. Witaj ponownie, partnerze! Słyszałem, że świetnie sobie radziłeś. Zanim wrócę za bar, muszę zaktualizować pamięć: pokaż mi, co jest w kieliszku Pana Zenona, obok ilości z przepisu.',
      en: '*bzzt* *click* *ding* REBOOT COMPLETE. Welcome back, partner! I hear you did great. Before I go back behind the bar, I need to update my memory: show me what is in Mr Zenon\'s glass, next to the amounts from the recipe.',
    },
    task: {
      pl: 'Dla każdego składnika w kieliszku (tabela glass) pokaż jego nazwę, ilość w kieliszku i ilość z przepisu na Daiquiri (tabela recipes).',
      en: 'For each ingredient in the glass (glass table) show its name, the amount in the glass and the amount from the Daiquiri recipe (recipes table).',
    },
    hints: [
      {
        pl: 'Zacznij od glass i dołącz ingredients (nazwa). Potem dołącz recipes po ingredient_id.',
        en: 'Start from glass and join ingredients (for the name). Then join recipes on ingredient_id.',
      },
      {
        pl: 'Ten sam składnik (np. rum) jest w wielu przepisach. Żeby wziąć tylko Daiquiri, dołącz cocktails i dodaj WHERE c.name = \'Daiquiri\'.',
        en: "The same ingredient (e.g. rum) is in many recipes. To take only the Daiquiri, join cocktails and add WHERE c.name = 'Daiquiri'.",
      },
      "SELECT i.name, g.amount, r.amount\nFROM glass g\nJOIN ingredients i ON i.id = g.ingredient_id\nJOIN recipes r ON r.ingredient_id = g.ingredient_id\nJOIN cocktails c ON c.id = r.cocktail_id\nWHERE c.name = 'Daiquiri';",
    ],
    setup:
      WORKBENCH_TABLES + DAIQUIRI_PREP + 'INSERT INTO glass VALUES (1, 60), (13, 25), (18, 15);',
    solution: `SELECT i.name, g.amount, r.amount
FROM glass g
JOIN ingredients i ON i.id = g.ingredient_id
JOIN recipes r ON r.ingredient_id = g.ingredient_id
JOIN cocktails c ON c.id = r.cocktail_id
WHERE c.name = 'Daiquiri';`,
    mistakes: [
      {
        query: `SELECT i.name, g.amount, r.amount FROM glass g
JOIN ingredients i ON i.id = g.ingredient_id
JOIN recipes r ON r.ingredient_id = g.ingredient_id;`,
        message: {
          pl: 'RX-8 porównał kieliszek ze wszystkimi przepisami świata i dostał zawrotów głowy. Rum jest w wielu drinkach! Ogranicz recipes do Daiquiri.',
          en: 'RX-8 compared the glass with every recipe in the world and got dizzy. Rum is in lots of drinks! Limit recipes to the Daiquiri.',
        },
      },
    ],
    successMessage: {
      pl: 'Wszystko się zgadza co do mililitra! RX-8 wraca za bar, a Pan Zenon wystawia recenzję: „Daiquiri 5/5. Obsługa: lekko iskrząca”. ⭐ Awaria opanowana!',
      en: 'Everything matches to the millilitre! RX-8 goes back behind the bar, and Mr Zenon writes his review: "Daiquiri 5/5. Service: slightly sparkly." ⭐ Breakdown fixed!',
    },
  },
];
