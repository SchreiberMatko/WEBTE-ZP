# Použité prompty

## 1. Základ hry

### Štruktúra projektu (16. a 21. 12.)

> so how do i correctly work with react when i want to make a logic based game how large should be the components and where to put them (in separate files or some in one some in separate)?

> make the functions i made in match js into react valid functions and structures but be simple use just the logic i used if something more needs to be figured out just tell me.  
> The structure of the game should be board -> symbolGrid -> Symbol -> Slots  
> but matches are drawn on board also. Use react the best way it can be used, make the react elements as small as possible but keep only the logic i made not more.

**Výsledok:** Hra je rozdelená na malé komponenty (`Board`, `SymbolGrid`, `SymbolCell`, `Slot`,
`Match`) a na logiku bez Reactu v priečinku `src/logic`.

### Prechod na Vite a TypeScript (21. 12.)

> can you transport the project from matches puzzle to matches puzzle vite

> wait can you make it react + typecsript?

**Výsledok:** Projekt je prenesený do priečinka `matches-puzzle-vite` a prepísaný do TypeScriptu.

### Ovládanie zápaliek (21. 12.)

> no i want it like you can move it where ever you want to. It counts as if it was in the slot when it's near it, when more are in the range it counts only the closest one, And also count the closest slot which is only in the same rotation

> on click or when R is tapped rotate it 45degrees and right click moves it back to original position

**Výsledok:** Zápalka sa dá položiť kamkoľvek. Počíta sa k najbližšiemu slotu s rovnakým otočením,
ak je pri ňom dosť blízko (`src/logic/slots.ts`).

### Vznik a posúvanie symbolov (21. a 22. 12.)

> On the start there should be two blank symbols on the sides and when a match is added to them they generate another one on their side

> maximum is 10 and when there is a blank symbol inbetween it disapears and the other ones on the side with lower symblos are moved in the direction where it was so it fills up the blank space (the symbols move with matches)

> don't draw the all symbols right beside each other, but make it so the symbols have a gap between each other that is defaultly like 20px and the symbol ends right where the side slot ends. Make the gaps adjust to where next symbol begins. when a match is placed to an empty slot it's x counts as if it was in the most right slot. But when there is a another match placed in the same symbol, that reaches beyond the original match on the right side, push the symbol, so the edge is one half of a match to the right. TLDR: Symbols is created when a match is placed away from an already existing symbol, that symbol's right side is the matches right side, and if another match exceeds that limit it moves to the right (if there's not another symbol). The symbols can have only three relative positions to the original on the x axis (the match is in middle on right or on left. This counts only for vertical matches, if the match is horizontal or diagonal, the symbol is simply so the match is in the middle of it. Make it as simple as possible, come up with a clever solution, if anything is unclear, ask.

> the default gap is also the minimal gap and when i ad a horisontal match to matches that are on the right side the symbol moves so the matches are on the left side.

> and also make it the other way around

**Výsledok:** Prázdne symboly z prvých dvoch promptov nahradilo riešenie z tretieho: symbol vznikne
tam, kde hráč položí zápalku, a podľa ďalších zápaliek sa posunie. Najviac ich môže byť 10
a zostáva medzi nimi minimálna medzera (`src/logic/row.ts`).

## 2. Pravidlá a kontrola rovníc

### Spálené zápalky a počet ťahov (23. a 24. 12.)

> now when i move a match from it's original position it becomes burned

> and make it so the match store it's original position and when it's in its original position it sets to unburned again. Make a rule that you can only move two matches and make it easy to set in the code

**Výsledok:** Presunutá zápalka je spálená, kým sa nevráti na svoje miesto. Povolený počet
presunutých zápaliek má dnes každá úloha vlastný (`maxMoves`).

### Rovnica pod hracou plochou a označenie chýb (23. až 25. 12.)

> now make a text that shows the equation under the grid, when any symbol is not distinguishable write error in red and highlight that symbols slots red (when more symbols are wrong, highlight all of them)

> only highlight red the slots that have a match in them not all in the symbol and also when a match is not inside a symbol highlight it red

> also make a submit button and only rewrite the eqasion and the highlight errors when it's clicked

> and also throw an error when a match some match is not in any slot

> and when a match is dragged from a red highlighted place remove the highlight

> all highlights from that symbol it was dragged from disappear

> and when a match is dragged to a symbol highlights also disappear

**Výsledok:** Rovnica a chyby sa vyhodnotia až po kliknutí na Submit. Červené označenie zmizne, keď
hráč pohne zápalkou z chybného symbolu alebo do neho.

### Pohodlnejšie chytanie zápaliek (24. 12.)

> okay now make the hitboxes bigger, turn off default right clicking anywhere on the board

> and also disable the drag and select

**Výsledok:** Zápalka sa dá chytiť aj kúsok vedľa. Na hracej ploche je vypnutá ponuka pravého
tlačidla a označovanie pri ťahaní.

### Kontrola, či rovnica platí (25. a 26. 12.)

> checking if the equasion is true: First if there is a sign at the end and not a number it throws an error. If there is a sign (except + and -) in beginning throws an error. If there are two or more signs after another throw an error. If there is no =, > or < throw an error. Each of these have their own error message displayed. If there are no errors, find the all =, > and < signs (you can do it cleverly when checking if there are any). Than store all symbol sequences between them and check if the ones that are next to each other, are true based on the symbol between them, if every one is true, succes.

> Negative numbers after a sign: 3=-3 or 5>-2 counts as two signs in a row, so it's an error. A minus only works as a negative sign at the very start. I want to allow it after =, < and >.

**Výsledok:** Kontrola s vlastnou správou pre každú chybu je v `src/logic/equation.ts`.

## 3. Režim s rímskymi číslami (26. a 27. 12.)

> now make a gamemode for roman numbers ( I, V, X, L C, +, -, /, =) but all the symbols are only one match high, (so X is only two matches, I is one, C is three etc.)

> make the angles of diagonals, more sharp so they take up more height and less width

> even more sharp angle, and make the default symbols further from each other so that there is always space to make 'V' from 'X' or '/' and to make 'C' or '+' from 'I' and so on

**Výsledok:** Druhý herný režim bez pevných slotov, symboly sa rozpoznávajú podľa vzájomnej polohy
zápaliek (`src/logic/roman.ts`). Sklon a medzery sa potom ešte dolaďovali.

## 4. Geometrický režim (28. 12.)

> Make a thrid gamemode where you get a random 2d object and have to make a specific objects for example four triangles from 1 big one etc. The game checks matches like so:  
> pick the first one go to the end if it doesn't have a match on both sides, it's a line, therefore no object, if there is, pick the match touching it. if there are more matches in touching one end, fork the proccess, and continue with both the matches picked. if three pick all, then check if the rotation is same as the previous match if it is the side is still the same so adjust the side length, if not, it's the corner so lock in the side length and check other next matches. When the rotation difference is 90 degrees in all corners, consider it a rectangle. Write everything you need to know about previos matches (first match, side length, rotation, side count etc.) to some sort of loop state different for every loop. (when it forks loop state forks aswell). When there is a longer side in the loop state then there is in the current match side. Reset the loop as if the now checked match was the first one). When you arrive at the first match, choose what kind of object it is, based on the parameters in the state loop. When the loop is finished check for matches that are not part of any object or marked as a line and try for them. This should work if something doesn't seem right ask me.

> "It misses triangles. With four small triangles in a big one, it finds only 1 of the 4. Neighbouring triangles share matches, so most are already used when the first walk ends. I'd start a walk from every match and ignore shapes already found." REPLY: this is what i wanted to test with the fork, so if it's more matches coming out of one end, it forks the loop into two sharing the same loop state, if tha side length doesn't add up, it resets the loop state and start with that side. but if it adds up it always adds up for at least one it counts the triangle.

> okay i see the second point's problem, so let's just restrict this rule for finding if the shape has all sides equal.

> yes a rectangle needs four sides, and everything has to be connected all around to even be cunted as an object

**Výsledok:** Tretí herný režim. Tvary sa hľadajú prechádzaním po zápalkách s rozvetvením podľa
návrhu v prompte. Hra rozpozná trojuholník, štvorec, obdĺžnik a šesťuholník
(`src/logic/geometry.ts`).

## 5. Zobrazenie riešenia (30. 12.)

### Kontrola vlastného kódu

> ```tsx
> function visualizeSolution(solution: string, mode: GameMode){
>     if(solution == "") return "";
>     console.log(solution);
>
>     if(mode >= 2) {
>         const shapeSolution = startShape(JSON.parse(solution));
>         setBoard(shapeSolution);
>         setSubmitted(shapeSolution);
>         setChecked(false);
>         setShowHint(false);
>         return "hide solution to continue";
>     }
>     return solution;
> }
> ```
>
> why is this function bad? just write me don't repair it

**Výsledok:** Vysvetlenie chýb. Kód nástroj podľa požiadavky nemenil.

### Riešenia úloh a zamknutie plochy

> now fill all the other geometric puzzles' solutions to the json file in data

> and make a function that locks board so user can't move matches

**Výsledok:** Riešenia geometrických úloh sú v `src/data/Puzzles_Definitions.json`. Kým je riešenie
zobrazené, zápalky sa nedajú presúvať.

### Riešenie po naklonení telefónu

> how to show solution when the phone becomes tilted

**Výsledok:** Naklonenie doľava zobrazí riešenie vo všetkých režimoch, vrátenie telefónu ho skryje.
Vyskúšané so simulovaným naklonením v prehliadači.

## 6. Vzhľad a návod (30. 12.)

### Vizuálny štýl podľa predchádzajúcich zadaní

> inspire yourself with the visuals of those webs and make this web look similar use the same techniques, libraries and so on, /find-animation-opportunities /design:design-critique /design-taste-frontend

> Take your time until you've burned all tokens for this session when you will seem to be done ask a subagent to tell you what's wrong

**Výsledok:** Nový vzhľad podľa zadaní WEBTE, WEBTE2 a WEBTE3: písma, tenké linky, pozadie s Open
Props, tmavý režim, animácie zápaliek a logo. Druhý agent výsledok skontroloval a závažné chyby,
ktoré našiel, boli opravené.

### Záložka „How to play“ a nápoveda

> now make a hidable info tab where there is a tutorial on how to move matches with three controls: click or R key (tap for mobile) to rotate a match, drag to move match, rightclick (or hold for mobile) to move match to it's original position.

> all of the three have an illustration

> for the move illustration in the guide tab, make something like two lines going from the mouse, suggesting movement, one longer than the ither

> hint should appear above the buttons, but cannot move everything up

**Výsledok:** Skrývateľný návod s tromi ilustráciami, na telefóne s ovládaním prstom
(`src/components/Help.tsx`). Pribudlo aj vrátenie zápalky podržaním prsta. Nápoveda sa otvára nad
tlačidlami a nič neposúva.

### Ikona aplikácie

> can you make the pwa icon also the new one that you made?

**Výsledok:** Nainštalovaná aplikácia má rovnaké logo ako stránka.

### Tlač

> on ctrl + p print only the header, the how to play tab and the footer. No board, no buttons

**Výsledok:** Štýly pre tlač sú v `src/print.css`.

## 7. Obrázok a metadáta na zdieľanie (30. 12.)

> make a match sticks title, from the match sticks send it to me as a picture

> make it on the brown background and 1200*630px and make put it for meta-data also add a short description

> no on a background the same color as the web backgroud is in dark mode

**Výsledok:** Názov hry poskladaný zo zápaliek (`public/og-image.jpg`, 1200 × 630 px), popis stránky
a značky Open Graph v `index.html`.

## 8. Spolupráca cez Git (29. 12.)

> Resolve the merge conflicts in @matches-puzzle-vite/package-lock.json

**Výsledok:** Vyriešený konflikt po spojení zmien oboch autorov.

## 9. Prompty spoluautora (Martin Pupava)

### Naklonenie telefónu

> okej mam spravit to ze web aplikacia bude reagovat na to ze naklonim telefon na stranu, ale ako to mam testovat? da sa to nejako jednoducho?

> co robi to usestate a useeffect

> nefunguje mi ten server cez wifi

> okej to je jedno ale zistil som ze na ten tilt mi nestaci iba jedna os, oni sa pri nakloneni menia vsetky

> bude na vysku, ale nedalo by sa tak spravit ze pri spusteni catchneme orientaciu mobilu a podla toho ako ho nakloni pouzivatel sa to bude relativne menit alebo je lepsie tam tie hodnoty dat natrvalo fixne?

> okej ale nie je proste nejaka fixna hodnota ktora by sa dala pouzit pri naklone?

> okej teraz som zistil ze ked je ten telefon nakloneny dozadu tak sa to spusti naopak, to jest ked ho naklonim doprava a ked je rovno tak to robi sprostosti, nedalo by sa to osetrit Xckovou suradnicou? ze ked je okolo 90 tak nak to nic nerobi lebo by to robilo sprostosti a ked je nad 90 tak nak sa pouziju obratene gama hodnoty?

**Výsledok:** Naklonenie sa vyhodnocuje podľa pevných hraníc. Keď telefón stojí takmer zvislo,
nereaguje, a za touto polohou sa hodnota gama obráti (`src/components/DeviceSensors.tsx`).

### Nahrávanie riešenia

> no okej to je vyriesene teraz mam ulohu ze Umožnite používateľovi, aby si spravil video záznam svojeho riešenia danej úlohy. Takýto záznam môžete (nemusíte) využiť aj na vizualizáciu riešenia vami definovaných úloh. ako na to?

> okej nemusel si vsetko naraz dat su aj nejake ine cesty alebo toto je najjednoduchsia? ak ano ako to funguje, daj mi breakdown

> Okej ale musím mať druhu tú istú stránku otvorenú a stále musím vybrať že presne tu chcem, nedá sa proste rovno začať nahrávať na mojej stránke?

> ale nebude to vypoctovo prilis narocne?

> Keď má nabíjačka 30w znamená to že produkuje 30w tepla?

**Výsledok:** Hra sa nahráva priamo na stránke, bez výberu okna. Knižnica html2canvas robí snímky
hracej plochy a prehliadač z nich skladá video (`src/hooks/useScreenRecorder.ts`).

### Úlohy v JSON a uloženie postupu

> ako sa pracuje s json/xml suborom pri web stranke?

> okej a nemozem hodit do local storage ktore ulohy som uz spravil? aby som bol tam aj po reloadu stranky?

> vies mi pomoct s tymi solutions?

> ano skus dat tie riesenia

> ako sa commituje na git este raz

**Výsledok:** Úlohy sú v `src/data/Puzzles_Definitions.json`. Postup hráča sa ukladá do localStorage
a po obnovení stránky zostane (`src/hooks/usePuzzleProgress.ts`).

### Inštalácia aplikácie (PWA)

> co potrebujem aby som sa web aplikacia dala stiahnut a pouzivat ako PWA?

> ale preco prave taky prikaz? ked v dokumentacii je With **NPM**:
>
> ```shell
> npm i vite-plugin-pwa -D
> ```
>
> mas nejaky lepsi?

> co to je za zmenu? vysvetli mi preco si ju spravil a co si spravil

> pockaj prestala mi fungovat funkcia ktora pouziva kniznicu html2canvas

> mam warning [Vite PWA] DEPRECATION WARNING:  
> You are using workbox option, which is now deprecated.  
> Please replace workbox with generateSW option.  
> workbox option will be removed in the next major version.

**Výsledok:** Hra sa dá nainštalovať ako PWA. Nastavenie je vo `vite.config.ts` a používa už novú
voľbu `generateSW`.

### Oprava nahrávania

> nooo nejde nahravanie, resp spusti sa nahravanie ale nahravka je len zadanie, zapalky tam nie su aj ked tam online boli

> okej a bude to narocnejsie vypoctovo?

> robis si srandu? cele to prepisat?

> je to potrebne nevies este nieco blizsie povedat

> pocuvaj mam tam custom font web worker ho stiahol do cachu ale recording funkcia sa ho zas snazi natiahnut online aj ked nema ako

> no ale teraz mensi problem, na telefone mi to nechce ani zacat recordovat

**Výsledok:** Obrázky zápaliek a písma sa pred nahrávaním vložia priamo do snímanej stránky, takže
sa nemusia znova sťahovať.

### Nasadenie na server

> co vsetko musim zmenit aby som to vedel hodit na server? tie json a vite config subory myslim, base a starturl v manifeste mam dat to iste?
