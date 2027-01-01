# Tic-Tac-Toe vs Minimax

Play tic-tac-toe in the browser against an AI that uses minimax with alpha-beta pruning. On Hard it cannot be beaten.

## Features

- **Three difficulty levels**: Easy (random moves), Medium (perfect play 70% of the time), Hard (perfect play every move)
- **Play as X or O**: when you pick O, the AI moves first
- **Minimax with alpha-beta pruning**: it prefers faster wins and holds off losses as long as it can
- **Scoreboard** of wins, draws and losses, saved in `localStorage`
- **Winning line highlight** and small animations
- **Keyboard play**: keys `1`–`9` place a mark, `R` starts a new game
- No dependencies and no build step

## How to run

Open `index.html` in any modern browser. To serve it locally instead:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Tests

The engine in `ai.js` runs in Node too. The tests play through every possible human game against the Hard AI and check that it never loses.

```bash
node --test
```

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page layout |
| `style.css` | Dark theme, grid board, animations |
| `ai.js` | Win detection and the minimax AI (works in the browser and in Node) |
| `game.js` | Game state, rendering and controls |
| `tests/ai.test.js` | Unit tests for the engine |

## Tech used

HTML, CSS and JavaScript (ES2015+), with Node's built-in test runner for the tests.
