/**
 * @typedef {object} GameState
 * @property {number} playerScore
 * @property {number} computerScore
 * @property {number} bestScore
 * @property {number} time
 * @property {boolean} paused
 * @property {boolean} gameOver
 */

/**
 * @typedef {object} Game
 * @property {(state: GameState) => void} onStateChange
 * @property {() => void} onGameOver
 * @property {() => void} start
 * @property {() => void} stop
 * @property {() => void} pause
 * @property {() => void} resume
 */

/**
 * @param {HTMLCanvasElement} canvas
 * @returns {Game}
 */

/**
 * @param {number} cx
 * @param {number} cy
 * @param {number} radius
 * @param {number} rx
 * @param {number} ry
 * @param {number} rw
 * @param {number} rh
 * @returns {boolean}
 */
function circleRectCollision(cx, cy, radius, rx, ry, rw, rh) {
  // Step 1: Find the closest point on the rectangle to the circle’s center
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));

  // Step 2: Compute distance between circle center and this closest point
  const dx = cx - closestX;
  const dy = cy - closestY;

  // Step 3: Compare with radius
  return (dx * dx + dy * dy) <= (radius * radius);
}

import createBall from './entities/ball.js';
import * as background from './background.js';
import createPlayer from './entities/player.js';
import createComputer from './entities/computer.js';

export default function createPongGame(canvas) {
  const ctx = canvas.getContext('2d');
  background.init(canvas);

  /** @type {GameState} */
  let state = {
    playerScore: 0,
    computerScore: 0,
    bestScore: localStorage.getItem('pongBestScore') || 0,
    time: 180,
    paused: false,
    gameOver: false,
  };

  const ball = createBall(canvas.width / 2, canvas.height / 2, 10);
  const player = createPlayer(30, canvas.height / 2 - 50, 20, 100, canvas.height);
  const computer = createComputer(canvas.width - 50, canvas.height / 2 - 50, 20, 100, canvas.height);

  function startGame() {
    state.time = 180;
    state.playerScore = 0;
    state.computerScore = 0;
    state.gameOver = false;
    computer.speed = 0.1;
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
  }

  function update() {
    if (state.paused || state.gameOver) {
      return;
    }

    background.update(canvas);

    state.time -= 1 / 60;

    ball.update();
    player.update();
    computer.update(ball);

    // Ball collision with top and bottom walls
    if (ball.y + ball.radius > canvas.height || ball.y - ball.radius < 0) {
      ball.dy *= -1;
    }

    // Ball collision with paddles
    if (circleRectCollision(ball.x,ball.y,ball.radius,player.x,player.y,player.width,player.height)||circleRectCollision(ball.x,ball.y,ball.radius,computer.x,computer.y,computer.width,computer.height)
    ) {
      ball.dx *= -1;
    }

    // Ball out of bounds
    if (ball.x + ball.radius < 0) {
      // Computer scores
      state.computerScore++;
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
      ball.dx=Math.abs(ball.dx)*[-1,1][Math.round(Math.random())]
      ball.dy=Math.abs(ball.dy)*[-1,1][Math.round(Math.random())]
    } else if (ball.x - ball.radius > canvas.width) {
      // Player scores
      state.playerScore++;
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
      ball.dx=Math.abs(ball.dx)*[-1,1][Math.round(Math.random())]
      ball.dy=Math.abs(ball.dy)*[-1,1][Math.round(Math.random())]
    }

    if (state.time <= 0) {
      state.gameOver = true;
      if (state.playerScore > state.bestScore) {
        state.bestScore = state.playerScore;
        localStorage.setItem('pongBestScore', state.bestScore);
      }
      if (game.onGameOver) {
        game.onGameOver();
      }
    }

    if (game.onStateChange) {
      game.onStateChange(state);
    }
  }

  function render() {
    ctx.fillStyle = 'rgba(0, 0, 50, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    background.render(ctx);

    if (state.gameOver) {
      renderGameOver();
      return;
    }

    renderHUD();
    ball.render(ctx);
    player.render(ctx);
    computer.render(ctx);
  }

  function renderGameOver() {
    ctx.fillStyle = 'white';
    ctx.font = '50px Arial';
    ctx.textAlign = 'center';
    const winner = state.playerScore > state.computerScore ? 'Player Wins!' : 'Computer Wins!';
    ctx.fillText(winner, canvas.width / 2, canvas.height / 2 - 100);
    ctx.font = '30px Arial';
    ctx.fillText(`Final Score: ${state.playerScore} - ${state.computerScore}`, canvas.width / 2, canvas.height / 2 - 50);
    ctx.fillText(`Best Score: ${state.bestScore}`, canvas.width / 2, canvas.height / 2);
  }

  function renderHUD() {
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${state.playerScore} - ${state.computerScore}`, canvas.width / 2, 40);
    ctx.fillText(`${Math.floor(state.time/60)}:${`${Math.floor(state.time%60)}`.padStart(2,'0')}`, canvas.width/2, canvas.height - 20);
  }

  function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      player.dy = -5;
    } else if (event.key === 'ArrowDown') {
      player.dy = 5;
    }
  });

  document.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      player.dy = 0;
    }
  });

  canvas.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    player.y = touch.clientY - rect.top - player.height / 2;
  });

  canvas.addEventListener('touchmove', (event) => {
    const touch = event.touches[0];
    const rect = canvas.getBoundingClientRect();
    player.y = touch.clientY - rect.top - player.height / 2;
  });

  canvas.addEventListener('click', () => {
    if (state.gameOver) {
      startGame();
    }
  });


  /** @type {Game} */
  const game = {
    onStateChange: () => {},
    onGameOver: () => {},
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      player.x = 30;
      player.y = canvas.height / 2 - 50;
      player.canvasHeight = canvas.height;
      computer.x = canvas.width - 50;
      computer.y = canvas.height / 2 - 50;
      computer.canvasHeight = canvas.height;
      ball.x = canvas.width / 2;
      ball.y = canvas.height / 2;
    },
    start() {
      startGame();
      gameLoop();
    },
    stop() {
      state.gameOver = true;
    },
    pause() {
      state.paused = true;
    },
    resume() {
      state.paused = false;
    },
  };

  return game;
}
