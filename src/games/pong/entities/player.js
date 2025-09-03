/**
 * @typedef {object} Player
 * @property {number} x
 * @property {number} y
 * @property {number} width
 * @property {number} height
 * @property {number} dy
 * @property {(ctx: CanvasRenderingContext2D) => void} render
 * @property {() => void} update
 */

/**
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @returns {Player}
 */
export default function createPlayer(x, y, width, height, canvasHeight) {
  /** @type {Player} */
  const player = {
    x,
    y,
    width,
    height,
    dy: 0,
    render(ctx) {
      const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.width, this.y + this.height);
      gradient.addColorStop(0, '#8A2387');
      gradient.addColorStop(0.5, '#E94057');
      gradient.addColorStop(1, '#F27121');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(this.x + 10, this.y);
      ctx.lineTo(this.x + this.width - 10, this.y);
      ctx.quadraticCurveTo(this.x + this.width, this.y, this.x + this.width, this.y + 10);
      ctx.lineTo(this.x + this.width, this.y + this.height - 10);
      ctx.quadraticCurveTo(this.x + this.width, this.y + this.height, this.x + this.width - 10, this.y + this.height);
      ctx.lineTo(this.x + 10, this.y + this.height);
      ctx.quadraticCurveTo(this.x, this.y + this.height, this.x, this.y + this.height - 10);
      ctx.lineTo(this.x, this.y + 10);
      ctx.quadraticCurveTo(this.x, this.y, this.x + 10, this.y);
      ctx.closePath();
      ctx.fill();
    },
    update() {
      this.y += this.dy;

      if (this.y < 0) {
        this.y = 0;
      } else if (this.y + this.height > canvasHeight) {
        this.y = canvasHeight - this.height;
      }
    },
  };

  return player;
}
