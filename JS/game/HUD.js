export default class HUD {
  constructor(bus) {
    this.$score = document.getElementById('score');
    this.$lives = document.getElementById('lives');
    this.$high  = document.getElementById('high');
    this.$level = document.getElementById('level');
    this.$toast = document.getElementById('toast');
    bus.on('hud:update', s => this.update(s));
    bus.on('toast', t => this.toast(t));
  }
  update(s) {
    if (s.score != null) this.$score.innerHTML = '<i class="bi bi-star-fill text-warning"></i> النتيجة: ' + s.score;
    if (s.lives != null) this.$lives.innerHTML = '<i class="bi bi-heart-fill text-danger"></i> الأرواح: ' + s.lives;
    if (s.level != null) this.$level.innerHTML = '<i class="bi bi-layer-forward text-info"></i> المستوى: ' + s.level;
  }
  toast(text, ms=1400) {
    this.$toast.textContent = text;
    this.$toast.classList.add('show');
    clearTimeout(this._t);
    this._t = setTimeout(()=> this.$toast.classList.remove('show'), ms);
  }
}
