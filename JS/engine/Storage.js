const safeStorage = (() => {
  try { const t = '__t__'; localStorage.setItem(t,'1'); localStorage.removeItem(t); return localStorage; }
  catch { return { getItem(){return null}, setItem(){}, removeItem(){} }; }
})();

export default class Storage {
  constructor(prefix='star.runner.') { this.p = prefix; }
  get(k, fallback=null) {
    try { const v = safeStorage.getItem(this.p+k); return v===null?fallback:JSON.parse(v); }
    catch { return fallback; }
  }
  set(k, v) { try { safeStorage.setItem(this.p+k, JSON.stringify(v)); } catch {} }
}
