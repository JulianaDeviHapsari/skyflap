// Input, game loop, and drawing.
(function () {
  const { CONFIG, createPlayer } = window.SkyFlapPlayer;
  const { createObstacles } = window.SkyFlapObstacles;
  const canvas = document.getElementById('game');
  const resetButton = document.getElementById('reset');
  const ctx = canvas.getContext('2d');
  const player = createPlayer();
  const obstacles = createObstacles(CONFIG.worldWidth, CONFIG.worldHeight);

  const STEP = 1 / 120; // fixed time step: same physics on every screen refresh rate
  let lastTime = null;
  let accumulator = 0;
  let started = false; // false until the first run starts, while the start screen shows
  let gameOver = false; // true once the player hits an obstacle
  const showHitbox = new URLSearchParams(location.search).has('debug');

  // Starts a new run: player back at the start, no obstacles, score 0.
  function reset() {
    player.reset();
    obstacles.reset();
    started = true;
    gameOver = false;
    accumulator = 0;
  }

  // pointerdown covers both mouse click and touch, and fires once per tap.
  canvas.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    resetButton.blur(); // preventDefault keeps focus on Reset, so the next Space would restart the run
    player.boost();
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      if (event.target instanceof HTMLButtonElement) return; // let Space press the focused button
      event.preventDefault(); // stop page scrolling
      if (!started) reset(); // on the start screen, Space starts the first run, like Play
      else if (!event.repeat) player.boost(); // holding Space boosts only once
    } else if (event.code === 'KeyR' && !event.repeat) {
      reset();
    }
  });

  resetButton.addEventListener('click', () => {
    reset();
    resetButton.blur(); // so the next Space press boosts again
  });

  function draw() {
    ctx.fillStyle = '#8ecae6';
    ctx.fillRect(0, 0, CONFIG.worldWidth, CONFIG.worldHeight);
    ctx.fillStyle = '#023047';
    for (const rect of obstacles.getRects()) {
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    }

    const box = player.getHitbox();

    // Original character: a small paper glider.
    ctx.fillStyle = '#fb8500';
    ctx.beginPath();
    ctx.moveTo(box.x, box.y);
    ctx.lineTo(box.x + box.width, box.y + box.height / 2);
    ctx.lineTo(box.x, box.y + box.height);
    ctx.lineTo(box.x + box.width * 0.3, box.y + box.height / 2);
    ctx.closePath();
    ctx.fill();

    if (showHitbox) {
      ctx.strokeStyle = '#d00000';
      ctx.strokeRect(box.x, box.y, box.width, box.height);
    }
  }

  function frame(time) {
    if (lastTime !== null) {
      // Cap the gap so returning to an inactive tab does not cause a huge jump.
      accumulator += Math.min((time - lastTime) / 1000, 0.1);
    }
    lastTime = time;

    // Nothing moves before the first run, or after a hit until reset() starts a new run.
    while (started && !gameOver && accumulator >= STEP) {
      player.update(STEP);
      const box = player.getHitbox();
      obstacles.update(STEP, box.x);
      if (obstacles.hits(box)) gameOver = true;
      accumulator -= STEP;
    }

    draw();
    requestAnimationFrame(frame);
  }

  // Read-only access for the game screens (src/screens.js) and later features. See the README.
  window.SkyFlap = Object.freeze({
    getPosition: player.getPosition,
    getHitbox: player.getHitbox,
    getVelocity: player.getVelocity,
    getScore: obstacles.getScore,
    isStarted: () => started,
    isGameOver: () => gameOver,
    reset,
  });

  requestAnimationFrame(frame);
})();
