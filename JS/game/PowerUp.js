export default class PowerUp {
  constructor(x, y, type, vy = 120) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.size = 14;
    this.vy = vy;
    this.pulse = 0;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.pulse += dt * 5;
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    
    const s = this.size + Math.sin(this.pulse) * 3;
    const color = this.type === 'double' ? '#ffca28' : '#00e676';
    
    // Outer Glow
    ctx.shadowBlur = 15;
    ctx.shadowColor = color;
    
    // Shield or Double Shot Icon
    ctx.fillStyle = color;
    ctx.beginPath();
    if (this.type === 'shield') {
      ctx.arc(0, 0, s, 0, Math.PI * 2);
    } else {
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-s, -s, s * 2, s * 2);
    }
    ctx.fill();
    
    // Inner Detail
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }
}
