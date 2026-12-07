# The Arcade

A small arcade site built with **SvelteKit** (Svelte 5). It holds a sports-themed mini
crossword, a game of 2048, two-player online **Battleship**, and pages about me and how to
reach me.

Project 1 was plain HTML and CSS; for Project 2 it was migrated to SvelteKit. For Project 3
it gained accounts and online Battleship, backed by my own API. The writeups for earlier
projects are kept in [`docs/project1/`](docs/project1/) and [`docs/project2/`](docs/project2/).

**Live site:** <https://j03huay-arcade.onrender.com>

## Battleship

Play it at <https://j03huay-arcade.onrender.com/games/battleship> (you need an account).

1. **Register** or **log in**. The header then shows who is signed in and a Log out button.
2. In the lobby, press **New game**, or **Join** a game someone else is waiting in.
3. The player who created the game shoots first. On your turn, click a square on the enemy
   board. A hit shows a red ✕; a miss shows a ring; once every square of a ship is hit it
   turns into a dark square with a white ✕. Your own board shows your ships and where the
   opponent has fired.
4. Sink all five enemy ships to win. Refresh the page to see your opponent's move.

Logged-out visitors can look at finished games; anyone logged in can watch any game.

### How it fits together

```
Browser ──> SvelteKit server ──> J03huaY-arcade-api (Hono) ──> MongoDB Atlas
            form actions,        accounts, sessions,
            session cookie       game rules
```

- **The API** lives in its own repository, [J03huaY-arcade-api](https://github.com/J03huaY/J03huaY-arcade-api),
  and is deployed at <https://j03huay-arcade-api.onrender.com>. Its README lists every endpoint.
- **The browser never talks to the API.** Every request goes through SvelteKit's server:
  `+page.server.js` files load data and handle forms, and `src/lib/server/api.js` makes the call.
- **Login sessions**: after signup or login, the API's token is kept in an `httpOnly` cookie
  called `session`, so page scripts cannot read it. `src/hooks.server.js` checks the cookie
  on every request by asking the API who it belongs to, and puts the user in `locals.user`.
- **Forms work without JavaScript.** Register, log in, log out, new game, join and every shot
  are plain `<form method="POST">` elements. `use:enhance` adds a loading state when
  JavaScript is on.
- **No cheating**: the API never sends the opponent's unhit ships, so the browser cannot
  know where they are.
- The Battleship rules (random boards, valid shots, game over) come from my npm package
  `@firefly13/arcade-core`, the same one that runs 2048.

### Accessibility

- Each board is a real `<table>` with a caption and column/row headers (A–J, 1–10).
  Squares you can fire at are buttons named like "Fire at B7"; the others say what they are,
  e.g. "B7: hit".
- Hit, miss and sunk each have their own **shape**, not only their own colour.
- Whose turn it is, shot results and form errors are announced to screen readers
  (`role="status"` / `role="alert"`).
- A loading bar shows at the top while the next page loads, and screen readers hear
  "Loading page…".
- Works down to 320px wide; every page scores 100 for Accessibility in Lighthouse.

## 2048

Play it at <https://j03huay-arcade.onrender.com/2048>.

Slide the tiles with the **arrow keys**. On a phone or tablet, four arrow buttons appear
under the board instead. Two equal tiles merge into one, and each merge adds the new
tile's value to your score. A new 2 or 4 appears after every move that changes the board.
Reach a 2048 tile to win; the game is over when no move is left.

### Game logic: `@firefly13/arcade-core`

The rules live in a separate npm package that I wrote and published, so the site only
handles state and display:

- npm: <https://www.npmjs.com/package/@firefly13/arcade-core>
- source: <https://github.com/J03huaY/arcade-core>

| Function                     | Used for                                         |
| ---------------------------- | ------------------------------------------------ |
| `move(board, direction)`     | slide and merge the tiles                        |
| `scoreMove(board, direction)`| points earned by a move (added in 0.2.0)         |
| `spawn(board)`               | add a new 2 or 4 in a random empty cell          |
| `canMove(board, direction)`  | skip moves that would not change the board       |
| `hasMoves(board)`            | detect game over                                 |

Version 0.3.0 added the Battleship functions (`createRandomBoard`, `isValidShot`,
`updateBoard`, `isGameComplete`). Every function is pure: it takes a board and returns a
new one, so the package has no dependency on Svelte or the browser and is tested on its
own with Node's test runner.

### How the page is built

- `src/lib/game2048/game.svelte.js` holds the game state in a class with `$state`
  fields (`board`, `score`, `best`) and `$derived` ones (`won`, `over`), and exports one
  shared `game` instance with `newGame()` and `play(direction)`.
- The page listens for arrow keys with `<svelte:window onkeydown>` and passes data down
  to small components through props:

```
2048/+page.svelte
├─ ScoreBoard   score and best (aria-live, so changes are read out)
├─ GameStatus   "You win!" / "Game over." (aria-live)
├─ Board        the 4×4 grid
│   └─ Tile     one cell; its blue gets darker as the number grows
└─ ArrowPad     touch-screen buttons; calls the page's onmove callback
```

## Pages

| Path                    | Route folder                          |
| ----------------------- | ------------------------------------- |
| `/`                     | `src/routes/`                         |
| `/game`                 | `src/routes/game/` (crossword)        |
| `/2048`                 | `src/routes/2048/`                    |
| `/games/battleship`     | `src/routes/games/battleship/` (lobby)|
| `/games/battleship/:id` | `src/routes/games/battleship/[id]/`   |
| `/register`             | `src/routes/register/`                |
| `/login`                | `src/routes/login/`                   |
| `/logout` (POST only)   | `src/routes/logout/`                  |
| `/about`                | `src/routes/about/`                   |
| `/contact`              | `src/routes/contact/`                 |

## Structure

```
src/
├── app.css                     design tokens (colour, type scale, spacing) and base styles
├── env.js                      declares API_URL, the one environment variable the site reads
├── hooks.server.js             reads the session cookie and finds the logged-in user
├── lib/
│   ├── server/
│   │   ├── api.js              api(path, { method, token, body }): calls the Hono API
│   │   └── session.js          sets the session cookie
│   ├── battleship/
│   │   └── cells.js            what each board square looks like (hit, miss, sunk…)
│   ├── components/
│   │   ├── layout/             SiteHeader, NavLink, SiteFooter
│   │   ├── battleship/         Board (the 10×10 table), CellIcon (the square icons)
│   │   ├── crossword/          CrosswordGrid, CrosswordCell, ClueList
│   │   └── game2048/           Board, Tile, ScoreBoard, GameStatus, ArrowPad
│   ├── data/
│   │   └── crossword.js        puzzle solution, clues, and cell numbering
│   └── game2048/
│       └── game.svelte.js      2048 game state, built on @firefly13/arcade-core
└── routes/
    ├── +layout.server.js       passes the logged-in user to every page
    ├── +layout.svelte          shared header, footer and loading bar
    └── …                       one folder per page
static/
└── img/                        images served as-is
```

## Local development

The site needs the API running too. Start [J03huaY-arcade-api](https://github.com/J03huaY/J03huaY-arcade-api)
first (it listens on port 3000), then:

```bash
npm install
cp .env.example .env    # API_URL=http://localhost:3000
npm run dev
```

Then open <http://localhost:5173>.

To build and run the production version:

```bash
npm run build
API_URL=http://localhost:3000 ORIGIN=http://localhost:3001 PORT=3001 npm start
```

## Deployment

The site uses `@sveltejs/adapter-node` and runs as a Render **Web Service** from the
`main` branch:

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Environment:
  - `API_URL`: the API's address, `https://j03huay-arcade-api.onrender.com`
  - `ORIGIN`: this site's own address, `https://j03huay-arcade.onrender.com`. It must match
    exactly, or SvelteKit refuses every form submission with a 403.

Render's free tier sleeps after 15 minutes without traffic, so the first visit after a
break can take about a minute.

## Lighthouse

On the live site, every page scores 100 for Accessibility, Best Practices and SEO, and
98–100 for Performance.
