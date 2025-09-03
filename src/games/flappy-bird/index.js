import AudioManager from '../../audio.js';
import { loadImage } from '../../images.js';

const images = {
    'bird-frames':['bird-sheet0.webp','bird-sheet1.webp'],
    'top-pipe':'toppipe-sheet0.webp',
    'bottom-pipe':'bottompipe-sheet0.webp',
    'floor':'tiledbackground-sheet0.webp',
    'grass':'tiledbackground2-sheet0.webp',
    'background':'background-sheet0.webp',
};

class Bird {
    constructor(x, y, radius, images) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.images = images;
        this.velocity = 0;
        this.gravity = 0.5;
        this.lift = -10;
        this.frame = 0;
        this.frameCounter = 0;
    }

    update() {
        this.velocity += this.gravity;
        this.y += this.velocity;

        this.frameCounter++;
        if (this.frameCounter % 10 === 0) {
            this.frame = (this.frame + 1) % this.images['bird-frames'].length;
        }
    }

    up() {
        this.velocity = this.lift;
    }

    draw(ctx) {
        const image = this.images['bird-frames'][this.frame];
        ctx.drawImage(image, this.x - image.width / 2, this.y - image.height / 2);
    }
}

class Pipe {
    constructor(x, y, width, height, image, speed, pipeType) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.image = image;
        this.speed = speed;
        this.pipeType = pipeType;
    }

    update() {
        this.x -= this.speed;
    }

    draw(ctx) {
        if (this.pipeType === 'top') {
            ctx.drawImage(this.image, this.x, this.y + this.height - this.image.height, this.width, this.image.height);
        } else {
            ctx.drawImage(this.image, this.x, this.y, this.width, this.image.height);
        }
    }
}

export default class FlappyBird {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d");
        this.audioManager = new AudioManager();
        this.images = {};
        this.pipeGap = 200;
        this.pipeWidth = 100;
        this.pipeSpawnCooldown = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('flappyBirdHighScore') || 0;
        this.gameOver = false;
        this.gameStarted = false;
        this.pipes = [];
        this.backgroundOffset = 0;

        document.addEventListener('keydown', (e) => this.handleInput(e));
        this.canvas.addEventListener('touchstart', (e) => this.handleInput(e));
    }

    async loadImages() {
        const imagePromises = Object.entries(images).map(([name, path]) => {
            if (Array.isArray(path)) {
                return Promise.all(path.map(p => loadImage(p))).then(images => [name, images]);
            } else {
                return loadImage(path).then(image => [name, image]);
            }
        });

        const loadedImages = await Promise.all(imagePromises);
        loadedImages.forEach(([name, image]) => {
            this.images[name] = image;
        });
    }

    handleInput(e) {
        if (e.code === 'Space' || e.type === 'touchstart') {
            if (!this.gameStarted) {
                this.gameStarted = true;
            }
            if (!this.gameOver) {
                this.bird.up();
            } else {
                this.reset();
            }
        }
    }

    reset() {
        this.bird = new Bird(1280 / 4, 720 / 2, 20, this.images);
        this.pipes = [];
        this.score = 0;
        this.gameOver = false;
        this.gameStarted = false;
        this.pipeSpawnCooldown = 0;
        this.backgroundOffset = 0;
    }

    update() {
        if (!this.gameStarted || this.gameOver) {
            return;
        }

        this.backgroundOffset += 1;

        this.bird.update();

        if (this.pipeSpawnCooldown <= 0) {
            this.spawnPipe();
            this.pipeSpawnCooldown = 120;
        } else {
            this.pipeSpawnCooldown--;
        }

        this.pipes.forEach(pipe => pipe.update());
        this.pipes = this.pipes.filter(pipe => pipe.x + this.pipeWidth > 0);

        this.checkCollisions();
        this.updateScore();
    }

    spawnPipe() {
        const height = Math.random() * (720 - this.pipeGap - 200) + 100;
        const x = 1280;
        const speed = 5;

        this.pipes.push(new Pipe(x, 0, this.pipeWidth, height, this.images['top-pipe'], speed, 'top'));
        this.pipes.push(new Pipe(x, height + this.pipeGap, this.pipeWidth, 720 - height - this.pipeGap, this.images['bottom-pipe'], speed, 'bottom'));
    }

    checkCollisions() {
        const birdImage = this.images['bird-frames'][this.bird.frame];
        if (this.bird.y + birdImage.height / 2 > 720 - this.images.floor.height || this.bird.y - birdImage.height / 2 < 0) {
            this.endGame();
        }

        this.pipes.forEach(pipe => {
            if (this.isColliding(this.bird, pipe)) {
                this.endGame();
            }
        });
    }

    isColliding(bird, pipe) {
        const birdImage = this.images['bird-frames'][bird.frame];
        const birdLeft = bird.x - birdImage.width / 2;
        const birdRight = bird.x + birdImage.width / 2;
        const birdTop = bird.y - birdImage.height / 2;
        const birdBottom = bird.y + birdImage.height / 2;

        const pipeLeft = pipe.x;
        const pipeRight = pipe.x + pipe.width;
        const pipeTop = pipe.y;
        const pipeBottom = pipe.y + pipe.height;

        return birdRight > pipeLeft && birdLeft < pipeRight && birdBottom > pipeTop && birdTop < pipeBottom;
    }

    updateScore() {
        this.pipes.forEach(pipe => {
            if (!pipe.passed && pipe.x + pipe.width < this.bird.x) {
                pipe.passed = true;
                this.score += 0.5; // because there are two pipes
            }
        });
    }

    endGame() {
        this.gameOver = true;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('flappyBirdHighScore', this.highScore);
        }
    }

    draw() {
        this.scale = this.canvas.width / 1280;
        this.ctx.save();
        this.ctx.scale(this.scale, this.scale);

        // Draw background
        const bgImage = this.images.background;
        const bgWidth = bgImage.width;
        const bgOffset = this.backgroundOffset % bgWidth;
        for (let i = 0; i < Math.ceil(1280 / bgWidth) + 1; i++) {
            this.ctx.drawImage(bgImage, i * bgWidth - bgOffset, 0, bgWidth, 720);
        }
        
        if (!this.gameStarted) {
            this.drawStartScreen();
            this.ctx.restore();
            return;
        }

        this.bird.draw(this.ctx);
        this.pipes.forEach(pipe => pipe.draw(this.ctx));

        // Draw grass
        const grassImage = this.images.grass;
        const grassWidth = grassImage.width;
        const grassOffset = (this.backgroundOffset * 2) % grassWidth;
        for (let i = 0; i < Math.ceil(1280 / grassWidth) + 1; i++) {
            this.ctx.drawImage(grassImage, i * grassWidth - grassOffset, 720 - grassImage.height, grassWidth, grassImage.height);
        }

        // Draw floor
        const floorImage = this.images.floor;
        const floorWidth = floorImage.width;
        const floorOffset = (this.backgroundOffset * 2) % floorWidth;
        for (let i = 0; i < Math.ceil(1280 / floorWidth) + 1; i++) {
            this.ctx.drawImage(floorImage, i * floorWidth - floorOffset, 720 - floorImage.height, floorWidth, floorImage.height);
        }


        this.drawScore();

        if (this.gameOver) {
            this.drawGameOverScreen();
        }
        
        this.ctx.restore();
    }

    drawStartScreen() {
        this.ctx.fillStyle = 'black';
        this.ctx.font = '48px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Flappy Bird', 1280 / 2, 720 / 2 - 100);
        this.ctx.font = '24px sans-serif';
        this.ctx.fillText('Press Space or Tap to Start', 1280 / 2, 720 / 2);
    }
    
    drawGameOverScreen() {
        this.ctx.fillStyle = 'black';
        this.ctx.font = '48px sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Game Over', 1280 / 2, 720 / 2 - 100);
        this.ctx.font = '24px sans-serif';
        this.ctx.fillText(`Score: ${this.score}`, 1280 / 2, 720 / 2);
        this.ctx.fillText(`High Score: ${this.highScore}`, 1280 / 2, 720 / 2 + 40);
        this.ctx.fillText('Press Space or Tap to Restart', 1280 / 2, 720 / 2 + 80);
    }

    drawScore() {
        this.ctx.fillStyle = 'white';
        this.ctx.font = '36px sans-serif';
        this.ctx.textAlign = 'left';
        this.ctx.fillText(`Score: ${this.score}`, 10, 40);
        this.ctx.textAlign = 'right';
        this.ctx.fillText(`High Score: ${this.highScore}`, 1280 - 10, 40);
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }

    async start() {
        console.log("Starting Flappy Bird game...");
        await this.loadImages();
        console.log("Images loaded.", this.images);
        this.bird = new Bird(1280 / 4, 720 / 2, 20, this.images);
        this.gameLoop();
    }
}