import type { Level } from './types';
import { WORKBENCH_TABLES } from '../game/workbench';

/**
 * Seria „Awaria robota” (poziom 3, zadania powiązane fabularnie; DML zgodnie ze ścieżką nauki jest na końcu).
 * Robot RX-8 ma awarię, a gracz ręcznie przygotowuje Gimleta dla krytyka kulinarnego,
 * zmieniając dane w tabelach roboczych: shaker → prep → glass.
 *
 * Gimlet wg tabeli recipes: Gin (id 4) 60 ml, Sok z limonki (id 13) 20 ml, Syrop cukrowy (id 18) 15 ml.
 * Każde zadanie zaczyna od stanu opisanego w `setup`, więc da się je grać osobno.
 */

const RECIPE_LOOKUP = `SELECT i.name, r.ingredient_id, r.amount, i.unit
FROM recipes r
JOIN cocktails c ON c.id = r.cocktail_id
JOIN ingredients i ON i.id = r.ingredient_id
WHERE c.name = 'Gimlet';`;
const SHAKER_STATE = 'SELECT ingredient_id, SUM(amount) FROM shaker GROUP BY ingredient_id;';
const GIMLET_IN_SHAKER = 'INSERT INTO shaker VALUES (4, 60), (13, 20), (18, 15);';
const GIMLET_PREP = "INSERT INTO prep SELECT method, glass FROM cocktails WHERE name = 'Gimlet';";

const robot = {
  character: 'robot' as const,
  avatar: '💥',
  sprite: 'rx-8-awaria' as const,
  speaker: { pl: 'RX-8 (tryb awaryjny)', en: 'RX-8 (emergency mode)' },
  audience: { sprite: 'pan-zenon' as const, name: { pl: 'Pan Zenon', en: 'Mr Zenon' } },
  event: 'breakdown' as const,
  pack: 3 as const,
};

export const breakdownLevels: Level[] = [
  {
    // Trudność 1/5 w poziomie 3: SELECT z JOIN-em trzech tabel (sprawdzenie przepisu)
    id: 'breakdown-recipe',
    difficulty: 1,
    ...robot,
    title: { pl: 'Awaria! Sprawdź przepis', en: 'Breakdown! Check the recipe' },
    story: {
      pl: 'BZZT… KRZZ… Moje ramię zwarło się z dystrybutorem syropu i teraz z łokcia lecą iskry. 🔥 Przechodzę w tryb awaryjny. A przy barze siedzi Pan Zenon, najsurowszy krytyk kulinarny w mieście, i zamówił Gimleta. Dziś to Ty jesteś moimi rękami. Ja umiem już tylko wykonywać polecenia SQL… i trochę dymić. Zanim cokolwiek wlejesz, sprawdź przepis, bo moja pamięć przepisów też poszła z dymem. Tabela recipes zna tylko numery, więc połącz ją z nazwami.',
      en: 'BZZT… KRZZ… My arm short-circuited with the syrup dispenser and now my elbow is throwing sparks. 🔥 Switching to emergency mode. And at the bar sits Mr Zenon, the harshest food critic in town, and he ordered a Gimlet. Today you are my hands. All I can still do is run SQL commands… and smoke a little. Before you pour anything, check the recipe, because my recipe memory went up in smoke too. The recipes table only knows numbers, so join it with the names.',
    },
    task: {
      pl: 'Pokaż przepis na Gimleta: nazwę składnika, jego ingredient_id, ilość (amount) i jednostkę (unit). Te liczby przydadzą się w następnym kroku.',
      en: 'Show the Gimlet recipe: the ingredient name, its ingredient_id, the amount and the unit. You will need these numbers in the next step.',
    },
    hints: [
      {
        pl: 'Potrzebujesz trzech tabel: cocktails (nazwa drinka), recipes (ilości) i ingredients (nazwy i jednostki).',
        en: 'You need three tables: cocktails (drink name), recipes (amounts) and ingredients (names and units).',
      },
      {
        pl: 'Łańcuch to cocktails → recipes → ingredients: recipes.cocktail_id = cocktails.id oraz recipes.ingredient_id = ingredients.id.',
        en: 'The chain is cocktails → recipes → ingredients: recipes.cocktail_id = cocktails.id and recipes.ingredient_id = ingredients.id.',
      },
      RECIPE_LOOKUP,
    ],
    setup: WORKBENCH_TABLES,
    solution: RECIPE_LOOKUP,
    starterSql: { pl: '-- Łokieć dymi, pamięć też. Najpierw przepis na Gimleta!\nSELECT ', en: '-- Elbow smoking, memory too. Gimlet recipe first!\nSELECT ' },
    mistakes: [
      {
        query: `SELECT i.name, r.ingredient_id, r.amount, i.unit FROM recipes r
JOIN ingredients i ON i.id = r.ingredient_id;`,
        message: {
          pl: 'RX-8 wyświetlił przepisy na wszystkie drinki naraz i zaczął się przegrzewać. Pan Zenon zamówił tylko Gimleta! Dodaj cocktails i WHERE c.name = \'Gimlet\'.',
          en: "RX-8 displayed every drink's recipe at once and started overheating. Mr Zenon only ordered a Gimlet! Add cocktails and WHERE c.name = 'Gimlet'.",
        },
      },
      {
        query: `SELECT i.name, i.id, r.amount, i.unit FROM ingredients i
JOIN recipes r ON i.id = r.ingredient_id
JOIN cocktails c ON c.id = i.id
WHERE c.name = 'Gimlet';`,
        message: {
          pl: 'Robot pomylił numery koktajli z numerami składników! cocktails.id i ingredients.id to dwie różne numeracje. Koktajl łącz z przepisem: cocktails.id = recipes.cocktail_id.',
          en: 'The robot mixed up cocktail numbers with ingredient numbers! cocktails.id and ingredients.id are two separate numberings. Join the cocktail to the recipe: cocktails.id = recipes.cocktail_id.',
        },
      },
    ],
    successMessage: {
      pl: 'RX-8: „Przepis odzyskany: 60 ml ginu, 20 ml soku z limonki, 15 ml syropu. Zapisz sobie te ingredient_id, zaraz się przydadzą”. 📜',
      en: 'RX-8: "Recipe recovered: 60 ml gin, 20 ml lime juice, 15 ml syrup. Note those ingredient_id values, you will need them in a moment." 📜',
    },
  },
  {
    // Trudność 1/5 w poziomie 3: INSERT INTO ... VALUES
    id: 'breakdown-shaker',
    difficulty: 1,
    ...robot,
    title: { pl: 'Do shakera!', en: 'Into the shaker!' },
    story: {
      pl: 'Mam przepis, a Ty masz ingredient_id i ilości. Pan Zenon zaczyna bębnić palcami o bar. Czas wlać składniki do shakera. Moje ramię tylko iskrzy, więc robisz to Ty, poleceniem INSERT. 🔥',
      en: 'I have the recipe, and you have the ingredient_id values and amounts. Mr Zenon starts drumming his fingers on the bar. Time to put the ingredients into the shaker. My arm only throws sparks, so you do it, with an INSERT command. 🔥',
    },
    task: {
      pl: 'Wrzuć do tabeli shaker składniki Gimleta w ilościach z przepisu, który znalazłeś w poprzednim kroku. Każdy składnik to jeden wiersz (ingredient_id, amount). Na koniec kliknij „Gotowe, sprawdź!”.',
      en: 'Put the Gimlet ingredients into the shaker table in the amounts from the recipe you found in the previous step. Each ingredient is one row (ingredient_id, amount). When done, click "Done, check it!".',
    },
    hints: [
      {
        pl: "Najpierw sprawdź przepis:\nSELECT r.ingredient_id, r.amount FROM recipes r\nJOIN cocktails c ON c.id = r.cocktail_id\nWHERE c.name = 'Gimlet';",
        en: "First check the recipe:\nSELECT r.ingredient_id, r.amount FROM recipes r\nJOIN cocktails c ON c.id = r.cocktail_id\nWHERE c.name = 'Gimlet';",
      },
      {
        pl: 'Wiersze dodaje INSERT INTO tabela VALUES (…), (…); Jeden nawias to jeden składnik: (ingredient_id, amount).',
        en: 'Rows are added with INSERT INTO table VALUES (…), (…); One pair of brackets is one ingredient: (ingredient_id, amount).',
      },
      GIMLET_IN_SHAKER,
    ],
    setup: WORKBENCH_TABLES,
    solution: GIMLET_IN_SHAKER,
    stateQuery: SHAKER_STATE,
    diffTable: 'shaker',
    starterSql: { pl: '-- Pan Zenon bębni palcami. Shaker czeka na składniki\nINSERT INTO shaker VALUES ', en: '-- Mr Zenon is drumming his fingers. The shaker is waiting\nINSERT INTO shaker VALUES ' },
    mistakes: [
      {
        query: 'INSERT INTO shaker VALUES (1, 50), (13, 25), (18, 20), (24, 8), (20, 80);',
        message: {
          pl: 'To przepis na Mojito! Mięta w shakerze do Gimleta? Pan Zenon właśnie zapisał w kajeciku „barman pomylił bary”. Wylej do zlewu i spróbuj jeszcze raz.',
          en: 'That is the Mojito recipe! Mint in a Gimlet shaker? Mr Zenon just wrote "bartender got lost" in his notebook. Pour it down the sink and try again.',
        },
      },
      {
        query: 'INSERT INTO shaker VALUES (4, 600), (13, 20), (18, 15);',
        message: {
          pl: '600 ml ginu?! Pan Zenon właśnie zamówił taksówkę… dla robota. O jedno zero za dużo. Popraw albo wylej do zlewu.',
          en: '600 ml of gin?! Mr Zenon just called a taxi… for the robot. One zero too many. Fix it or pour it down the sink.',
        },
      },
      {
        query: 'INSERT INTO shaker VALUES (4, 20), (13, 60), (18, 15);',
        message: {
          pl: 'Ilości się zamieniły: 60 ml soku z limonki i 20 ml ginu to raczej kwaśna lemoniada z nutą żalu. Sprawdź, która liczba należy do którego id.',
          en: 'The amounts got swapped: 60 ml of lime juice and 20 ml of gin is more of a sour lemonade with a hint of regret. Check which number belongs to which id.',
        },
      },
    ],
    successMessage: {
      pl: 'Shaker pełny! RX-8: „BZZT. Wykrywam idealne proporcje. Moje obwody są wzruszone”. 🔧',
      en: 'Shaker full! RX-8: "BZZT. Perfect proportions detected. My circuits are moved." 🔧',
    },
  },
  {
    // Trudność 2/5 w poziomie 3: UPDATE i DELETE z WHERE
    id: 'breakdown-overpour',
    difficulty: 2,
    ...robot,
    title: { pl: 'Ups, ręka się omsknęła', en: 'Oops, my hand slipped' },
    story: {
      pl: 'KRZZT! Kiedy odwróciłeś się po lód, moje ramię dostało skurczu: dolało do shakera 100 ml ginu ekstra i chlusnęło sokiem pomarańczowym. Przepraszam. To był odruch. Pan Zenon niecierpliwie stuka łyżeczką o bar.',
      en: 'KRZZT! When you turned around for ice, my arm had a spasm: it poured an extra 100 ml of gin into the shaker and splashed in some orange juice. Sorry. It was a reflex. Mr Zenon is tapping his spoon on the bar impatiently.',
    },
    task: {
      pl: 'Napraw shaker: ginu (ingredient_id = 4) ma być 60 ml, a soku pomarańczowego (ingredient_id = 17) ma nie być wcale. Użyj UPDATE i DELETE, a potem kliknij „Gotowe, sprawdź!”.',
      en: 'Fix the shaker: there should be 60 ml of gin (ingredient_id = 4) and no orange juice (ingredient_id = 17) at all. Use UPDATE and DELETE, then click "Done, check it!".',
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
      'UPDATE shaker SET amount = 60 WHERE ingredient_id = 4;\nDELETE FROM shaker WHERE ingredient_id = 17;',
    ],
    setup: WORKBENCH_TABLES + 'INSERT INTO shaker VALUES (4, 160), (13, 20), (18, 15), (17, 40);',
    solution: 'UPDATE shaker SET amount = 60 WHERE ingredient_id = 4;\nDELETE FROM shaker WHERE ingredient_id = 17;',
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
          pl: 'UPDATE bez WHERE zmienił wszystkie wiersze: teraz w shakerze jest też 60 ml syropu. Pan Zenon dostał cukrzycy od samego patrzenia. Dodaj WHERE ingredient_id = 4.',
          en: 'UPDATE without WHERE changed every row: now there is 60 ml of syrup in the shaker too. Mr Zenon got a sugar rush just from looking. Add WHERE ingredient_id = 4.',
        },
      },
    ],
    successMessage: {
      pl: 'Proporcje uratowane! Pan Zenon przestaje stukać łyżeczką. To dobry znak… chyba. 🥄',
      en: 'Proportions saved! Mr Zenon stops tapping his spoon. That is a good sign… probably. 🥄',
    },
  },
  {
    // Trudność 2/5 w poziomie 3: INSERT ... SELECT (albo VALUES)
    id: 'breakdown-method',
    difficulty: 2,
    ...robot,
    title: { pl: 'Wstrząśnięte czy zmieszane?', en: 'Shaken or stirred?' },
    story: {
      pl: 'BZZT. Moduł „wiedza barmańska” uszkodzony. Pamiętam tylko, że tabela prep czeka na dwie rzeczy: metodę przygotowania i rodzaj szkła. Jak to było z Gimletem? Wstrząsane? Mieszane? Podawane w kaloszu? 👢',
      en: 'BZZT. "Bartending knowledge" module damaged. All I remember is that the prep table needs two things: the preparation method and the glass type. How was it with the Gimlet? Shaken? Stirred? Served in a rubber boot? 👢',
    },
    task: {
      pl: 'Dodaj do tabeli prep jeden wiersz z metodą (method) i szkłem (glass) dla Gimleta. Prawidłowe wartości są w tabeli cocktails. Na koniec „Gotowe, sprawdź!”.',
      en: 'Add one row to the prep table with the method and glass for the Gimlet. The correct values are in the cocktails table. Then "Done, check it!".',
    },
    hints: [
      "SELECT method, glass FROM cocktails WHERE name = 'Gimlet';",
      {
        pl: 'Możesz przepisać wartości ręcznie (INSERT INTO prep VALUES (…, …)) albo skopiować je od razu: INSERT INTO prep SELECT … FROM cocktails WHERE …',
        en: 'You can type the values by hand (INSERT INTO prep VALUES (…, …)) or copy them straight away: INSERT INTO prep SELECT … FROM cocktails WHERE …',
      },
      GIMLET_PREP,
    ],
    setup: WORKBENCH_TABLES + GIMLET_IN_SHAKER,
    solution: GIMLET_PREP,
    stateQuery: 'SELECT method, glass FROM prep;',
    mistakes: [
      {
        query: { pl: "INSERT INTO prep VALUES ('budowany', 'coupe');", en: "INSERT INTO prep VALUES ('built', 'coupe');" },
        message: {
          pl: 'Gimlet budowany prosto w kieliszku? Pan Zenon unosi brew tak wysoko, że prawie spada mu monokl. Gimleta się wstrząsa!',
          en: 'A Gimlet built straight in the glass? Mr Zenon raises an eyebrow so high his monocle nearly falls out. A Gimlet is shaken!',
        },
      },
      {
        query: { pl: "INSERT INTO prep VALUES ('wstrząsany', 'highball');", en: "INSERT INTO prep VALUES ('shaken', 'highball');" },
        message: {
          pl: 'Gimlet w wysokiej szklance highball wygląda jak smutna lemoniada. Ten drink podaje się w kieliszku coupe.',
          en: 'A Gimlet in a tall highball glass looks like a sad lemonade. This drink is served in a coupe.',
        },
      },
      {
        query: "INSERT INTO prep SELECT method, glass FROM cocktails WHERE name = 'Mojito';",
        message: {
          pl: 'To ustawienia dla Mojito! RX-8 ma już pustkę w pamięci, nie dokładaj mu zamieszania. Szukamy Gimleta.',
          en: 'Those are the Mojito settings! RX-8 has enough memory gaps already, do not confuse it more. We are looking for the Gimlet.',
        },
      },
      {
        query: `${GIMLET_PREP}\n${GIMLET_PREP}`,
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
    // Trudność 3/5 w poziomie 3: INSERT ... SELECT + DELETE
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
    setup: WORKBENCH_TABLES + GIMLET_IN_SHAKER + GIMLET_PREP,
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
          pl: 'Kieliszek się przelewa, a bar tonie w Gimlecie! Składniki trafiły do glass dwa razy. Kliknij „Od nowa” i przelej tylko raz.',
          en: 'The glass overflows and the bar is drowning in Gimlet! The ingredients went into glass twice. Click "Start over" and pour only once.',
        },
      },
    ],
    successMessage: {
      pl: 'Ani kropli na barze! Pan Zenon bierze łyk, zamyka oczy i… notuje coś w kajeciku. Nikt nie wie co. 📝',
      en: 'Not a drop on the bar! Mr Zenon takes a sip, closes his eyes and… writes something in his notebook. Nobody knows what. 📝',
    },
  },
  {
    // Trudność 3/5 w poziomie 3: JOIN czterech tabel (glass, ingredients, recipes, cocktails)
    id: 'breakdown-report',
    difficulty: 3,
    ...robot,
    avatar: '🤖',
    sprite: 'rx-8' as const,
    speaker: { pl: 'RX-8 (po restarcie)', en: 'RX-8 (rebooted)' },
    title: { pl: 'Robot wraca', en: 'The robot is back' },
    story: {
      pl: '*bzzt* *klik* *pling* RESTART ZAKOŃCZONY. Witaj ponownie, partnerze! Słyszałem, że świetnie sobie radziłeś. Zanim wrócę za bar, muszę zaktualizować pamięć: pokaż mi, co jest w kieliszku Pana Zenona, obok ilości z przepisu.',
      en: '*bzzt* *click* *ding* REBOOT COMPLETE. Welcome back, partner! I hear you did great. Before I go back behind the bar, I need to update my memory: show me what is in Mr Zenon\'s glass, next to the amounts from the recipe.',
    },
    task: {
      pl: 'Dla każdego składnika w kieliszku (tabela glass) pokaż jego nazwę, ilość w kieliszku i ilość z przepisu na Gimleta (tabela recipes).',
      en: 'For each ingredient in the glass (glass table) show its name, the amount in the glass and the amount from the Gimlet recipe (recipes table).',
    },
    columns: ['name', { pl: 'ilość w kieliszku', en: 'amount in glass' }, { pl: 'ilość z przepisu', en: 'amount in recipe' }],
    hints: [
      {
        pl: 'Zacznij od glass i dołącz ingredients (nazwa). Potem dołącz recipes po ingredient_id.',
        en: 'Start from glass and join ingredients (for the name). Then join recipes on ingredient_id.',
      },
      {
        pl: 'Ten sam składnik (np. gin) jest w wielu przepisach. Żeby wziąć tylko Gimleta, dołącz cocktails i dodaj WHERE c.name = \'Gimlet\'.',
        en: "The same ingredient (e.g. gin) is in many recipes. To take only the Gimlet, join cocktails and add WHERE c.name = 'Gimlet'.",
      },
      "SELECT i.name, g.amount, r.amount\nFROM glass g\nJOIN ingredients i ON i.id = g.ingredient_id\nJOIN recipes r ON r.ingredient_id = g.ingredient_id\nJOIN cocktails c ON c.id = r.cocktail_id\nWHERE c.name = 'Gimlet';",
    ],
    setup:
      WORKBENCH_TABLES + GIMLET_PREP + 'INSERT INTO glass VALUES (4, 60), (13, 20), (18, 15);',
    solution: `SELECT i.name, g.amount, r.amount
FROM glass g
JOIN ingredients i ON i.id = g.ingredient_id
JOIN recipes r ON r.ingredient_id = g.ingredient_id
JOIN cocktails c ON c.id = r.cocktail_id
WHERE c.name = 'Gimlet';`,
    mistakes: [
      {
        query: `SELECT i.name, g.amount, r.amount FROM glass g
JOIN ingredients i ON i.id = g.ingredient_id
JOIN recipes r ON r.ingredient_id = g.ingredient_id;`,
        message: {
          pl: 'RX-8 porównał kieliszek ze wszystkimi przepisami świata i dostał zawrotów głowy. Gin jest w wielu drinkach! Ogranicz recipes do Gimleta.',
          en: 'RX-8 compared the glass with every recipe in the world and got dizzy. Gin is in lots of drinks! Limit recipes to the Gimlet.',
        },
      },
    ],
    successMessage: {
      pl: 'Wszystko się zgadza co do mililitra! RX-8 wraca za bar, a Pan Zenon wystawia recenzję: „Gimlet 5/5. Obsługa: lekko iskrząca”. ⭐ Awaria opanowana!',
      en: 'Everything matches to the millilitre! RX-8 goes back behind the bar, and Mr Zenon writes his review: "Gimlet 5/5. Service: slightly sparkly." ⭐ Breakdown fixed!',
    },
  },
];
