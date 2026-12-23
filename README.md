# SkyFlap

An original one-tap flying game built with plain JavaScript and Canvas. No dependencies and no build step.

## Run

Open `index.html` in a modern browser.

Or serve it locally (requires Python 3), then visit http://localhost:8000:

```bash
python -m http.server 8000
```

## Controls

| Action | Input |
| --- | --- |
| Start | Play button, or Space on the start screen |
| Boost | Tap or click the game area, or press Space |
| Play again | Play Again button on the game over screen |
| Reset | Reset button or R key |

Each press gives one boost. Holding Space does not repeat it.

Press Play, then fly through the openings between the obstacles. Each obstacle you pass scores one point, shown at the top. Touching an obstacle ends the run and shows your final score. Play Again starts a new run at 0.

## Test

### Automated (Node.js 18 or newer)

```bash
npm test
```

### Manual

If a run ends before you finish a step, press Play Again (or R) to start a new one.

1. Start screen: open `index.html`. It shows how to play with touch and keyboard, and a Play button. Nothing moves yet.
2. Play: click or tap Play, or press Space. The start screen closes, the score at the top shows `0`, and the glider starts to fall.
3. Click the game area once. The glider boosts up once, then falls.
4. Press Space once, then hold it. Each new press gives exactly one boost.
5. On a phone or in device emulation, tap the game once. It gives one boost.
6. Live score: fly through an opening. The score at the top goes up by exactly one for each obstacle passed.
7. Game Over: stop boosting and let an obstacle reach the glider. Everything stops, and the game over screen shows the final score, the same number the live score showed.
8. Play Again: press Play Again. The obstacles are cleared, the glider is back at its start, and the score shows `0`.
9. Press Reset (or R) at any time. A new run starts at score `0`.
10. Add `?debug` to the URL to see the hitbox.
11. Phone and desktop: in device emulation at 375 px wide and in a desktop window, the buttons are easy to tap or click and the score is easy to read.

## Reading the player's position and hitbox

In the browser, use the global `window.SkyFlap` object:

```js
SkyFlap.getPosition(); // { x, y }
SkyFlap.getHitbox();   // { x, y, width, height }
SkyFlap.getVelocity(); // number, px per second (negative = up)
SkyFlap.reset();       // starts a new run from the starting state
```

- Coordinates are canvas pixels in a 360 x 540 world. The origin is the top-left corner and `y` increases downward.
- `x` and `y` are the top-left corner of the player, not its center.
- The hitbox is an axis-aligned rectangle.
- Returned objects are copies. Changing them does not move the player. Call the getter again each frame.

Example collision check against a rectangular obstacle:

```js
function hits(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x &&
         a.y < b.y + b.height && a.y + a.height > b.y;
}

hits(SkyFlap.getHitbox(), { x: 200, y: 0, width: 50, height: 180 });
```

## Score, game over and restart

`window.SkyFlap` also has these. The game screens in `src/screens.js` use them:

```js
SkyFlap.isStarted();  // false until the first run starts, while the start screen shows
SkyFlap.getScore();   // number of obstacles passed in this run
SkyFlap.isGameOver(); // true once the player's hitbox touches an obstacle
SkyFlap.reset();      // new run: player at the start, no obstacles, score 0
```

- Nothing moves until the first `reset()`. Play, Play Again, Reset, the R key, and Space on the start screen all call it.
- A point is scored when an obstacle's right edge moves past the player's left edge, once per obstacle.
- The run ends the moment the hitbox overlaps an obstacle. After that nothing moves and boosts do nothing until `reset()` is called.
- There are no events. `src/screens.js` reads `isStarted()`, `getScore()` and `isGameOver()` every frame and shows the matching screen.
- The obstacle settings (width, gap, spacing, speed) are in `OBSTACLE` at the top of `src/obstacles.js`.

## Project structure

```
index.html            page, canvas and game screens
style.css             layout, screens and buttons
src/player.js         physics, position, hitbox, settings (CONFIG)
src/obstacles.js      obstacles, collisions, score, settings (OBSTACLE)
src/game.js           input, game loop, drawing, game over, window.SkyFlap
src/screens.js        start screen, live score, game over screen
test/                 automated tests (player.test.js, obstacles.test.js)
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Pull requests are reviewed and merged by [@JulianaDeviHapsari](https://github.com/JulianaDeviHapsari).
