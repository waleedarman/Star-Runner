import Enemy from './Enemy.js';
import PowerUp from './PowerUp.js';
import { rand } from '../util/math.js';

export default class EntityFactory {
  constructor(bounds){ this.bounds = bounds; }
  enemy(spec){
    const r = rand(spec.radiusMin, spec.radiusMax);
    const x = rand(r+10, this.bounds.w - r - 10);
    const vy= rand(spec.vyMin, spec.vyMax);
    return new Enemy(x, -r-12, r, vy);
  }
  powerUp(type='double'){
    const x = rand(20, this.bounds.w-20);
    return new PowerUp(x, -16, type, rand(90,140));
  }
}
