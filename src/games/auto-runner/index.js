/**
 * @typedef {object} GameState
 * @property {number} score
 * @property {number} bestScore
 * @property {boolean} paused
 * @property {boolean} gameOver
 * @property {string} gravityMode
 */

/**
 * @typedef {object} Game
 * @property {(state: GameState) => void} onStateChange
 * @property {() => void} onGameOver
 * @property {() => void} start
 * @property {() => void} stop
 * @property {() => void} pause
 * @property {() => void} resume
 * @property {(width: number, height: number) => void} resize
 */

import createPlayer from './entities/player.js';
import createPlatform from './entities/platform.js';
import * as background from './background.js';

/**
 * @param {HTMLCanvasElement} canvas
 * @returns {Game}
 */
export default function createAutoRunnerGame(canvas) {
  const ctx = canvas.getContext('2d');
  background.init(canvas);

  /** @type {GameState} */
  let state = {
    score: 0,
    bestScore: localStorage.getItem('autoRunnerBestScore') || 0,
    paused: false,
    gameOver: false,
    gravityMode: 'normal', // 'normal' or 'inverted'
  };

  let player;
  let platforms = [];
  let frameCount = 0;

  function startGame() {
    state.score = 0;
    state.gameOver = false;
    state.gravityMode = 'normal';
    player = createPlayer(50, canvas.height - 200, 40, 40); // Start higher
    player.gravityDirection = 1; // Ensure normal gravity at start
    const initialHeight = 100;
    platforms = [createPlatform(0, canvas.height - initialHeight, canvas.width * 2, initialHeight, ctx)];
    frameCount = 0;
  }

  function update() {
    if (state.paused || state.gameOver) {
      return;
    }

    background.update(canvas);
    frameCount++;
    state.score++;

    player.update();

    // Update platforms first
    for (const platform of platforms) {
      platform.update();
    }

    // Check for collision with platforms
    player.grounded = false;
    for (const platform of platforms) {
      if (player.x + player.width > platform.x && player.x < platform.x + platform.width) {
        if (player.gravityDirection === 1) { // Normal gravity
          if (player.y + player.height >= platform.y && player.dy >= 0) {
            player.grounded = true;
            player.dy = 0;
            player.y = platform.y - player.height;
          }
        } else { // Inverted gravity
          if (player.y <= platform.y + platform.height && player.dy <= 0) {
            player.grounded = true;
            player.dy = 0;
            player.y = platform.y + platform.height;
          }
        }
        break; 
      }
    }

    // Player falls off screen (if there are no platforms under them)
    if (player.gravityDirection === 1) { // Normal gravity
        if (!player.grounded && player.y > canvas.height) {
            endGame();
        }
    } else { // Inverted gravity
        if (!player.grounded && player.y + player.height < 0) {
            endGame();
        }
    }

    // Remove off-screen platforms
    platforms = platforms.filter((p) => p.x + p.width > 0);

    // Generate new platforms
    const lastPlatform = platforms[platforms.length - 1];
    const gap = Math.random() * 300 + 300; // Random gap between 300 and 600 pixels
    if (lastPlatform.x + lastPlatform.width + gap < canvas.width + 100) {
        const newHeight = Math.max(50, Math.min(300, lastPlatform.height + (Math.random() - 0.5) * 100));
        const newWidth = Math.random() * 300 + 200;
        platforms.push(createPlatform(lastPlatform.x + lastPlatform.width + gap, canvas.height - newHeight, newWidth, newHeight, ctx));
    }
    
    if (game.onStateChange) {
      game.onStateChange(state);
    }
  }
  
  function endGame() {
      state.gameOver = true;
      if (state.score > state.bestScore) {
        state.bestScore = state.score;
        localStorage.setItem('autoRunnerBestScore', state.bestScore);
      }
      if (game.onGameOver) {
        game.onGameOver();
      }
  }

  function render() {
    // The main game background color is set in the background.js file now
    background.render(ctx);

    if (state.gameOver) {
      renderGameOver();
      return;
    }

    renderHUD();
    player.render(ctx);
    platforms.forEach((p) => p.render(ctx));
  }

  function renderGameOver() {
    ctx.fillStyle = 'white';
    ctx.font = '50px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 50);
    ctx.font = '30px Arial';
    ctx.fillText(`Score: ${state.score}`, canvas.width / 2, canvas.height / 2);
    ctx.fillText(`Best Score: ${state.bestScore}`, canvas.width / 2, canvas.height / 2 + 40);
  }

  function renderHUD() {
    ctx.fillStyle = 'white';
    ctx.font = '30px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${state.score}`, 20, 40);
  }

  function handleJump() {
      if (!state.gameOver) {
          player.jump();
      }
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'ArrowUp') {
        handleJump();
    } else if (event.key === 'g') {
        player.invertGravity();
        state.gravityMode = player.gravityDirection === 1 ? 'normal' : 'inverted';
    }
  });

  canvas.addEventListener('touchstart', () => {
    handleJump();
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
      startGame();
    },
    start() {
      startGame();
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
    update,
    render,
  };

  return game;
}