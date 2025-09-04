/**
 * @typedef {object} Player
 * @property {number} x
 * @property {number} y
 * @property {number} width
 * @property {number} height
 * @property {number} dy
 * @property {boolean} grounded
 * @property {number} gravityDirection // 1 for normal, -1 for inverted
 * @property {number} rotation // Current rotation angle in radians
 * @property {(ctx: CanvasRenderingContext2D) => void} render
 * @property {() => void} update
 * @property {() => void} jump
 * @property {() => void} invertGravity
 */

/**
 * @param {number} x
 * @param {number} y
 * @param {number} width
 * @param {number} height
 * @returns {Player}
 */
export default function createPlayer(x, y, width, height) {
  /** @type {Player} */
  const player = {
    x,
    y,
    width,
    height,
    dy: 0,
    grounded: false,
    gravityDirection: 1, // Default to normal gravity
    rotation: 0, // Initial rotation
    render(ctx) {
      ctx.save(); // Save the current canvas state
      ctx.translate(this.x + this.width / 2, this.y + this.height / 2); // Move origin to center of player
      ctx.rotate(this.rotation); // Apply rotation
      ctx.fillStyle = '#F27121';
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height); // Draw rectangle centered
      ctx.restore(); // Restore the canvas state
    },
    update() {
      this.y += this.dy;
      if (!this.grounded) {
        this.dy += 0.5 * this.gravityDirection; // Apply gravity based on direction
        this.rotation += this.dy * 0.05; // Rotate based on vertical velocity
      } else {
        this.rotation = 0; // Reset rotation when grounded
      }
    },
    jump() {
      if (this.grounded) {
        this.dy = -12 * this.gravityDirection; // Jump in opposite direction of gravity
        this.grounded = false;
      }
    },
    invertGravity() {
      this.gravityDirection *= -1;
    },
  };

  return player;
}
