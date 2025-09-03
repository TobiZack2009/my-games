class Bullet {
  constructor(x, y, radius, color, speed, isPlayerBullet = true) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
    this.speed = speed;
    this.isPlayerBullet = isPlayerBullet;
  }

  update() {
    if (this.speedX && this.speedY) {
      this.x += this.speedX;
      this.y += this.speedY;
    } else {
      this.y += this.isPlayerBullet ? -this.speed : this.speed;
    }
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

class Enemy {
  constructor(x, y, width, height, color, speed, health) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.color = color;
    this.speed = speed;
    this.health = health;
    this.damage = 20;
  }

  update() {
    this.y += this.speed;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }

  takeDamage(damage, enemyBullets, audioManager) {
    this.health -= damage;
  }
}

class ShooterEnemy extends Enemy {
  constructor(x, y, width, height, color, speed, health, shootCooldown) {
    super(x, y, width, height, color, speed, health);
    this.shootCooldown = shootCooldown;
    this.shootTimer = 0;
  }

  update(enemyBullets, audioManager) {
    super.update();
    this.shootTimer++;
    if (this.shootTimer >= this.shootCooldown) {
      this.shoot(enemyBullets, audioManager);
      this.shootTimer = 0;
    }
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + this.width, this.y);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height);
    ctx.closePath();
    ctx.fill();
  }

  shoot(enemyBullets, audioManager) {
    audioManager.play('enemy_shoot');
    const bullet = new Bullet(this.x + this.width / 2, this.y + this.height, 5, 'yellow', 3, false);
    enemyBullets.push(bullet);
  }
}

class ExplodingEnemy extends Enemy {
  constructor(x, y, width, height, color, speed, health) {
    super(x, y, width, height, color, speed, health);
  }

  takeDamage(damage, enemyBullets, audioManager) {
    this.health -= damage;
    if (this.health <= 0) {
      this.explode(enemyBullets, audioManager);
    }
  }

  explode(enemyBullets, audioManager) {
    audioManager.play('explosion');
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const speed = 3;
      const bullet = new Bullet(this.x, this.y, 5, "orange", 0, false);
      bullet.speedX = Math.cos(angle) * speed;
      bullet.speedY = Math.sin(angle) * speed;
      enemyBullets.push(bullet);
    }
  }
}

class DelayedHomingEnemy extends Enemy {
  constructor(x, y, width, height, color, speed, health, player) {
    super(x, y, width, height, color, speed, health);
    this.player = player;
    this.targetX = this.player.x;
    this.updateTargetX();
    this.damage = 10;
  }

  updateTargetX() {
    this.targetX = this.player.x;
    setTimeout(() => this.updateTargetX(), 1000);
  }

  update() {
    super.update();
    if (this.x < this.targetX) {
      this.x += this.speed / 2;
    }
    if (this.x > this.targetX) {
      this.x -= this.speed / 2;
    }
  }
}

class TimeBombEnemy extends Enemy {
  constructor(x, y, width, height, color, health) {
    super(x, y, width, height, color, 0, health);
    this.timer = 30; // .5 seconds
    this.damage = 15;
  }

  update(enemyBullets, audioManager) {
    this.timer--;
    if (this.timer <= 0) {
      this.explode(enemyBullets, audioManager);
      this.health = 0;
    }
  }

  draw(ctx) {
    super.draw(ctx);
    ctx.fillStyle = "white";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      Math.ceil(this.timer / 60),
      this.x + this.width / 2,
      this.y + this.height / 2
    );
  }

  explode(enemyBullets, audioManager) {
    audioManager.play('explosion');
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const speed = 3;
      const bullet = new Bullet(this.x, this.y, 5, "red", 0, false);
      bullet.speedX = Math.cos(angle) * speed;
      bullet.speedY = Math.sin(angle) * speed;
      enemyBullets.push(bullet);
    }
  }
}

class HomingEnemy extends Enemy {
  constructor(x, y, width, height, color, speed, health, player) {
    super(x, y, width, height, color, speed, health);
    this.player = player;
    this.damage = 15;
  }

  update() {
    super.update();
    if (this.x < this.player.x) {
      this.x += this.speed / 2;
    }
    if (this.x > this.player.x) {
      this.x -= this.speed / 2;
    }
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(this.x + this.width / 2, this.y);
    ctx.lineTo(this.x + this.width, this.y + this.height / 2);
    ctx.lineTo(this.x + this.width / 2, this.y + this.height);
    ctx.lineTo(this.x, this.y + this.height / 2);
    ctx.closePath();
    ctx.fill();
  }
}

class FastEnemy extends Enemy {
  constructor(x, y, width, height, color, speed, health) {
    super(x, y, width, height, color, speed * 2, health);
    this.damage = 15;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
  }
}

class TankEnemy extends Enemy {
  constructor(x, y, width, height, color, speed, health) {
    super(x, y, width, height, color, speed * 0.75, health * 5);
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, this.width, this.height);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 3;
    ctx.strokeRect(this.x, this.y, this.width, this.height);
  }
}

class PowerUp {
  constructor(x, y, radius, color, speed) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
    this.speed = speed;
  }

  update() {
    this.y += this.speed;
  }

  draw(ctx) {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("+", this.x, this.y);
  }
}

import AudioManager from '../../audio.js';

export default class BulletHell {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.audioManager = new AudioManager();
    window.audioManager=this.audioManager
    this.player = {
      x: 1280 / 2,
      y: 720 - 50,
      width: 40,
      height: 40,
      color: "white",
      health: 100,
      energy: 100,
    };
    this.keys = {};
    this.bullets = [];
    this.enemies = [];
    this.enemyBullets = [];
    this.powerUps = [];
    this.bulletCooldown = 0;
    this.enemySpawnCooldown = 0;
    this.powerUpSpawnCooldown = 0;
    this.score = 0;
    this.gameOver = false;
    this.gameTime = 0;
    this.bestTime = localStorage.getItem("bulletHellBestTime") || 0;
    this.backgroundStars = [];

    for (let i = 0; i < 100; i++) {
      this.backgroundStars.push({
        x: Math.random() * 1280,
        y: Math.random() * 720,
        radius: Math.random() * 1.5,
        speed: Math.random() * 0.5 + 0.25
      });
    }

    document.addEventListener("keydown", (e) => (this.keys[e.key] = true));
    document.addEventListener("keyup", (e) => (this.keys[e.key] = false));

    this.loadSounds();
  }

  async loadSounds() {
    Promise.allSettled([
     this.audioManager.loadSound('music'),
     this.audioManager.loadSound('player_shoot'),
     this.audioManager.loadSound('enemy_shoot'),
     this.audioManager.loadSound('enemy_hit'),
     this.audioManager.loadSound('player_hit'),
     this.audioManager.loadSound('explosion'),
     this.audioManager.loadSound('powerup')
  ]  )
    this.audioManager.play('music');
  }

  update() {
    this.scale = this.canvas.width / 1280;
    if (this.gameOver) {
      if (this.gameTime > this.bestTime) {
        this.bestTime = this.gameTime;
        localStorage.setItem("bulletHellBestTime", this.bestTime);
      }
      return;
    }

    this.gameTime++;
    this.player.energy -= 0.01;
    if (this.player.energy <= 0) {
        this.gameOver = true;
    }

    if (this.keys["ArrowLeft"] && this.player.x > 0) {
      this.player.x -= 5;
    }
    if (
      this.keys["ArrowRight"] &&
      this.player.x < 1280 - this.player.width
    ) {
      this.player.x += 5;
    }
    if (this.keys["ArrowUp"] && this.player.y > 0) {
      this.player.y -= 5;
    }
    if (
      this.keys["ArrowDown"] &&
      this.player.y < 720 - this.player.height
    ) {
      this.player.y += 5;
    }

    if (this.keys[" "] && this.bulletCooldown <= 0) {
      this.shoot();
      this.bulletCooldown = 20;
    }

    if (this.bulletCooldown > 0) {
      this.bulletCooldown--;
    }

    if (this.enemySpawnCooldown <= 0) {
      this.spawnEnemy();
      this.enemySpawnCooldown = Math.max(
        10,
        60 - Math.floor(this.gameTime / 500)
      ); // Decrease spawn cooldown over time
    }

    if (this.enemySpawnCooldown > 0) {
      this.enemySpawnCooldown--;
    }

    this.bullets.forEach((bullet) => bullet.update());
    this.bullets = this.bullets.filter((bullet) => bullet.y > 0);

    this.enemyBullets.forEach((bullet) => bullet.update());
    this.enemyBullets = this.enemyBullets.filter(
      (bullet) =>
        bullet.y < this.canvas.height &&
        bullet.y > 0 &&
        bullet.x > 0 &&
        bullet.x < this.canvas.width
    );

    this.enemies.forEach((enemy) => enemy.update(this.enemyBullets, this.audioManager));
    this.enemies = this.enemies.filter(
      (enemy) => enemy.y < this.canvas.height && enemy.health > 0
    );

    this.powerUps.forEach((powerUp) => powerUp.update());
    this.powerUps = this.powerUps.filter(
      (powerUp) => powerUp.y < this.canvas.height
    );

    if (this.powerUpSpawnCooldown <= 0) {
      this.spawnPowerUp();
      this.powerUpSpawnCooldown = 1200 + Math.random() * 1600;
    }

    if (this.powerUpSpawnCooldown > 0) {
      this.powerUpSpawnCooldown--;
    }

    this.backgroundStars.forEach((star) => {
      star.y += star.speed * this.scale;
      if (star.y > this.canvas.height) {
        star.y = 0;
        star.x = Math.random() * this.canvas.width;
      }
    });

    this.checkCollisions();
  }

  spawnPowerUp() {
    const x = Math.random() * (1280 - 20) + 10;
    this.powerUps.push(new PowerUp(x, 0, 10, "gold", 1));
  }

  shoot() {
    this.audioManager.play('player_shoot');
    const bullet = new Bullet(
      this.player.x + this.player.width / 2,
      this.player.y,
      5,
      "white",
      5
    );
    this.bullets.push(bullet);
  }

  spawnEnemy() {
    const x = Math.random() * (1280 - 50) + 25;
    const speed = 1 + Math.floor(this.gameTime / 600);

    const timeFactor = Math.min(1, this.gameTime / 18000);

    const enemyProbabilities = {
      normal: 1 - timeFactor * 0.6,
      shooter: timeFactor * 0.2,
      homing: timeFactor * 0.1,
      fast: timeFactor * 0.1,
      tank: timeFactor * 0.05,
      exploding: timeFactor * 0.1,
      delayedHoming: timeFactor * 0.1,
      timeBomb: timeFactor * 0.05,
    };

    const enemyType = Math.random();
    let cumulativeProbability = 0;

    if (enemyType < (cumulativeProbability += enemyProbabilities.normal)) {
      this.enemies.push(new Enemy(x, 0, 30, 30, "red", speed, 20));
    } else if (
      enemyType < (cumulativeProbability += enemyProbabilities.shooter)
    ) {
      this.enemies.push(
        new ShooterEnemy(x, 0, 30, 30, "cyan", speed, 40, 60)
      );
    } else if (
      enemyType < (cumulativeProbability += enemyProbabilities.homing)
    ) {
      this.enemies.push(
        new HomingEnemy(x, 0, 30, 30, "magenta", speed, 30, this.player)
      );
    } else if (enemyType < (cumulativeProbability += enemyProbabilities.fast)) {
      this.enemies.push(new FastEnemy(x, 0, 20, 20, "orange", speed, 10));
    } else if (enemyType < (cumulativeProbability += enemyProbabilities.tank)) {
      this.enemies.push(new TankEnemy(x, 0, 50, 50, "green", speed, 100));
    } else if (
      enemyType < (cumulativeProbability += enemyProbabilities.exploding)
    ) {
      this.enemies.push(
        new ExplodingEnemy(x, 0, 30, 30, "orange", speed, 50)
      );
    } else if (
      enemyType < (cumulativeProbability += enemyProbabilities.delayedHoming)
    ) {
      this.enemies.push(
        new DelayedHomingEnemy(x, 0, 30, 30, "purple", speed, 40, this.player)
      );
    } else {
      this.enemies.push(
        new TimeBombEnemy(x, 0, 30, 30, "brown", 100)
      );
    }
  }

  checkCollisions() {
    // Player Bullets and Enemies
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const bullet = this.bullets[i];
        const enemy = this.enemies[j];

        if (bullet && enemy && this.isColliding(bullet, enemy)) {
          this.bullets.splice(i, 1);
          enemy.takeDamage(20, this.enemyBullets, this.audioManager);
          this.audioManager.play('enemy_hit');
          if (enemy.health <= 0) {
            this.score += 10;
            this.player.energy = Math.min(100, this.player.energy + 15);
          }
        }
      }
    }

    // Player and Enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      if (this.isColliding(this.player, enemy)) {
        this.enemies.splice(i, 1);
        this.player.health -= enemy.damage ? enemy.damage : 20;
        this.audioManager.play('player_hit');
        if (this.player.health <= 0) {
          this.gameOver = true;
        }
      }
    }

    // Enemy Bullets and Player
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const bullet = this.enemyBullets[i];
      if (this.isColliding(this.player, bullet)) {
        this.enemyBullets.splice(i, 1);
        this.player.health -= 10;
        this.audioManager.play('player_hit');
        if (this.player.health <= 0) {
          this.gameOver = true;
        }
      }
    }

    // Player and Power-ups
    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];
      if (this.isColliding(this.player, powerUp)) {
        this.powerUps.splice(i, 1);
        this.player.health = Math.min(100, this.player.health + 20);
        this.audioManager.play('powerup');
      }
    }
  }

  isColliding(rect1, rect2) {
    if (rect1 instanceof Bullet || rect1 instanceof PowerUp) {
      const circle = rect1;
      const rect = rect2;
      const distX = Math.abs(circle.x - rect.x - rect.width / 2);
      const distY = Math.abs(circle.y - rect.y - rect.height / 2);

      if (distX > rect.width / 2 + circle.radius) {
        return false;
      }
      if (distY > rect.height / 2 + circle.radius) {
        return false;
      }

      if (distX <= rect.width / 2) {
        return true;
      }
      if (distY <= rect.height / 2) {
        return true;
      }

      const dx = distX - rect.width / 2;
      const dy = distY - rect.height / 2;
      return dx * dx + dy * dy <= circle.radius * circle.radius;
    } else if (rect2 instanceof Bullet || rect2 instanceof PowerUp) {
      const circle = rect2;
      const rect = rect1;
      const distX = Math.abs(circle.x - rect.x - rect.width / 2);
      const distY = Math.abs(circle.y - rect.y - rect.height / 2);

      if (distX > rect.width / 2 + circle.radius) {
        return false;
      }
      if (distY > rect.height / 2 + circle.radius) {
        return false;
      }

      if (distX <= rect.width / 2) {
        return true;
      }
      if (distY <= rect.height / 2) {
        return true;
      }

      const dx = distX - rect.width / 2;
      const dy = distY - rect.height / 2;
      return dx * dx + dy * dy <= circle.radius * circle.radius;
    } else {
      return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
      );
    }
  }

  draw() {
    this.ctx.fillStyle = "black";
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.backgroundStars.forEach((star) => {
        this.ctx.fillStyle = "white";
        this.ctx.beginPath();
        this.ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        this.ctx.fill();
    });

    this.ctx.save();
    this.ctx.scale(this.scale, this.scale);

    if (this.gameOver) {
      this.ctx.fillStyle = "white";
      this.ctx.font = "48px sans-serif";
      this.ctx.textAlign = "center";
      this.ctx.fillText(
        "Game Over",
        1280 / 2,
        720 / 2
      );
      this.ctx.font = "24px sans-serif";
      this.ctx.fillText(
        `Score: ${this.score}`,
        1280 / 2,
        720 / 2 + 40
      );
      this.ctx.restore();
      return;
    }

    this.drawPlayer();

    this.bullets.forEach((bullet) => bullet.draw(this.ctx));
    this.enemyBullets.forEach((bullet) => bullet.draw(this.ctx));
    this.enemies.forEach((enemy) => enemy.draw(this.ctx));
    this.powerUps.forEach((powerUp) => powerUp.draw(this.ctx));

    // Draw UI
    this.ctx.fillStyle = "white";
    this.ctx.font = "24px sans-serif";
    this.ctx.textAlign = "left";
    this.ctx.fillText(`Score: ${this.score}`, 10, 30);
    this.ctx.fillText(`Health: ${this.player.health}`, 10, 60);

    this.ctx.fillStyle = 'gray';
    this.ctx.fillRect(10, 90, 200, 20);
    this.ctx.fillStyle = 'cyan';
    this.ctx.fillRect(10, 90, (this.player.energy / 100) * 200, 20);

    this.ctx.fillStyle='white'
    const seconds = Math.floor(this.gameTime / 60);
    const minutes = Math.floor(seconds / 60);
    const displaySeconds = seconds % 60;
    this.ctx.textAlign = "right";
    this.ctx.fillText(
      `Time: ${minutes.toString().padStart(2, "0")}:${displaySeconds
        .toString()
        .padStart(2, "0")}`,
      1280 - 10,
      30
    );

    const bestSeconds = Math.floor(this.bestTime / 60);
    const bestMinutes = Math.floor(bestSeconds / 60);
    const bestDisplaySeconds = bestSeconds % 60;
    this.ctx.fillText(
      `Best Time: ${bestMinutes
        .toString()
        .padStart(2, "0")}:${bestDisplaySeconds.toString().padStart(2, "0")}`,
      1280 - 10,
      60
    );
    this.ctx.restore();
  }

  drawPlayer() {
    this.ctx.strokeStyle = this.player.color;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.moveTo(this.player.x, this.player.y + this.player.height);
    this.ctx.lineTo(this.player.x + this.player.width / 2, this.player.y);
    this.ctx.lineTo(
      this.player.x + this.player.width,
      this.player.y + this.player.height
    );
    this.ctx.closePath();
    this.ctx.stroke();
  }

  gameLoop() {
    this.update();
    this.draw();
    setTimeout(() => this.gameLoop(), 1000 / 80);
  }

  start() {
    this.gameLoop();
  }
}
