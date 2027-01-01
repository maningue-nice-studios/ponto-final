# Ponto Final

**▶ Play here · Jogar aqui: <https://maningue-nice-studios.github.io/ponto-final/>**

**The red light run.** A small game from Maningue Nice Studios, set in Maputo, on Avenida Eduardo Mondlane.

You are Zito, a cobrador. The chapa stops at a red light. Jump out, buy pão com badjia from Mama's stall, and get back to the door before the light turns green. If you are late, run, and leap for it.

Portuguese and English. Everything people shout stays in Portuguese (with a word or two of Changana), with a translation underneath in the English version.

## Play

| | Keyboard | Touch |
|---|---|---|
| Run | arrows or WASD | drag on the left half |
| Jump, and leap for the door | Space | tap on the right half |
| Language, sound, pause | L, M, P | buttons on the title screen |

A few things worth finding out:

- Every badjia in the bread is worth 5 MT, up to six. The longer you wait for more, the later you run.
- The driver revs just before the light changes.
- Running in a straight line builds speed. Bumps and sharp turns lose it.
- The faster the chapa is going when you catch the door, the bigger the tip.
- Bring four badjias or more and one goes to the driver, who then waits a little longer at the next light.
- It starts in the morning. Keep going and you reach the night.

It is only a game. On a real street, always wait on the pavement.

## Where it runs

The game is online at <https://maningue-nice-studios.github.io/ponto-final/>. That is the `main` branch, so a change pushed there goes live by itself. There is no build step. To try it on your own computer, run any small web server in this folder.

## Counting visits

Visits are counted with [GoatCounter](https://www.goatcounter.com), without cookies: how many people open the game, press play and reach the end of a run. It is set up in [`visits.js`](https://github.com/maningue-nice-studios/maningue-nice-studios.github.io/blob/main/visits.js) on the studio page, and the game plays the same without it.

## How it is made

Plain JavaScript drawing on one canvas, with no libraries.

| File | What is in it |
|---|---|
| `js/base.js` | helpers, and every word in the game in both languages |
| `js/sim.js` | the rules: running, jumping, traffic, the light. `PF.K` and `level(n)` hold the tuning |
| `js/people.js` | the people, drawn from a small skeleton |
| `js/street.js` | Mama's stall, crates, traffic lights, lamp posts and trees |
| `js/vehicles.js` | chapas, cars, txopelas and motorbikes. The chapas and their slogans are a list at the top |
| `js/avenue.js` | the north side of the avenue, building by building, and the three lights |
| `js/game.js` | camera, speech bubbles, score, title and end screens |
| `js/sound.js` | every sound and the radio tune, calculated from numbers |
| `js/main.js` | keys, touch, gamepad, screen size |

`js/sim.js` draws nothing, so scripts can play it. After `npm install`, `npm run bots` plays many games and prints how often each light is missed, and `npm run fuzz` presses random keys to look for anything that breaks.

## The street

The far side of the road is the real one, from Cinema Charlot to the corner of Ponto Final, in the order Natu remembers it. The lights follow each other: Ponto Final (Av. Guerra Popular), Rua José Macamo, Cinema Charlot (Rua Dona Leonor), and round again.

- **From OpenStreetMap:** the order of the streets, the strip in the middle, the cinema, the lights at Av. Guerra Popular and the bus stops named Ponto Final there. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the ODbL.
- **From photographs, used only to look at:** the buildings, yellow signal posts, two-armed lamp posts, sandy pavements and old cars. No photograph is in the game.
- **From Natu's memory:** the names Prédio Marçal and Casa da Bíblia, the slogans on the chapas, and "Careca gelada!". The map calls Rua José Macamo by another name, Rua Manuel António de Sousa.
- **Made up for the game:** the traffic lights at the two smaller streets, distances, colours of some houses, and every shop that is not named above.

Photographs looked at, on Wikimedia Commons ([Avenida Eduardo Mondlane](https://commons.wikimedia.org/wiki/Category:Avenida_Eduardo_Mondlane_(Maputo))): lucianf (2009, CC BY 2.0), Voice of America (2014, public domain), Maurits Vermeulen (2006, CC BY-SA 2.0), Cornelius Kibelka (2014, CC BY 3.0, and 2015, CC BY-SA 2.0). The cinema, the blocks beside it and the café were checked against the blog [housesofmaputo](https://housesofmaputo.blogspot.com/) by Rogério Gens.

## Credits

- **Manager of the Team, and the idea:** Natu
- **Game Designer Lead:** Vivianne
- **Test Lead:** Carlos
- **Code, drawings and sound:** made with Claude

Zito, Mama and everyone else are invented. So are the shops and the radio tune. The chapas were drawn after photographs of Maputo on Wikimedia Commons by MOPA Maputo and Cornelius Kibelka; no photograph is used in the game.

Fonts: [Lilita One](https://fonts.google.com/specimen/Lilita+One) by Juan Montoreano and [Nunito](https://fonts.google.com/specimen/Nunito), both under the SIL Open Font License. The licences are in `fonts/`.

## Licence

GNU General Public License v3.0 or later, the same as the studio's first game. See `LICENSE`.
