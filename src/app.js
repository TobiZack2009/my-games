import BulletHell from './games/bullet-hell/index.js';
import createPongGame from './games/pong/index.js';
import createMazeGame from './games/maze/maze.js';
import FlappyBird from './games/flappy-bird/index.js';
import createAutoRunnerGame from './games/auto-runner/index.js';

const mainMenu = document.getElementById('main-menu');
const gameCanvas = document.getElementById('game-canvas');
const gameCards = document.querySelectorAll('.game-card');

let currentGame = null;

function resizeCanvas() {
    const aspectRatio = 16 / 9;
    const screenWidth = window.innerWidth;
    const screenHeight = window.innerHeight;
    
    let canvasWidth = screenWidth;
    let canvasHeight = screenWidth / aspectRatio;

    if (canvasHeight > screenHeight) {
        canvasHeight = screenHeight;
        canvasWidth = screenHeight * aspectRatio;
    }

    gameCanvas.width = canvasWidth;
    gameCanvas.height = canvasHeight;

    gameCanvas.style.position = 'absolute';
    gameCanvas.style.left = `${(screenWidth - canvasWidth) / 2}px`;
    gameCanvas.style.top = `${(screenHeight - canvasHeight) / 2}px`;

    if (currentGame && currentGame.resize) {
        currentGame.resize(canvasWidth, canvasHeight);
    }
}
gameCards.forEach(card => {
  card.addEventListener('click', async () => {
    try {
      const game = card.dataset.game;
      mainMenu.style.display = 'none';
      gameCanvas.style.display = 'block';

      resizeCanvas();

      if (game === 'bullet-hell') {
        currentGame = new BulletHell(gameCanvas);
        currentGame.start();
      } else if (game === 'pong') {
        currentGame = createPongGame(gameCanvas);
        currentGame.start();
      } else if (game === 'maze') {
        currentGame = createMazeGame(gameCanvas);
        await currentGame.init();
      } else if (game === 'flappy-bird') {
        currentGame = new FlappyBird(gameCanvas);
        await currentGame.start();
      } else if (game === 'auto-runner') {
        currentGame = createAutoRunnerGame(gameCanvas);
        currentGame.start();
      }

      let lastTime = 0;
      function gameLoop(timestamp) {
          const deltaTime = timestamp - lastTime;
          lastTime = timestamp;

          if (currentGame) {
              currentGame.update(deltaTime);
              const ctx = gameCanvas.getContext('2d');
              currentGame.render(ctx);
          }

          requestAnimationFrame(gameLoop);
      }

      requestAnimationFrame(gameLoop);
    } catch (err) {
      console.error("Error starting game:", err);
      const ctx = gameCanvas.getContext('2d');
      ctx.fillStyle = 'red';
      ctx.font = '20px sans-serif';
      ctx.fillText('Error loading game. Check console for details.', 50, 50);
    }
  });
});

window.addEventListener('resize', resizeCanvas, false);
