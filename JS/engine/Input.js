export default class Input {
  constructor(target = window) {
    this.keys = new Set();
    target.addEventListener('keydown', e => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
      this.keys.add(k);
    });
    target.addEventListener('keyup', e => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      this.keys.delete(k);
    });
    
    // Mouse Support
    target.addEventListener('mousedown', e => {
      this.keys.add('mouse' + e.button);
    });
    target.addEventListener('mouseup', e => {
      this.keys.delete('mouse' + e.button);
    });
    
    // Prevent context menu on right click if needed
    target.addEventListener('contextmenu', e => e.preventDefault());
  }
  has(k) { return this.keys.has(k) || this.keys.has(k.toLowerCase()); }
}
