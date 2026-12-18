// Obstacles, collisions, and scoring. No DOM access here, so it can be tested with Node.
(function (root) {
  const OBSTACLE = Object.freeze({
    width: 60, // px wide
    gap: 150, // height of the opening the player flies through
    spacing: 210, // px from one obstacle to the next
    speed: 150, // px per second, moving left
    edge: 60, // smallest distance from the opening to the top or bottom
    maxShift: 140, // largest jump of the opening from one obstacle to the next
  });

  // True when two rectangles overlap (the same check as the README example).
  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x &&
      a.y < b.y + b.height && a.y + a.height > b.y;
  }

  // random gives a number from 0 up to (not including) 1, like Math.random.
  function createObstacles(worldWidth, worldHeight, random = Math.random) {
    // Each obstacle: x is its left edge, gapTop is the top of its opening,
    // passed turns true once it has given its point.
    let list;
    let score;

    function reset() {
      list = [];
      score = 0;
    }

    // Add one obstacle at x, with its opening at a random height.
    function spawn(x) {
      let min = OBSTACLE.edge;
      let max = worldHeight - OBSTACLE.edge - OBSTACLE.gap;
      const previous = list[list.length - 1];
      if (previous) {
        min = Math.max(min, previous.gapTop - OBSTACLE.maxShift);
        max = Math.min(max, previous.gapTop + OBSTACLE.maxShift);
      }
      list.push({ x, gapTop: min + random() * (max - min), passed: false });
    }

    // Moves obstacles left, scores the ones the player got past, drops ones that left the screen,
    // adds new ones on the right. playerX is the left edge of the player's hitbox.
    function update(dt, playerX) {
      for (const o of list) {
        o.x -= OBSTACLE.speed * dt;
        if (!o.passed && o.x + OBSTACLE.width < playerX) {
          o.passed = true;
          score += 1;
        }
      }
      list = list.filter((o) => o.x + OBSTACLE.width > 0);

      const last = list[list.length - 1];
      if (!last) spawn(worldWidth);
      else if (last.x <= worldWidth - OBSTACLE.spacing) spawn(last.x + OBSTACLE.spacing);
    }

    // The solid parts as rectangles: one above and one below each opening.
    function getRects() {
      return list.flatMap((o) => [
        { x: o.x, y: 0, width: OBSTACLE.width, height: o.gapTop },
        {
          x: o.x,
          y: o.gapTop + OBSTACLE.gap,
          width: OBSTACLE.width,
          height: worldHeight - o.gapTop - OBSTACLE.gap,
        },
      ]);
    }

    // True when the box (x, y, width, height) touches any solid part.
    function hits(box) {
      return getRects().some((rect) => overlaps(box, rect));
    }

    function getScore() {
      return score;
    }

    reset();
    return { reset, update, getRects, hits, getScore };
  }

  const api = { OBSTACLE, createObstacles };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SkyFlapObstacles = api;
})(this);
