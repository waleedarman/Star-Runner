import Game from './game/Game.js';

let game;
let last = 0;
let started = false;

function loop(t) {
  const dt = Math.min((t - last) / 1000, 0.033);
  last = t;
  game.step(dt, t);
  requestAnimationFrame(loop);
}

export async function startGame() {
  if (started) return;
  started = true;

  const cvs = document.getElementById('game');
  game = new Game(cvs);

  await game.init();
  last = performance.now();
  requestAnimationFrame(loop);

  const pauseBtn = document.getElementById("pauseBtn");
  pauseBtn.addEventListener("click", () => {
    game.togglePause();
    pauseBtn.innerHTML = game.paused
      ? '<i class="bi bi-play-fill"></i>'
      : '<i class="bi bi-pause-fill"></i>';
  });
}

export function resetGame() {
  if (!game) return;
  game.reset();
  started = true;
  last = performance.now();
  requestAnimationFrame(loop);
}

export function onGameOver(callback) {
  const checkInterval = setInterval(() => {
    if (game && game.gameOver) {
      clearInterval(checkInterval);
      callback();
    }
  }, 500);
}
