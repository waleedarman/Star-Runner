import { startGame, resetGame, onGameOver } from "./main.js";

const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const gameOverScreen = document.getElementById("gameOverScreen");
const retryBtn = document.getElementById("retryBtn");
const winScreen = document.getElementById("winScreen");
const winBtn = document.getElementById("winBtn");

startBtn.addEventListener("click", () => {
  startScreen.style.display = "none";
  startGame();

  onGameOver(() => {
    if (!gameOverScreen.style.display.includes("flex") &&
        !winScreen.style.display.includes("flex")) {
      gameOverScreen.style.display = "flex";
    }
  });
});

retryBtn.addEventListener("click", () => {
  gameOverScreen.style.display = "none";
  resetGame();

  onGameOver(() => {
    if (!gameOverScreen.style.display.includes("flex") &&
        !winScreen.style.display.includes("flex")) {
      gameOverScreen.style.display = "flex";
    }
  });
});

winBtn.addEventListener("click", () => {
  winScreen.style.display = "none";
  resetGame();
});
