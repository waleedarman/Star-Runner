import { loadJSON } from '../util/assets.js';

export default class LevelLoader {
  constructor(url, fallback) {
    this.url = url; this.fallback = fallback || { levels: [] };
  }
  async load() {
    try {
      const data = await loadJSON(this.url);
      if (!data || !Array.isArray(data.levels)) throw new Error('Invalid level format');
      return data.levels;
    } catch (e) {
      console.warn('Level load failed, using fallback. Reason:', e.message);
      return this.fallback.levels;
    }
  }
}
