# Matches Puzzle

WEBTE1, ZS 2026/2027 · Matej Schreiber, Martin Pupava

Webová hra so zápalkami. Hráč presúva a otáča zápalky na hracej ploche tak, aby platila rovnica
alebo aby vznikli zadané tvary. Hra má tri režimy: arabské čísla, rímske čísla a geometriu. Funguje
na počítači aj na telefóne, dá sa nainštalovať ako aplikácia a po prvom načítaní beží aj bez
internetu. Celé riešenie beží na strane klienta (React, TypeScript).

## Inštalácia a spustenie

Potrebný je [Node.js](https://nodejs.org/) (verzia 22.14 alebo novšia). Projekt je v priečinku
`matches-puzzle-vite/` a príkazy sa spúšťajú v ňom.

## Ovládanie

| Akcia | Počítač | Telefón |
| --- | --- | --- |
| Presunúť zápalku | Potiahnuť myšou | Potiahnuť prstom |
| Otočiť zápalku | Kliknúť, alebo stlačiť `R` s kurzorom na zápalke | Ťuknúť |
| Vrátiť zápalku na pôvodné miesto | Kliknúť pravým tlačidlom | Podržať prst na zápalke |
| Začať úlohu odznova | Tlačidlo Reset | Tlačidlo Reset alebo zatrasenie telefónom |
| Zobraziť riešenie | Tlačidlo Solution | Tlačidlo Solution alebo naklonenie telefónu doľava |

Ovládanie zápaliek je aj priamo v hre, v záložke „How to play“. Dá sa skryť a hra si to zapamätá.

## Úlohy

Úlohy sú v súbore `src/data/Puzzles_Definitions.json`. Nová úloha sa pridá doplnením záznamu, kód
netreba meniť.

| Režim | Počet úloh | Začiatok úlohy | Riešenie |
| --- | --- | --- | --- |
| Arabské čísla (`arabic`) | 7 | `start`: rovnica, napr. `"10<2>3"` | Rovnica |
| Rímske čísla (`roman`) | 7 | `start`: rovnica, napr. `"IV-I=IV"` | Rovnica |
| Geometria (`geometry`) | 8 | `shapes`: ťahy perom, napr. `[3, 90]` | Ťahy perom |

- `goal` je cieľ úlohy, `maxMoves` najvyšší počet presunutých zápaliek a `hint` nápoveda.
- Ťah `[3, 90]` znamená tri zápalky v smere 90° (0° je nahor, uhol rastie v smere hodinových
  ručičiek). Záporný počet posunie pero bez kreslenia.
- Keď má rovnica dve riešenia, oddelia sa textom ` OR `. Tlačidlo Solution zobrazí prvé z nich, ale
  hra uzná každé správne riešenie.

## Technológie

| Technológia | Verzia | Na čo | Licencia |
| --- | --- | --- | --- |
| [React](https://react.dev/) | 19 | Komponenty, stav hry | MIT |
| [TypeScript](https://www.typescriptlang.org/) | 7.1 | Typová kontrola | Apache 2.0 |
| [Vite](https://vite.dev/) + `@vitejs/plugin-react` | 8 | Vývojový server, zostavenie | MIT |
| [@unplugin-pwa/vite](https://github.com/vite-pwa/unplugin-pwa) | 0.0.13 | Manifest a service worker (inštalácia, práca bez internetu) | MIT |
| [html2canvas](https://html2canvas.hertzen.com/) | 1.4.1 | Snímky hracej plochy pre video | MIT |
| [Open Props](https://open-props.style/) (CSS) | 1.7.23 | Krivka pomalého pohybu pozadia a jemná zrnitosť | MIT |
| MediaRecorder API | – | Vytvorenie videa zo snímok | – |
| Device Orientation a Motion API | – | Naklonenie a zatrasenie telefónu | – |
| Roboto, Lexend Zetta | – | Fonty (lokálne, `@font-face`) | [SIL OFL 1.1](https://openfontlicense.org) |

Štýly sú vlastné (bez CSS frameworku), v rovnakom minimalistickom vzhľade ako predchádzajúce zadania:
nadpisy Lexend Zetta, text Roboto, tenké linky, hranaté tlačidlá, svetlý a tmavý režim podľa systému.

## Štruktúra

Cesty sú z priečinka `matches-puzzle-vite/`.

| Súbor / priečinok | Obsah |
| --- | --- |
| `index.html` | Vstupná stránka, popis a značky na zdieľanie (Open Graph) |
| `vite.config.ts` | Nastavenie zostavenia a PWA |
| `src/App.tsx` | Rozloženie stránky, výber režimu a úlohy |
| `src/components/Board.tsx` | **Hracia plocha**: stav zápaliek, tlačidlá, výsledok, nápoveda, riešenie |
| `src/components/Match.tsx` | Jedna zápalka: ťahanie, otáčanie, vrátenie na miesto |
| `src/components/SymbolGrid.tsx`, `SymbolCell.tsx`, `Slot.tsx` | Symboly a ich miesta pre zápalky |
| `src/components/ModeSelector.tsx`, `PuzzleControls.tsx` | Prepínanie režimov, ďalšia úloha |
| `src/components/Help.tsx` | Záložka „How to play“ s ilustráciami a odkazom na stránku o hre |
| `src/components/About.tsx` | Stránka o hre (`#about`): stručný opis a ukážka jedného riešenia |
| `src/components/DeviceSensors.tsx` | Naklonenie a zatrasenie telefónu |
| `src/hooks/usePuzzleProgress.ts` | Poradie úloh a postup hráča (`localStorage`) |
| `src/hooks/useScreenRecorder.ts` | Nahrávanie riešenia do videa |
| `src/logic/` | Pravidlá hry bez Reactu: `modes.ts` (rozdiely medzi režimami), `row.ts` a `slots.ts` (arabské čísla), `roman.ts` (rímske čísla), `geometry.ts` (tvary), `equation.ts` (kontrola rovnice) |
| `src/data/Puzzles_Definitions.json` | Úlohy, nápovedy a riešenia |
| `src/index.css`, `src/App.css`, `src/print.css` | Spoločné štýly, rozloženie stránky, tlač |
| `src/assets/` | Obrázky zápaliek a fonty `.woff2` |
| `public/` | Ikony aplikácie a obrázok na zdieľanie |

## Ako to funguje

1. **Režimy** – `Board.tsx` je rovnaký pre všetky tri režimy. Čo je v nich odlišné (výška plochy,
   uhly otáčania, čítanie zápaliek a kontrola), je v objekte `RULES` v `logic/modes.ts`.
2. **Arabské čísla** – každý symbol má 14 miest pre zápalky. Zápalka sa počíta k najbližšiemu miestu
   s rovnakým otočením, ak je pri ňom dosť blízko. Keď ju hráč položí mimo symbolov, vznikne nový
   symbol, najviac ich môže byť 10.
3. **Rímske čísla** – symboly sú rôzne široké, preto nemajú pevné miesta. Rozpoznajú sa podľa toho,
   ako zápalky ležia vedľa seba.
4. **Geometria** – hra prechádza od zápalky k zápalke, kým sa nevráti na začiatok, a na križovatkách
   sa prechádzanie rozvetví. Podľa uhlov a dĺžok strán rozpozná trojuholník, štvorec, obdĺžnik
   a šesťuholník.
5. **Kontrola** – prebehne až po kliknutí na Submit. Neznáme symboly a zápalky mimo symbolov sa
   označia načerveno, každá chyba v rovnici má vlastnú správu. Presunutá zápalka je spálená a viac
   ako `maxMoves` zápaliek sa presunúť nedá.
6. **Postup** – úlohy idú v náhodnom poradí. Poradie a aktuálna úloha každého režimu sa ukladajú do
   `localStorage`, takže po obnovení stránky hráč pokračuje tam, kde skončil.
7. **Nahrávanie** – pri pohybe zápaliek sa hracia plocha pravidelne sníma cez html2canvas
   a `MediaRecorder` z toho vytvorí video vo formáte WebM. Dá sa prehrať na stránke aj stiahnuť.
8. **Senzory** – naklonenie sa vyhodnocuje z osí beta a gamma. Keď telefón stojí takmer zvislo,
   nereaguje, lebo hodnoty sú vtedy nepresné. Úloha sa obnoví po dvoch zatraseniach za sebou.
   Na iPhone senzory nefungujú, pretože iOS vyžaduje povolenie, o ktoré hra zatiaľ nežiada.
9. **Tlač** – pri hre sa vytlačí len hlavička, návod na ovládanie a pätička. Stránka o hre sa vytlačí celá, ale
   bez menu.

## Použitie AI nástrojov

Pri vypracovaní bol použitý AI nástroj **Claude Code** (Anthropic). Použitý bol na:

- prechod projektu na Vite a TypeScript a rozdelenie hry na komponenty,
- implementáciu hernej logiky podľa návrhu autorov (symboly, kontrola rovníc, rozpoznávanie tvarov),
- prenesenie vizuálneho štýlu z predchádzajúcich zadaní, animácie, návod na ovládanie a tlač,
- hľadanie a opravu chýb a testovanie v prehliadači (dotykové ovládanie, tmavý režim, nahrávanie).

Prompty oboch autorov sú v súbore [PROMPTS.md](PROMPTS.md).

Za obsah a funkčnosť odovzdaného riešenia zodpovedajú autori.
