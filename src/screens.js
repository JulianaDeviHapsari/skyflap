// Start screen, live score, and game over screen. Uses only the window.SkyFlap API.
(function () {
  const startScreen = document.getElementById('start-screen');
  const gameOverScreen = document.getElementById('game-over-screen');
  const liveScore = document.getElementById('live-score');
  const finalScore = document.getElementById('final-score');

  // Play and Play Again both start a fresh run with a score of 0.
  document.getElementById('play').addEventListener('click', SkyFlap.reset);
  document.getElementById('play-again').addEventListener('click', SkyFlap.reset);

  // Every frame, show the screen that matches the game.
  function update() {
    const started = SkyFlap.isStarted();
    const over = SkyFlap.isGameOver();
    startScreen.hidden = started;
    gameOverScreen.hidden = !over;
    liveScore.hidden = !started || over;

    const score = String(SkyFlap.getScore());
    if (liveScore.textContent !== score) {
      liveScore.textContent = score;
      finalScore.textContent = score;
    }

    requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
})();
