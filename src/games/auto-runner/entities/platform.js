/**
 * @typedef {object} Platform
 * @property {number} x
 * @property {number} y
 * @property {number} width
 * @property {number} height
 * @property {CanvasPattern} texture
 * @property {(ctx: CanvasRenderingContext2D) => void} render
 * @property {() => void} update
 */

function createTexture(ctx) {
    const patternCanvas = document.createElement('canvas');
    const patternCtx = patternCanvas.getContext('2d');
    patternCanvas.width = 20;
    patternCanvas.height = 20;
    patternCtx.fillStyle = '#8A2387'; // Base color
    patternCtx.fillRect(0, 0, 20, 20);
    patternCtx.strokeStyle = '#A246A7'; // Lighter lines
    patternCtx.lineWidth = 2;
    patternCtx.beginPath();
    patternCtx.moveTo(0, 20);
    patternCtx.lineTo(20, 0);
    patternCtx.moveTo(0, 0);
    patternCtx.lineTo(20, 20);
    patternCtx.stroke();
    return ctx.createPattern(patternCanvas, 'repeat');
}


/**
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @param {CanvasRenderingContext2D} ctx
 * @returns {Platform}
 */
export default function createPlatform(x, y, width, height, ctx) {
  /** @type {Platform} */
  const platform = {
    x,
    y,
    width,
    height,
    texture: createTexture(ctx),
    render(ctx) {
      ctx.fillStyle = this.texture;
      ctx.fillRect(this.x, this.y, this.width, this.height);
    },
    update() {
      this.x -= 5; // Move from right to left
    },
  };

  return platform;
}