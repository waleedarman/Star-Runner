export default class Enemy {
  constructor(x, y, r, vy) {
    this.x = x;
    this.y = y;
    this.r = r;
    this.vy = vy;
    this.rot = Math.random() * Math.PI * 2;
    this.rotSpd = (Math.random() - 0.5) * 4;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.rot += this.rotSpd * dt;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);

    // Alien Ship Base
    const grad = ctx.createRadialGradient(0, 0, 5, 0, 0, this.r + 15);
    grad.addColorStop(0, '#9c27b0');
    grad.addColorStop(1, '#4a148c');
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.r + 12, this.r - 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ea80fc';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glass Dome
    const domeGrad = ctx.createRadialGradient(0, -5, 2, 0, -5, this.r);
    domeGrad.addColorStop(0, 'rgba(225, 245, 254, 0.9)');
    domeGrad.addColorStop(1, 'rgba(129, 212, 250, 0.5)');
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(0, -5, this.r * 0.7, 0, Math.PI * 2);
    ctx.fill();

    // Lights
    const time = performance.now() / 200;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + time;
      const lx = Math.cos(angle) * (this.r + 5);
      const ly = Math.sin(angle) * (this.r * 0.4);
      ctx.fillStyle = (i + Math.floor(time)) % 2 === 0 ? '#ffeb3b' : '#f44336';
      ctx.beginPath();
      ctx.arc(lx, ly, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
