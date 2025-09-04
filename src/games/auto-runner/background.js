const stars = [];
const numStars = 100; // Fewer stars
const nebulae = [];
const numNebulae = 5;
const planets = [];
const numPlanets = 3;

let dayProgress = 0;
const dayCycleSpeed = 0.0005; // Adjust for faster/slower transitions

const dayNightPalettes = [
  // Dawn
  {
    skyStart: '#FFDAB9', // Peach Puff
    skyEnd: '#87CEEB',   // Light Sky Blue
    planetColor: 'rgba(255, 165, 0, 0.5)', // Orange
    nebulaColor: 'rgba(255, 255, 255, 0.05)',
    starColor: 'rgba(255, 255, 255, 0.2)',
  },
  // Day
  {
    skyStart: '#87CEEB', // Light Sky Blue
    skyEnd: '#ADD8E6',   // Light Blue
    planetColor: 'rgba(173, 216, 230, 0.5)', // Light Blue
    nebulaColor: 'rgba(255, 255, 255, 0.08)',
    starColor: 'rgba(255, 255, 255, 0.1)', // Stars less visible
  },
  // Dusk
  {
    skyStart: '#FFDAB9', // Peach Puff
    skyEnd: '#8A2BE2',   // Blue Violet
    planetColor: 'rgba(138, 43, 226, 0.5)', // Blue Violet
    nebulaColor: 'rgba(255, 255, 255, 0.05)',
    starColor: 'rgba(255, 255, 255, 0.3)',
  },
  // Night
  {
    skyStart: '#000033', // Dark Blue
    skyEnd: '#000000',   // Black
    planetColor: 'rgba(100, 100, 150, 0.5)', // Muted Blue
    nebulaColor: 'rgba(50, 50, 100, 0.1)',
    starColor: 'rgba(255, 255, 255, 0.8)',
  },
];

function hexToRgb(hex) {
  const bigint = parseInt(hex.slice(1), 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return [r, g, b];
}

function rgbaToRgbArray(rgba) {
  const parts = rgba.match(/\d+(\.\d+)?/g).map(Number);
  return parts.length === 3 ? [...parts, 1] : parts; // Add alpha if missing
}

function interpolateColor(color1, color2, factor) {
  const c1 = color1.startsWith('#') ? hexToRgb(color1) : rgbaToRgbArray(color1);
  const c2 = color2.startsWith('#') ? hexToRgb(color2) : rgbaToRgbArray(color2);

  const r = Math.round(c1[0] + factor * (c2[0] - c1[0]));
  const g = Math.round(c1[1] + factor * (c2[1] - c1[1]));
  const b = Math.round(c1[2] + factor * (c2[2] - c1[2]));
  const a = (c1[3] || 1) + factor * ((c2[3] || 1) - (c1[3] || 1));

  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
}

function init(canvas) {
  stars.length = 0;
  nebulae.length = 0;
  planets.length = 0;

  for (let i = 0; i < numStars; i++) {
    stars.push(createStar(canvas));
  }
  for (let i = 0; i < numNebulae; i++) {
    nebulae.push(createNebula(canvas));
  }
  for (let i = 0; i < numPlanets; i++) {
    planets.push(createPlanet(canvas));
  }
}

function createStar(canvas, onRight = false) {
  const x = onRight ? canvas.width : Math.random() * canvas.width;
  return {
    x: x,
    y: Math.random() * canvas.height,
    size: Math.random() * 1.5 + 0.5, // Smaller stars
    speed: Math.random() * 0.2 + 0.1, // Slower stars
    color: 'rgba(255, 255, 255, 1)', // Base white, alpha handled by interpolation
  };
}

function createNebula(canvas, onRight = false) { // "Clouds"
    const x = onRight ? canvas.width : Math.random() * canvas.width;
    return {
        x: x,
        y: Math.random() * canvas.height,
        size: Math.random() * 300 + 150,
        speed: Math.random() * 0.2 + 0.1,
        color: 'rgba(255, 255, 255, 1)', // Base white, alpha handled by interpolation
    };
}

function createPlanet(canvas, onRight = false) {
    const x = onRight ? canvas.width : Math.random() * canvas.width;
    return {
        x: x,
        y: Math.random() * canvas.height,
        size: Math.random() * 60 + 30,
        speed: Math.random() * 0.05 + 0.02, // Very slow
        color: 'rgba(255, 255, 255, 1)', // Base white, alpha handled by interpolation
    };
}


function update(canvas) {
  for (let i = 0; i < stars.length; i++) {
    const star = stars[i];
    star.x -= star.speed;
    if (star.x < 0) {
      stars[i] = createStar(canvas, true);
    }
  }
  for (let i = 0; i < nebulae.length; i++) {
    const nebula = nebulae[i];
    nebula.x -= nebula.speed;
    if (nebula.x + nebula.size < 0) {
      nebulae[i] = createNebula(canvas, true);
    }
  }
  for (let i = 0; i < planets.length; i++) {
    const planet = planets[i];
    planet.x -= planet.speed;
    if (planet.x + planet.size < 0) {
      planets[i] = createPlanet(canvas, true);
    }
  }
  dayProgress = (dayProgress + dayCycleSpeed) % 1;
}

function render(ctx) {
  const currentPaletteIndex = Math.floor(dayProgress * dayNightPalettes.length);
  const nextPaletteIndex = (currentPaletteIndex + 1) % dayNightPalettes.length;
  const factor = (dayProgress * dayNightPalettes.length) - currentPaletteIndex;

  const currentPalette = dayNightPalettes[currentPaletteIndex];
  const nextPalette = dayNightPalettes[nextPaletteIndex];

  // Interpolate sky gradient
  const skyStartColor = interpolateColor(currentPalette.skyStart, nextPalette.skyStart, factor);
  const skyEndColor = interpolateColor(currentPalette.skyEnd, nextPalette.skyEnd, factor);

  const gradient = ctx.createRadialGradient(ctx.canvas.width / 2, 0, 0, ctx.canvas.width / 2, 0, ctx.canvas.height * 1.5);
  gradient.addColorStop(0, skyStartColor);
  gradient.addColorStop(1, skyEndColor);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Interpolate planet color
  const planetBaseColor = interpolateColor(currentPalette.planetColor, nextPalette.planetColor, factor);
  for (const planet of planets) {
    ctx.fillStyle = planetBaseColor;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Interpolate nebula color
  const nebulaBaseColor = interpolateColor(currentPalette.nebulaColor, nextPalette.nebulaColor, factor);
  for (const nebula of nebulae) {
    ctx.fillStyle = nebulaBaseColor;
    ctx.beginPath();
    ctx.arc(nebula.x, nebula.y, nebula.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // Interpolate star color
  const starBaseColor = interpolateColor(currentPalette.starColor, nextPalette.starColor, factor);
  for (const star of stars) {
    ctx.fillStyle = starBaseColor;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
}

export { init, update, render };