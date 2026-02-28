export default class EventBus {
  constructor() { this.map = new Map(); }
  on(type, handler) {
    if (!this.map.has(type)) this.map.set(type, new Set());
    this.map.get(type).add(handler);
    return () => this.off(type, handler);
  }
  off(type, handler) {
    const set = this.map.get(type);
    if (set) set.delete(handler);
  }
  emit(type, payload) {
    const set = this.map.get(type);
    if (!set) return;
    for (const h of set) { try { h(payload); } catch (e) { console.error(e); } }
  }
}
