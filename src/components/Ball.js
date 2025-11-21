class Ball {
  constructor(x, y, radius, color, name) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.color = color;
    this.name = name;
    this.vx = 0;
    this.vy = 0;
    this.finished = false;
  }

  update(gravity, drag, bounds) {
    if (this.finished) return;
    this.vy += gravity;

    this.vx *= drag;
    this.vy *= drag;

    this.x += this.vx;
    this.y += this.vy;

    if (this.x - this.radius < 0) {
      this.x = this.radius;
      this.vx = -this.vx * 0.7;
    }
    if (this.x + this.radius > bounds.width) {
      this.x = bounds.width - this.radius;
      this.vx = -this.vx * 0.7;
    }
    if (this.y - this.radius < 0) {
      this.y = this.radius;
      this.vy = -this.vy * 0.7;
    }
  }

  draw(ctx) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.closePath();

    ctx.fillStyle = '#111';
    ctx.font = '12px Pretendard, Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(this.name, this.x, this.y - this.radius - 6);
  }
}

export default Ball;
