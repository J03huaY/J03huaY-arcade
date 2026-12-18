# The Arcade

A small arcade site built with **SvelteKit** (Svelte 5). It holds a sports-themed mini
crossword, a game of 2048, two-player online **Battleship**, live **Liar's Dice** for 3 to 6
players, and pages about me and how to reach me. You can sign up with a password or log in with
**GitHub**.

Project 1 was plain HTML and CSS; for Project 2 it was migrated to SvelteKit. For Project 3
it gained accounts and online Battleship, backed by my own API. Project 4 added Liar's Dice,
played live over a WebSocket, and logging in with GitHub. The writeups for earlier projects are
kept in [`docs/project1/`](docs/project1/) and [`docs/project2/`](docs/project2/).

**Live site:** <https://j03huay-arcade.onrender.com>

The project is split across three repositories:

| Repository                                                             | What it is                                                                                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [J03huaY-arcade](https://github.com/J03huaY/J03huaY-arcade) (this one) | the SvelteKit site                                                                                                        |
| [J03huaY-arcade-api](https://github.com/J03huaY/J03huaY-arcade-api)    | the Hono API: accounts, games and the Liar's Dice WebSocket, live at <https://j03huay-arcade-api.onrender.com>            |
| [arcade-core](https://github.com/J03huaY/arcade-core)                  | the game rules, published on npm as [`@firefly13/arcade-core`](https://www.npmjs.com/package/@firefly13/arcade-core)      |

## How it fits together

```
Browser ──HTTP──> SvelteKit server ──HTTP──> J03huaY-arcade-api (Hono) ──> MongoDB Atlas
   │              form actions,              accounts, sessions,
   │              session cookie             game rules
   │                                                ▲
   └──── WebSocket, with a ticket (Liar's Dice) ────┘
```

- **The API's README** lists every endpoint and every WebSocket message.
- **The browser never calls the API's HTTP routes.** Every request goes through SvelteKit's
  server: `+page.server.js` files load data and handle forms, and `src/lib/server/api.js` makes
  the call. The one direct connection is the Liar's Dice WebSocket
  ([below](#how-the-room-connects)).
- **Login sessions**: after signup or login, the API's token is kept in an `httpOnly` cookie
  called `session`, so page scripts cannot read it. `src/hooks.server.js` checks the cookie
  on every request by asking the API who it belongs to, and puts the user in `locals.user`.
- **Forms work without JavaScript.** Register, log in, log out, a new Battleship game, joining,
  every shot and a new Liar's Dice room are plain `<form method="POST">` elements. `use:enhance`
  adds a loading state when JavaScript is on. The Liar's Dice room itself needs JavaScript,
  because it is a live WebSocket game.
- **No cheating**: the API never sends what a player may not see, whether that is the
  opponent's unhit ships in Battleship or the other players' dice in Liar's Dice.
- **The rules** come from my npm package `@firefly13/arcade-core`. This site uses its 2048 and
  Battleship functions; the API uses its Battleship and Liar's Dice ones.

## Liar's Dice

Play it at <https://j03huay-arcade.onrender.com/games/liarsdice> (you need an account). It takes
3 to 6 players.

1. Press **New room**, then send the room's link (`/games/liarsdice/<id>`) to the other players.
   They open it while logged in.
2. The room lists who has joined, how many dice each player has, and who is offline. Once at
   least 3 players are connected, any of them presses **Start game**.
3. On your turn, either **bid** a quantity and a face ("4 × 5" means at least four fives among
   all the dice on the table) or **challenge** the last bid.
4. A challenge shows everyone's dice, and the loser of the challenge loses a die. The last player
   with dice wins.

The room updates for everyone as soon as anything happens; there is nothing to refresh.

### Rules

Liar's Dice has many variants. This site plays this one:

- Everyone starts with **5 dice**, rolled again at the start of every round. You see only your
  own.
- A bid's face is **2 to 6**: you **cannot bid on ones**.
- **Ones are wild**: they count as every face.
- Each bid must be **higher** than the last: more dice (any face), or the same number of dice
  with a higher face.
- Only the player whose turn it is can challenge, and only once the round has a bid. If the table
  has at least as many dice of that face as the bid says (ones included; an exact count holds),
  the challenger loses a die. Otherwise the bidder does.
- The loser of a challenge starts the next round. A player with no dice is out.
- Turns go in the order players joined the room, starting with the first of them.

The API enforces every rule; the page only sends what you chose. The
[API's README](https://github.com/J03huaY/J03huaY-arcade-api#liars-dice-over-websocket) lists the
messages it accepts.

### When someone drops out

- A player whose tab closes shows as **offline** to everyone straight away.
- The game does not wait for them: their turns are skipped while they are gone. Their dice stay
  on the table and still count in challenges.
- Opening the room link again puts them back in their seat with their own dice, and their turns
  resume.
- If fewer than two players who still have dice are connected, the game ends and the player
  still there wins.
- Once a game has started, anyone else who opens its link gets a **409** page, because the game
  is already under way. A room holds at most 6 players.

### How the room connects

```
Browser ──POST /ticket──> SvelteKit server ──POST /api/auth/ticket──> API
                          has the session cookie          signs a ticket that lasts 30 seconds

Browser ──WebSocket to WS_URL──> API /ws
          first message: { type: 'join', payload: { ticket, gameId } }
```

- The `session` cookie is `httpOnly` and belongs to this site, so page scripts cannot read it and
  the API's address never receives it. Instead, the room page asks this site's `POST /ticket`
  route (`src/routes/ticket/+server.js`) for a short-lived ticket signed by the API, and sends it
  as its first socket message.
- After that, the page sends `start`, `bid` and `challenge` messages and shows each `state` the
  server sends back. A refused move comes back as an `error` message, shown above the game.
- Before the socket opens, the page's `load` asks the API whether this user may open the room, so
  a room that does not exist is a 404 page and a game that started without you is a 409 page.
- To come back after a lost connection, reload the page or open the link again.
- Whose turn it is and refused moves are announced to screen readers (`role="status"` /
  `role="alert"`), and the bid form's quantity and face fields have labels.

## Log in with GitHub

The login page has a **Log in with GitHub** link, and the register page a **Sign up with
GitHub** link. Both start the same flow:

1. `/auth/github` (`src/routes/auth/github/+server.js`) makes a random `state`, keeps it in an
   `httpOnly` cookie for 10 minutes, and sends the browser to GitHub with the OAuth app's client
   ID, the `user:email` scope and that `state`.
2. After the user agrees, GitHub sends the browser back to `/auth/github/callback` with a
   one-time `code` and the same `state`.
3. The callback checks that the `state` matches the cookie, and deletes the cookie. A login this
   site did not start, or one older than 10 minutes, stops here, so another site cannot start a
   login on your behalf.
4. The callback's server code sends the `code` to the API. The API, never the browser, trades it
   with GitHub for an access token, using the client secret that only the API has.
5. The API answers with a session token, which goes into the same `session` cookie as a password
   login. From then on a GitHub user is like everyone else, with the same pages and the same
   WebSocket tickets.

If you cancel on GitHub or something goes wrong, the callback page says what happened and links
back to the login page. Password signup and login work as before.

**Same email as a password account:** if your GitHub email already belongs to a password account
here, the GitHub login is refused and asks you to log in with your password. Signup never checks
that an email belongs to the person who types it, so joining the two accounts could put your
GitHub login into an account a stranger made, with a password they know. The
[API's README](https://github.com/J03huaY/J03huaY-arcade-api#same-email-as-a-password-account)
explains the decision in full.

**Development and production use separate GitHub OAuth apps**, with the callback URLs
`http://localhost:5173/auth/github/callback` and
`https://j03huay-arcade.onrender.com/auth/github/callback`.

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

### Accessibility

- Each board is a real `<table>` with a caption and column/row headers (A–J, 1–10).
  Squares you can fire at are buttons named like "Fire at B7"; the others say what they are,
  e.g. "B7: hit".
- Hit, miss and sunk each have their own **shape**, not only their own colour.
- Whose turn it is, shot results and form errors are announced to screen readers
  (`role="status"` / `role="alert"`).
- A loading bar shows at the top while the next page loads, and screen readers hear
  "Loading page…".
- Works down to 320px wide. When measured for Project 3, every page scored 100 for
  Accessibility in Lighthouse.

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
`updateBoard`, `isGameComplete`), and version 0.4.0 the Liar's Dice ones (`rollDice`,
`isHigherBid`, `countMatching`, `resolveChallenge`), which the API runs on its server. Every
function is pure: it takes its input and returns a new value, so the package has no dependency
on Svelte or the browser and is tested on its own with Node's test runner.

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

| Path                     | Route folder                              |
| ------------------------ | ----------------------------------------- |
| `/`                      | `src/routes/`                             |
| `/game`                  | `src/routes/game/` (crossword)            |
| `/2048`                  | `src/routes/2048/`                        |
| `/games/battleship`      | `src/routes/games/battleship/` (lobby)    |
| `/games/battleship/:id`  | `src/routes/games/battleship/[id]/`       |
| `/games/liarsdice`       | `src/routes/games/liarsdice/` (lobby)     |
| `/games/liarsdice/:id`   | `src/routes/games/liarsdice/[id]/` (room) |
| `/ticket` (POST only)    | `src/routes/ticket/`                      |
| `/register`              | `src/routes/register/`                    |
| `/login`                 | `src/routes/login/`                       |
| `/logout` (POST only)    | `src/routes/logout/`                      |
| `/auth/github`           | `src/routes/auth/github/`                 |
| `/auth/github/callback`  | `src/routes/auth/github/callback/`        |
| `/about`                 | `src/routes/about/`                       |
| `/contact`               | `src/routes/contact/`                     |

## Structure

```
src/
├── app.css                     design tokens (colour, type scale, spacing) and base styles
├── env.js                      declares the environment variables the site reads
│                               (API_URL, WS_URL, GITHUB_CLIENT_ID)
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
    └── …                       one folder per page (see Pages above)
static/
└── img/                        images served as-is
```

## Local development

The site needs the API running too. Start
[J03huaY-arcade-api](https://github.com/J03huaY/J03huaY-arcade-api#running-it-locally) first (it
listens on port 3000), then:

```bash
npm install
cp .env.example .env    # then fill in GITHUB_CLIENT_ID
npm run dev
```

Then open <http://localhost:5173>. The variables in `.env`:

| Name               | Local value                     | Notes                                                |
| ------------------ | ------------------------------- | ---------------------------------------------------- |
| `API_URL`          | `http://localhost:3000`         | where the API runs; only this site's server uses it  |
| `WS_URL`           | `ws://localhost:3000/ws`        | the API's WebSocket; the browser connects to it      |
| `GITHUB_CLIENT_ID` | from your development OAuth app | the same ID as in the API's `.env`                   |

For GitHub login, register a development OAuth app (GitHub → Settings → Developer settings →
OAuth Apps → New OAuth App) with the homepage URL `http://localhost:5173` and the callback URL
`http://localhost:5173/auth/github/callback`. Its client ID goes in both `.env` files, and its
secret only in the API's.

Liar's Dice needs three players, and each needs their own `session` cookie. Log in as three
different users in places that do not share cookies, for example a normal window, a private
window and another browser.

To build and run the production version:

```bash
npm run build
API_URL=http://localhost:3000 WS_URL=ws://localhost:3000/ws GITHUB_CLIENT_ID=<client id> \
  ORIGIN=http://localhost:3001 PORT=3001 npm start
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
  - `WS_URL`: the API's WebSocket, `wss://j03huay-arcade-api.onrender.com/ws` (`wss`, because
    the site is served over HTTPS)
  - `GITHUB_CLIENT_ID`: from the production OAuth app, whose callback URL is
    `https://j03huay-arcade.onrender.com/auth/github/callback`

`src/env.js` checks `API_URL`, `WS_URL` and `GITHUB_CLIENT_ID` when the server starts, and it
does not start if one is missing.

Render's free tier sleeps after 15 minutes without traffic, so the first visit after a
break can take about a minute.

## Lighthouse

Measured again on the live site for Project 4, after Liar's Dice and GitHub login were added:
100 for Accessibility, 100 for Performance, 96 for Best Practices and 91 for SEO.

For Project 3, before those were added, every page scored 100 for Accessibility, Best Practices
and SEO, and 98–100 for Performance.
