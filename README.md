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
| Boost | Tap or click the game area, or press Space |
| Reset | Reset button or R key |

Each press gives one boost. Holding Space does not repeat it.

Fly through the openings between the obstacles. Each obstacle you pass scores one point. Touching an obstacle ends the run, and Reset starts a new one.

## Test

### Automated (Node.js 18 or newer)

```bash
npm test
```

### Manual

If a run has ended (everything stopped), press R to start a new one before the next step.

1. Open `index.html`. The glider falls and stops at the bottom. When the first obstacle reaches it, the run ends and everything stops.
2. Click the game area once. The glider boosts up once, then falls.
3. Press Space once, then hold it. Each new press gives exactly one boost.
4. On a phone or in device emulation, tap once. It gives one boost.
5. Press Reset (or R). The glider returns to its start and begins falling from zero velocity.
6. Add `?debug` to the URL to see the hitbox.
7. Pass an obstacle: boost through one opening, then type `SkyFlap.getScore()` in the browser console. It returns `1`. Each obstacle passed adds exactly one point.
8. Hit an obstacle: stop boosting and let one reach the glider. Everything stops, boosting does nothing, and `SkyFlap.isGameOver()` returns `true`.
9. Restart: press Reset (or R). The obstacles are cleared, the glider is back at its start, and everything moves again. To check the numbers, run `SkyFlap.reset(); [SkyFlap.getScore(), SkyFlap.isGameOver()]` in the console. It returns `[0, false]`. Keep the restart and the check on one line: without boosting, the new run ends again within two seconds.

## Reading the player's position and hitbox

In the browser, use the global `window.SkyFlap` object:

```js
SkyFlap.getPosition(); // { x, y }
SkyFlap.getHitbox();   // { x, y, width, height }
SkyFlap.getVelocity(); // number, px per second (negative = up)
SkyFlap.reset();       // back to the starting state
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

For the game screens (Part 3), `window.SkyFlap` also has:

```js
SkyFlap.getScore();   // number of obstacles passed in this run
SkyFlap.isGameOver(); // true once the player's hitbox touches an obstacle
SkyFlap.reset();      // new run: player at the start, no obstacles, score 0
```

- A point is scored when an obstacle's right edge moves past the player's left edge, once per obstacle.
- The run ends the moment the hitbox overlaps an obstacle. After that nothing moves and boosts do nothing until `reset()` is called.
- There are no events. Read `getScore()` and `isGameOver()` each frame, for example in your own `requestAnimationFrame` loop, and switch screens when `isGameOver()` becomes `true`.
- The obstacle settings (width, gap, spacing, speed) are in `OBSTACLE` at the top of `src/obstacles.js`.

## Project structure

```
index.html            page and canvas
style.css             layout
src/player.js         physics, position, hitbox, settings (CONFIG)
src/obstacles.js      obstacles, collisions, score, settings (OBSTACLE)
src/game.js           input, game loop, drawing, game over, window.SkyFlap
test/                 automated tests (player.test.js, obstacles.test.js)
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Pull requests are reviewed and merged by [@JulianaDeviHapsari](https://github.com/JulianaDeviHapsari).
