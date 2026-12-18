const test = require('node:test');
const assert = require('node:assert');
const { OBSTACLE, createObstacles } = require('../src/obstacles.js');

const WIDTH = 360;
const HEIGHT = 540;
const PLAYER_X = 80;
const middle = () => 0.5; // a fixed "random", so every opening is in the same place

// Runs the obstacles for a number of seconds, in small steps like the game loop.
function run(o, seconds) {
  for (let i = 0; i < seconds * 120; i++) o.update(1 / 120, PLAYER_X);
}

test('the first obstacle starts at the right edge and moves left', () => {
  const o = createObstacles(WIDTH, HEIGHT, middle);
  o.update(0, PLAYER_X);
  assert.strictEqual(o.getRects()[0].x, WIDTH);
  o.update(1, PLAYER_X);
  assert.strictEqual(o.getRects()[0].x, WIDTH - OBSTACLE.speed);
});

test('a box in the solid part hits, a box in the opening does not', () => {
  const o = createObstacles(WIDTH, HEIGHT, middle);
  o.update(0, PLAYER_X);
  const top = o.getRects()[0];
  assert.strictEqual(o.hits({ x: WIDTH + 10, y: 0, width: 34, height: 24 }), true);
  assert.strictEqual(o.hits({ x: WIDTH + 10, y: top.height + 10, width: 34, height: 24 }), false);
});

test('passing an obstacle gives exactly one point', () => {
  const o = createObstacles(WIDTH, HEIGHT, middle);
  run(o, 3); // the first obstacle is behind the player, the second is not there yet
  assert.strictEqual(o.getScore(), 1);
});

test('reset clears the score and the obstacles', () => {
  const o = createObstacles(WIDTH, HEIGHT, middle);
  run(o, 3);
  o.reset();
  assert.strictEqual(o.getScore(), 0);
  assert.deepStrictEqual(o.getRects(), []);
});
