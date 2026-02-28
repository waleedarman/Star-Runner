import { clamp, rand } from "../util/math.js";

export default class Player {
  constructor(bus, x, y) {
    this.bus = bus;
    this.x = x; 
    this.y = y; 
    this.r = 20;
    this.speed = 320;
    this.hitCd = 0;
    this.shoot = () => {};
    this.shootCd = 0;
    this.fireRate = 0.15;
    this.modifiers = { doubleShot:false, shield:false };
    this.tilt = 0;
  }

  update(dt, input, bounds) {
    let dx = 0, dy = 0;
    if (input.has('a') || input.has('ArrowLeft'))  dx -= 1;
    if (input.has('d') || input.has('ArrowRight')) dx += 1;
    if (input.has('w') || input.has('ArrowUp'))    dy -= 1;
    if (input.has('s') || input.has('ArrowDown'))  dy += 1;
    
    const targetTilt = dx * 0.3;
    this.tilt += (targetTilt - this.tilt) * 0.1;

    const len = Math.hypot(dx,dy) || 1;
    this.x = clamp(this.x + (dx/len)*this.speed*dt, this.r+10, bounds.w - this.r - 10);
    this.y = clamp(this.y + (dy/len)*this.speed*dt, this.r+10, bounds.h - this.r - 10);

    if ((input.has(' ') || input.has('Space') || input.has('mouse0')) && this.shootCd <= 0) {
      this.shoot();
      this.shootCd = this.fireRate;
    }
    this.shootCd = Math.max(0, this.shootCd - dt);
    this.hitCd = Math.max(0, this.hitCd - dt);
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tilt);

    if (this.hitCd > 0) ctx.globalAlpha = 0.5 + Math.sin(performance.now()/40)*0.4;

    // Thruster flame
    const flameH = 15 + Math.random() * 15;
    const grad = ctx.createLinearGradient(0, 15, 0, 15 + flameH);
    grad.addColorStop(0, '#ffeb3b');
    grad.addColorStop(0.5, '#f44336');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-8, 15);
    ctx.quadraticCurveTo(0, 15 + flameH, 8, 15);
    ctx.fill();

    // Ship Body (Metallic look)
    const bodyGrad = ctx.createLinearGradient(-20, 0, 20, 0);
    bodyGrad.addColorStop(0, '#78909c');
    bodyGrad.addColorStop(0.5, '#eceff1');
    bodyGrad.addColorStop(1, '#78909c');
    
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.lineTo(-20, 15);
    ctx.lineTo(20, 15);
    ctx.closePath();
    ctx.fill();

    // Cockpit
    ctx.fillStyle = '#4fc3f7';
    ctx.beginPath();
    ctx.ellipse(0, -5, 6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Wings/Details
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(-22, 5, 8, 10);
    ctx.fillRect(14, 5, 8, 10);

    if (this.modifiers.shield) {
      ctx.restore();
      ctx.save();
      ctx.translate(this.x, this.y);
      const shieldPulse = 0.8 + Math.sin(performance.now()/200) * 0.2;
      ctx.strokeStyle = `rgba(0, 255, 255, ${shieldPulse})`;
      ctx.lineWidth = 4;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#0ff';
      ctx.beginPath();
      ctx.arc(0, 0, this.r + 15, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
