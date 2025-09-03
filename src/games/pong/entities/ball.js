/**
 * @typedef {object} Ball
 * @property {number} x
 * @property {number} y
 * @property {number} radius
 * @property {number} dx
 * @property {number} dy
 * @property {(ctx: CanvasRenderingContext2D) => void} render
 * @property {() => void} update
 */

/**
 * @param {number} x
 * @param {number} y
 * @param {number} radius
 * @returns {Ball}
 */
export default function createBall(x, y, radius) {
  /** @type {Ball} */
  const ball = {
    x,
    y,
    radius,
    dx: 3,
    dy: 3,
    render(ctx) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#fff';
      ctx.shadowBlur = 20;
      ctx.fill();
      ctx.closePath();
      ctx.restore();
    },
    update() {
      this.x += this.dx;
      this.y += this.dy;
    },
  };

  return ball;
}
