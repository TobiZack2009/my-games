
const particles = [];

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

export function init(canvas) {
  initParticles(canvas);
}

export function update(canvas) {
  updateParticles(canvas);
}

export function render(ctx) {
  renderParticles(ctx);
}
