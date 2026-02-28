export default class Bullet {
  constructor(x, y, vy = -600) {
    this.x = x;
    this.y = y;
    this.w = 6;
    this.h = 18;
    this.vy = vy;
  }

  update(dt) {
    this.y += this.vy * dt;
  }

  draw(ctx) {
    ctx.save();
    
    // Glowing Laser Effect
    ctx.shadowBlur = 12;
    ctx.shadowColor = '#00e5ff';
    
    const grad = ctx.createLinearGradient(this.x, this.y - this.h, this.x, this.y);
    grad.addColorStop(0, '#fff');
    grad.addColorStop(0.4, '#00e5ff');
    grad.addColorStop(1, 'transparent');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    // Using a simple rect if roundRect is not available in some environments, but modern browsers have it
    if (ctx.roundRect) {
      ctx.roundRect(this.x - this.w / 2, this.y - this.h, this.w, this.h, 3);
    } else {
      ctx.fillRect(this.x - this.w / 2, this.y - this.h, this.w, this.h);
    }
    ctx.fill();
    
    ctx.restore();
  }
}
