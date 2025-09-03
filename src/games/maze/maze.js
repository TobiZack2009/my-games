import {ballImg  } from "./ballImg.js";
import AudioManager from '../../audio.js';

const audioManager=new AudioManager()



/**
 * @typedef {Object} MazeGame
 * @property {function} init - Initializes the game
 * @property {function} update - Updates the game state
 * @property {function} render - Renders the game
 */

/**
 * @returns {MazeGame}
 */
export default function createMazeGame(canvas) {
  let maze, player, keys, door, collectedKeys, level, enemies, score, levelTime, particles = [], effectParticles = [], trailParticles = [], enemyTrailParticles = [];



  
  let shakeIntensity = 0;
  let shakeDuration = 0;
  let mazeRevealProgress = 0;
  const cellSize = 48;
  const keySvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -0.5 20 20" shape-rendering="crispEdges">
<metadata>Made with Pixels to Svg https://codepen.io/shshaw/pen/XbxvNj</metadata>
<path stroke="#000000" d="M8 1h3M7 2h1M11 2h1M6 3h1M12 3h1M5 4h1M9 4h1M13 4h1M5 5h1M8 5h3M13 5h1M5 6h1M8 6h3M13 6h1M5 7h1M9 7h1M13 7h1M6 8h1M12 8h1M7 9h1M11 9h1M8 10h1M11 10h1M8 11h1M11 11h1M7 12h2M11 12h1M6 13h1M11 13h1M7 14h2M11 14h1M7 15h1M11 15h1M7 16h2M11 16h1M6 17h1M11 17h1M7 18h4" />
<path stroke="#fbfabc" d="M8 2h2M7 3h2M6 4h2M6 5h1M6 6h1M7 13h1M7 17h1" />
<path stroke="#dbb43a" d="M10 2h1M9 3h2M8 4h1M10 4h2M7 5h1M7 6h1M6 7h3M7 8h3M8 9h2M9 10h1M9 11h1M9 12h1M9 13h1M9 14h1M9 15h1M9 16h1M9 17h1" />
<path stroke="#b5952f" d="M11 3h1M12 4h1M11 5h2M11 6h2M10 7h3M10 8h2M10 9h1M10 10h1M10 11h1M10 12h1M8 13h1M10 13h1M10 14h1M8 15h1M10 15h1M10 16h1M8 17h1M10 17h1" />
</svg>`;
  const keyImage = new Image();
  keyImage.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(keySvg);

  function createParticle(canvas) {
    const size = Math.random() * 2 + 1;
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    const directionX = Math.random() * 2 - 1;
    const directionY = Math.random() * 2 - 1;
    return { x, y, size, directionX, directionY };
  }

  function initParticles(canvas) {
    for (let i = 0; i < 50; i++) {
      particles.push(createParticle(canvas));
    }
  }

  function updateParticles(canvas) {
    for (const particle of particles) {
      particle.x += particle.directionX;
      particle.y += particle.directionY;

      if (particle.x > canvas.width || particle.x < 0 || particle.y > canvas.height || particle.y < 0) {
        Object.assign(particle, createParticle(canvas));
      }
    }
  }

  function renderParticles(ctx) {
    ctx.fillStyle = 'rgba(100, 149, 237, 0.5)';
    for (const particle of particles) {
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function createEffectParticle(x, y) {
    return {
      x: x + 0.5 + Math.random() * 0.5 - 0.25,
      y: y + 0.5 + Math.random() * 0.5 - 0.25,
      size: Math.random() * 3 + 1,
      life: 60,
      maxLife: 60,
      color: `hsl(${Math.random() * 60 + 30}, 100%, 50%)`
    };
  }

  function createEffectParticles(keyX, keyY) {
    for (let i = 0; i < 10; i++) {
      effectParticles.push(createEffectParticle(keyX, keyY));
    }
  }

  function updateEffectParticles() {
    for (let i = effectParticles.length - 1; i >= 0; i--) {
      const p = effectParticles[i];
      p.life--;
      if (p.life <= 0) {
      effectParticles.splice(i, 1);
    }
    // Apply velocity if present, otherwise apply random movement
    if (p.vx !== undefined && p.vy !== undefined) {
        p.x += p.vx;
        p.y += p.vy;
    } else {
        p.x += (Math.random() - 0.5) * 0.05;
        p.y += (Math.random() - 0.5) * 0.05;
    }
    }
  }

  function renderEffectParticles(ctx) {
    for (const p of effectParticles) {
      const opacity = p.life / p.maxLife;
      ctx.fillStyle = p.color.replace(')',`,${opacity})`)
      ctx.beginPath();
      ctx.arc(p.x * cellSize, p.y * cellSize, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function createTrailParticle() {
    return {
      x: player.x,
      y: player.y,
      size: player.size * 0.8,
      life: 30,
      maxLife: 30,
      color: `hsl(0, 0%, 100%)` // White
    };
  }

  function updateTrailParticles() {
    // Add new particle periodically
    if (player.vx !== 0 || player.vy !== 0) { // Only if player is moving
      if (Math.random() < 0.5) { // Add a particle every other frame on average
        trailParticles.push(createTrailParticle());
      }
    }

    // Update existing particles
    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const p = trailParticles[i];
      p.life--;
      if (p.life <= 0) {
        trailParticles.splice(i, 1);
      }
      // Optional: make them shrink slightly
      p.size *= 0.95;
    }
  }

  function renderTrailParticles(ctx) {
    for (const p of trailParticles) {
      const opacity = p.life / p.maxLife;
      ctx.fillStyle = p.color.replace(')', `, ${opacity})`);
      ctx.beginPath();
      ctx.arc(p.x * cellSize, p.y * cellSize, p.size * cellSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function createEnemyTrailParticle(enemyX, enemyY) {
    return {
      x: enemyX,
      y: enemyY,
      size: 0.2,
      life: 20,
      maxLife: 20,
      color: `hsl(240, 100%, 50%)` // Blue, matching enemies
    };
  }

  function updateEnemyTrailParticles() {
    for (const enemy of enemies) {
      if (enemy.vx !== 0 || enemy.vy !== 0) { // Only if enemy is moving
        if (Math.random() < 0.3) { // Less frequent than player trail
          enemyTrailParticles.push(createEnemyTrailParticle(enemy.x, enemy.y));
        }
      }
    }

    // Update existing particles
    for (let i = enemyTrailParticles.length - 1; i >= 0; i--) {
      const p = enemyTrailParticles[i];
      p.life--;
      if (p.life <= 0) {
        enemyTrailParticles.splice(i, 1);
      }
      p.size *= 0.9; // Shrink faster
    }
  }

  function renderEnemyTrailParticles(ctx) {
    for (const p of enemyTrailParticles) {
      const opacity = p.life / p.maxLife;
      ctx.fillStyle = p.color.replace(')', `, ${opacity})`);
      ctx.beginPath();
      ctx.arc(p.x * cellSize, p.y * cellSize, p.size * cellSize / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function createDoorOpenEffect(doorX, doorY) {
    for (let i = 0; i < 30; i++) {
      effectParticles.push({
        x: doorX + 0.5 + (Math.random() - 0.5) * 1.5,
        y: doorY + 0.5 + (Math.random() - 0.5) * 1.5,
        size: Math.random() * 5 + 2,
        life: 120,
        maxLife: 120,
        color: `hsl(${Math.random() * 60 + 180}, 100%, 70%)`
      });
    }
  }

  function createEnemyHitEffect(enemyX, enemyY) {
    for (let i = 0; i < 15; i++) {
      effectParticles.push({
        x: enemyX + (Math.random() - 0.5) * 0.5,
        y: enemyY + (Math.random() - 0.5) * 0.5,
        size: Math.random() * 4 + 1,
        life: 90,
        maxLife: 90,
        color: `hsl(${Math.random() * 30}, 100%, 50%)`
      });
    }
  }

  function createMazeCompletionEffect() {
    for (let i = 0; i < 100; i++) {
      effectParticles.push({
        x: maze[0].length / 2 + (Math.random() - 0.5) * 5,
        y: maze.length / 2 + (Math.random() - 0.5) * 5,
        size: Math.random() * 8 + 3,
        life: 180,
        maxLife: 180,
        color: `hsl(${Math.random() * 360}, 100%, 80%)`,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5
      });
    }
  }

  /**
   * Initializes the game
   */
  async function init(newLevel = 1) {
    await Promise.allSettled([
        audioManager.loadSound('music'),
        audioManager.loadSound('player_shoot'),
        audioManager.loadSound('enemy_shoot'),
        audioManager.loadSound('enemy_hit'),
        audioManager.loadSound('player_hit'),
        audioManager.loadSound('explosion'),
        audioManager.loadSound('powerup'),
    ]);
    if (newLevel === 1) {
        score = 0;
        initParticles(canvas);
    }
    levelTime = 0;
    level = newLevel;
    const mazeWidth = 10 + level * 2;
    const mazeHeight = 10 + level * 2;
    const numKeys = 3 + Math.floor(level / 2);
    const numEnemies = 1 + Math.floor(level / 2);
    const mazeData = generateMaze(mazeWidth, mazeHeight, numKeys, numEnemies);
    maze = mazeData.maze;
    keys = mazeData.keys;
    door = mazeData.door;
    enemies = mazeData.enemies;
    door.isOpen = false;
    collectedKeys = 0;

    player = {
      x: 1.5,
      y: 1.5,
      vx: 0,
      vy: 0,
      speed: 3.5,
      size: 0.25,
    };

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp') {
            player.vy = -player.speed;
        } else if (e.key === 'ArrowDown') {
            player.vy = player.speed;
        } else if (e.key === 'ArrowLeft') {
            player.vx = -player.speed;
        } else if (e.key === 'ArrowRight') {
            player.vx = player.speed;
        }
    });

    document.addEventListener('keyup', (e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            player.vy = 0;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            player.vx = 0;
        }
    });
  }

  /**
   * Generates a maze using DFS
   * @param {number} width
   * @param {number} height
   * @param {number} numKeys
   * @param {number} numEnemies
   * @returns {{maze: number[][], keys: {x: number, y: number}[], door: {x: number, y: number}, enemies: any[]}}
   */
  function generateMaze(width, height, numKeys, numEnemies) {
    // Initialize maze with all walls (1s)
    const maze = Array(height).fill(0).map(() => Array(width).fill(1));

    // Initialize visited array
    const visited = Array(height).fill(0).map(() => Array(width).fill(false));

    // List of all cells (only odd coordinates for carving)
    const cells = [];
    for (let y = 1; y < height - 1; y += 2) {
        for (let x = 1; x < width - 1; x += 2) {
            cells.push({x, y});
        }
    }

    // Start at a random cell
    let currentCell = cells[Math.floor(Math.random() * cells.length)];
    maze[currentCell.y][currentCell.x] = 0; // Mark as path
    visited[currentCell.y][currentCell.x] = true;
    let visitedCount = 1;

    const totalCellsToVisit = cells.length;

    while (visitedCount < totalCellsToVisit) {
        const neighbors = [];
        // Check 4 directions (up, down, left, right)
        const directions = [[0, -2], [0, 2], [-2, 0], [2, 0]];

        for (const [dx, dy] of directions) {
            const nx = currentCell.x + dx;
            const ny = currentCell.y + dy;

            if (nx > 0 && nx < width - 1 && ny > 0 && ny < height - 1) {
                neighbors.push({x: nx, y: ny, wallX: currentCell.x + dx/2, wallY: currentCell.y + dy/2});
            }
        }

        // Choose a random neighbor
        const chosenNeighbor = neighbors[Math.floor(Math.random() * neighbors.length)];

        if (!visited[chosenNeighbor.y][chosenNeighbor.x]) {
            // Carve path
            maze[chosenNeighbor.y][chosenNeighbor.x] = 0;
            maze[chosenNeighbor.wallY][chosenNeighbor.wallX] = 0;
            visited[chosenNeighbor.y][chosenNeighbor.x] = true;
            visitedCount++;
        }
        currentCell = chosenNeighbor;
    }

    const emptyCells = [];
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            if (maze[y][x] === 0) {
                emptyCells.push({x, y});
            }
        }
    }

    // Place keys
    const keys = [];
    for (let i = 0; i < numKeys; i++) {
        const index = Math.floor(Math.random() * emptyCells.length);
        keys.push(emptyCells.splice(index, 1)[0]);
    }

    // Place enemies
    const enemies = [];
    for (let i = 0; i < numEnemies; i++) {
        const index = Math.floor(Math.random() * emptyCells.length);
        const pos = emptyCells.splice(index, 1)[0];
        const direction = Math.random() > 0.5 ? 'vertical' : 'horizontal';
        enemies.push({
            x: pos.x + 0.5,
            y: pos.y + 0.5,
            speed: 1,
            size: 0.3,
            direction,
            patrolMin: direction === 'vertical' ? pos.y - 2 : pos.x - 2,
            patrolMax: direction === 'vertical' ? pos.y + 2 : pos.x + 2,
            vx: direction === 'horizontal' ? 1 : 0,
            vy: direction === 'vertical' ? 1 : 0,
            flashTimer: 0 // New property
        });
    }

    // Place door
    let door = null;
    const exitY = height - 2;
    for (let x = width - 2; x > 0; x--) {
        if (maze[exitY - 1][x] === 0) {
            door = { x, y: exitY };
            break;
        }
    }
    if (!door) {
        door = { x: width - 2, y: height - 2 };
    }
    maze[door.y][door.x] = 0;


    return { maze, keys, door, enemies };
  }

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

  function isColliding(x, y) {
    const radius = player.size / 2;
    const playerCellX = Math.floor(x);
    const playerCellY = Math.floor(y);

    // Check 3x3 grid around player
    for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
            const cellX = playerCellX + j;
            const cellY = playerCellY + i;

            // Check if cell is outside the maze boundaries
            if (cellX < 0 || cellX >= maze[0].length || cellY < 0 || cellY >= maze.length) {
                // Treat out of bounds as a wall for collision purposes
                if (circleRectCollision(x, y, radius, cellX, cellY, 1, 1)) {
                    return true;
                }
                continue;
            }

            // Check if the cell is the door
            if (cellX === door.x && cellY === door.y && door.isOpen) {
                continue; // Door is open, no collision
            }

            // Check for wall collision
            if (maze[cellY][cellX] === 1) {
                if (circleRectCollision(x, y, radius, cellX, cellY, 1, 1)) {
                    return true;
                }
            }
        }
    }

    return false;
  }

  function isCollidingWithWall(x, y, size) {
    const halfSize = size / 2;
    const corners = [
        {x: x - halfSize, y: y - halfSize},
        {x: x + halfSize, y: y - halfSize},
        {x: x - halfSize, y: y + halfSize},
        {x: x + halfSize, y: y + halfSize},
    ];

    for (const corner of corners) {
        const cellX = Math.floor(corner.x);
        const cellY = Math.floor(corner.y);

        if (cellX < 0 || cellX >= maze[0].length || cellY < 0 || cellY >= maze.length) {
            return true; // Out of bounds
        }

        const cell = maze[cellY][cellX];
        if (cell === 1) {
            return true;
        }
    }
    return false;
  }

  /**
   * Updates the game state
   * @param {number} dt
   */
  function update(dt) {
    mazeRevealProgress = Math.min(1, mazeRevealProgress + dt / 2000);
    updateParticles(canvas);
    updateEffectParticles();
    updateTrailParticles();
    updateEnemyTrailParticles();

    levelTime += dt;

    if (keys.length === 0) {
        if (!door.isOpen) {
            door.isOpen = true;
            createDoorOpenEffect(door.x, door.y);
        }
    }

    // Move player
    const moveX = player.vx * dt / 1000;
    const moveY = player.vy * dt / 1000;
    const newX = player.x + moveX;
    const newY = player.y + moveY;
    if (!isColliding(newX, player.y)) {
        player.x = newX;
    }
    if (!isColliding(player.x, newY)) {
        player.y = newY;
    }

    // Move enemies
    for (const enemy of enemies) {
        if (enemy.flashTimer > 0) {
            enemy.flashTimer--;
        }
        const enemyMoveX = enemy.vx * enemy.speed * dt / 1000;
        const enemyMoveY = enemy.vy * enemy.speed * dt / 1000;
        const newEnemyX = enemy.x + enemyMoveX;
        const newEnemyY = enemy.y + enemyMoveY;

        if (enemy.direction === 'vertical') {
            if (isCollidingWithWall(enemy.x, newEnemyY, enemy.size)) {
                enemy.vy *= -1;
            } else {
                enemy.y = newEnemyY;
            }
            if (enemy.y > enemy.patrolMax) {
                enemy.y = enemy.patrolMax;
                enemy.vy *= -1;
            } else if (enemy.y < enemy.patrolMin) {
                enemy.y = enemy.patrolMin;
                enemy.vy *= -1;
            }
        } else { // horizontal
            if (isCollidingWithWall(newEnemyX, enemy.y, enemy.size)) {
                enemy.vx *= -1;
            } else {
                enemy.x = newEnemyX;
            }
            if (enemy.x > enemy.patrolMax) {
                enemy.x = enemy.patrolMax;
                enemy.vx *= -1;
            } else if (enemy.x < enemy.patrolMin) {
                enemy.x = enemy.patrolMin;
                enemy.vx *= -1;
            }
        }
    }

    // Check player-enemy collision
    for (const enemy of enemies) {
        if (circleRectCollision(
            player.x, player.y, player.size / 2,
            enemy.x - enemy.size / 2, enemy.y - enemy.size / 2, enemy.size, enemy.size
        )) {
            createEnemyHitEffect(enemy.x, enemy.y);
            player.x = 1.5;
            player.y = 1.5;
            player.vx = 0;
            player.vy = 0;
            return;
        }
    }

    // Check key collection
    for (let i = keys.length - 1; i >= 0; i--) {
        const key = keys[i];
        if (Math.floor(player.x) === key.x && Math.floor(player.y) === key.y) {
            keys.splice(i, 1);
            collectedKeys++;
            score += 100;
            createEffectParticles(key.x, key.y);
        }
    }

    // Check door entry
    if (Math.floor(player.x) === door.x && Math.floor(player.y) === door.y && door.isOpen) {
        score += 150; // Level complete bonus
        const timeBonus = Math.max(0, 400 - Math.floor(levelTime / 1000)); // Time bonus
        score += timeBonus;
        createMazeCompletionEffect(); // Call here
        init(level + 1);
    }
  }

  /**
   * Renders the game
   * @param {CanvasRenderingContext2D} ctx
   */
  function render(ctx) {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, width, height);

    renderParticles(ctx);

    const mazePixelWidth = maze[0].length * cellSize;
    const mazePixelHeight = maze.length * cellSize;

    // Calculate target camera position (player centered)
    let targetCameraX = player.x * cellSize - width / 2;
    let targetCameraY = player.y * cellSize - height / 2;

    // Calculate maze boundaries for camera clamping
    const maxCameraX = mazePixelWidth - width;
    const maxCameraY = mazePixelHeight - height;

    // Clamp camera to maze boundaries
    let cameraX = Math.max(0, Math.min(targetCameraX, maxCameraX));
    let cameraY = Math.max(0, Math.min(targetCameraY, maxCameraY));

    // Adjust camera to center maze if it's smaller than the screen
    if (mazePixelWidth < width) {
        cameraX = (mazePixelWidth - width) / 2;
    }
    if (mazePixelHeight < height) {
        cameraY = (mazePixelHeight - height) / 2;
    }

    ctx.save();
    ctx.translate(-cameraX, -cameraY);

    // Render maze elements and effects that are relative to the maze
    for (let y = 0; y < maze.length; y++) {
      for (let x = 0; x < maze[y].length; x++) {
        if (maze[y][x] === 1) {
          // Calculate distance from player to center of wall cell
          const wallCenterX = x + 0.5;
          const wallCenterY = y + 0.5;
          const dx = player.x - wallCenterX;
          const dy = player.y - wallCenterY;
          const distance = Math.sqrt(dx * dx + dy * dy);

          const glowRadius = 5; // Walls within 5 units will glow

          // Base HSL color for walls (light blue)
          const baseHue = 210;
          const baseSaturation = 100; // %
          const baseLightness = 79.4; // %

          let currentLightness = baseLightness;

          if (distance < glowRadius) {
            // Calculate glow intensity (0 to 1)
            let intensity = 1 - (distance / glowRadius); // Closer = brighter
            // Apply a smoothing function for "slowly transition" visually
            intensity = Math.pow(intensity, 2); // Quadratic ease-in

            // Interpolate lightness towards 100%
            currentLightness = baseLightness + (100 - baseLightness) * intensity;
          }

          ctx.fillStyle = `hsl(${baseHue}, ${baseSaturation}%, ${currentLightness}%)`;
          ctx.globalAlpha = mazeRevealProgress; // Apply global alpha for fade-in
          ctx.fillRect(x * cellSize, y * cellSize, cellSize + 1, cellSize + 1);
          ctx.globalAlpha = 1; // Reset global alpha
        }
      }
    }

    // Draw door
    ctx.fillStyle = door.isOpen ? 'green' : 'brown';
    ctx.fillRect(door.x * cellSize, door.y * cellSize, cellSize, cellSize);

    // Draw keys
    for (const key of keys) {
        if (keyImage.complete) {
            ctx.drawImage(keyImage, key.x * cellSize, key.y * cellSize, cellSize, cellSize);
        } else {
            ctx.fillStyle = 'yellow';
            ctx.fillRect(key.x * cellSize + cellSize / 4, key.y * cellSize + cellSize / 4, cellSize / 2, cellSize / 2);
        }
    }

    renderEnemyTrailParticles(ctx); // Moved here
    renderTrailParticles(ctx); // Moved here
    renderEffectParticles(ctx); // Moved here

    // Draw enemies
    ctx.fillStyle = 'blue';
    for (const enemy of enemies) {
        if (enemy.flashTimer > 0) {
            ctx.fillStyle = 'white'; // Flash white
        } else {
            ctx.fillStyle = 'blue'; // Default enemy color
        }
        ctx.fillRect((enemy.x - enemy.size/2) * cellSize, (enemy.y - enemy.size/2) * cellSize, enemy.size * cellSize, enemy.size * cellSize);
    }

    ctx.fillStyle = 'red';
    ctx.beginPath();
    ctx.arc(player.x * cellSize, player.y * cellSize, (player.size / 2) * cellSize, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // HUD
    ctx.fillStyle = 'white';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Score: ${score}`, 20, 30);
    ctx.textAlign = 'right';
    ctx.fillText(`Level: ${level}`, ctx.canvas.width - 20, 30);
  }

  return {
    init,
    update,
    render,
  };
}

