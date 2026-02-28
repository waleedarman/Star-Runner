import Input from '../engine/Input.js';
import Storage from '../engine/Storage.js';
import EventBus from '../engine/EventBus.js';
import HUD from './HUD.js';
import Player from './Player.js';
import Bullet from './Bullet.js';
import Particle from './Particle.js';
import EntityFactory from './EntityFactory.js';
import LevelLoader from './LevelLoader.js';
import { clamp, rand, dist } from '../util/math.js';

export default class Game {
  constructor(canvas) {
    this.cvs = canvas;
    this.ctx = canvas.getContext('2d');
    this.bounds = { w: canvas.width, h: canvas.height };

    this.bus = new EventBus();
    this.input = new Input(window);
    this.store = new Storage('star.runner.v2.');
    this.hud = new HUD(this.bus);

    this.entities = { enemies:[], bullets:[], particles:[], powerups:[] };
    this.player = new Player(this.bus, this.bounds.w * .5, this.bounds.h - 34);
    this.player.shoot = () => this.fire();
    this.factory = new EntityFactory(this.bounds);

    this.spawnT = 0; this.paused = false; this.gameOver = false;
    this.state = {
      score: 0, lives: 3,
      high: this.store.get('high', 0),
      levelIndex: 0
    };

    this.levels = [];
    this.stars = [];
    for(let i=0; i<100; i++) {
      this.stars.push({
        x: Math.random() * this.bounds.w,
        y: Math.random() * this.bounds.h,
        s: Math.random() * 2 + 1,
        v: Math.random() * 50 + 20
      });
    }

    window.addEventListener('keydown', e => {
      if (e.key==='p' || e.key==='P') this.togglePause();
      if (e.key==='r' || e.key==='R') this.reset();
    });

    this.bus.on('score:add', n => this.addScore(n));
    this.bus.on('player:hit', () => this.onPlayerHit());
    this.bus.on('power:apply', t => this.applyPower(t));
  }

  async init() {
    const fallback = { levels: [
      { name:'Level 1', enemy:{radiusMin:14,radiusMax:20,vyMin:80,vyMax:120},
        spawn:{intervalMin:.6,intervalMax:1.2}, waves:15, powerups:1 },
      { name:'Level 2', enemy:{radiusMin:18,radiusMax:24,vyMin:100,vyMax:150},
        spawn:{intervalMin:.5,intervalMax:1.0}, waves:20, powerups:2 },
      { name:'Level 3', enemy:{radiusMin:20,radiusMax:28,vyMin:120,vyMax:170},
        spawn:{intervalMin:.4,intervalMax:.9}, waves:25, powerups:3 }
    ]};

    const loader = new LevelLoader('./assets/levels.json', fallback);
    this.levels = await loader.load();
    this.levelIndex = 0;
    this.startLevel(this.levels[this.levelIndex] || fallback.levels[0]);
    this.updateHUDAll();
  }

  startLevel(def){
    this.level = JSON.parse(JSON.stringify(def));
    this.bus.emit('hud:update', { level: this.levelIndex+1 });
    this.spawnT = rand(def.spawn.intervalMin, def.spawn.intervalMax);
    this.level.powerBudget = def.powerups;
  }

nextLevel(){
  this.levelIndex++;
  if (this.levelIndex >= this.levels.length) {
    this.bus.emit('toast','🎉 You cleared all levels!');
    this.gameOver = true;

    const win = document.getElementById('winScreen');
    const finalHighScore = document.getElementById('finalHighScore');
    if (win) {
      if (finalHighScore) {
        finalHighScore.textContent = "High Score: " + this.state.high;
      }
      win.style.display = "flex";
    }
    return;
  }
  this.startLevel(this.levels[this.levelIndex]);
}



  reset(){
    this.entities.enemies.length = 0;
    this.entities.bullets.length = 0;
    this.entities.particles.length= 0;
    this.entities.powerups.length  = 0;
    this.player.x = this.bounds.w * .5; this.player.y = this.bounds.h - 34;
    this.player.hitCd = 0; this.player.modifiers = { doubleShot:false, shield:false };
    this.state.score = 0; this.state.lives = 3; this.gameOver = false; this.paused = false;
    this.levelIndex = 0;
    this.startLevel(this.levels[this.levelIndex]);
    this.updateHUDAll();
  }

  togglePause(){ 
    if (!this.gameOver) this.paused = !this.paused; 
  }

  addScore(n){
    this.state.score += n;
    if (this.state.score > this.state.high) {
      this.state.high = this.state.score;
      this.store.set('high', this.state.high);
    }
    this.bus.emit('hud:update', { score:this.state.score, high:this.state.high });
  }

  onPlayerHit(){
    if (this.player.modifiers.shield) return;
    if (this.player.hitCd>0) return;
    this.player.hitCd = 1.2;
    this.state.lives--;
    if (this.state.lives <= 0) {
      this.gameOver = true;
      const over = document.getElementById('gameOverScreen');
      if (over) over.style.display = "flex";
    }
    this.bus.emit('hud:update', { lives:this.state.lives });
    this.explode(this.player.x, this.player.y, '#9AE6FF');
    this.ctx.shadowBlur = 20;
    this.ctx.shadowColor = '#f00';
    setTimeout(() => {
      this.ctx.shadowBlur = 0;
    }, 100);
  }

  applyPower(type){
    if (type==='double') {
      this.player.modifiers.doubleShot = true;
      setTimeout(()=>this.player.modifiers.doubleShot=false,10000);
    } else if (type==='shield') {
      this.player.modifiers.shield = true;
      setTimeout(()=>this.player.modifiers.shield=false,8000);
    }
  }

  fire(){
    const y = this.player.y - this.player.r - 2;
    this.entities.bullets.push(new Bullet(this.player.x, y));
    if (this.player.modifiers.doubleShot) {
      this.entities.bullets.push(new Bullet(this.player.x-10, y));
      this.entities.bullets.push(new Bullet(this.player.x+10, y));
    }
  }

  explode(x,y,color){
    for (let i=0;i<10;i++){
      this.entities.particles.push(new Particle(
        x,y, rand(-120,120), rand(-60,-220), rand(.4,.9), color
      ));
    }
  }

  step(dt, tms){
    const ctx = this.ctx, W=this.bounds.w, H=this.bounds.h;
    
    // Space Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0a0e14');
    bgGrad.addColorStop(1, '#1a237e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0,0,W,H);

    // Parallax Stars
    ctx.fillStyle = '#fff';
    for(const s of this.stars) {
      if (!this.paused && !this.gameOver) {
        s.y += s.v * dt;
        if (s.y > H) {
          s.y = -5;
          s.x = Math.random() * W;
        }
      }
      ctx.globalAlpha = 0.4 + Math.random() * 0.6;
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }
    ctx.globalAlpha = 1.0;

    if (!this.paused && !this.gameOver) {
      this.player.update(dt, this.input, this.bounds);

      this.spawnT -= dt;
      if (this.spawnT <= 0 && this.level.waves > 0) {
        this.entities.enemies.push(this.factory.enemy(this.level.enemy));
        this.level.waves--;
        this.spawnT = rand(this.level.spawn.intervalMin, this.level.spawn.intervalMax);
      }

      for (let i=this.entities.enemies.length-1;i>=0;i--){
        const e = this.entities.enemies[i]; e.update(dt);
        if (dist(e.x,e.y,this.player.x,this.player.y) < e.r+this.player.r) {
          this.bus.emit('player:hit');
          this.entities.enemies.splice(i,1);
          continue;
        }
        if (e.y - e.r > H+30) this.entities.enemies.splice(i,1);
      }

      for (let i=this.entities.bullets.length-1;i>=0;i--){
        const b = this.entities.bullets[i]; b.update(dt);
        if (b.y + b.h < -10){ this.entities.bullets.splice(i,1); continue; }
        let hit = false;
        for (let j=this.entities.enemies.length-1;j>=0;j--){
          const e = this.entities.enemies[j];
          const cx = clamp(e.x, b.x-b.w/2, b.x+b.w/2);
          const cy = clamp(e.y, b.y-b.h,   b.y);
          if (Math.hypot(e.x-cx, e.y-cy) < e.r){
            this.entities.enemies.splice(j,1);
            this.entities.bullets.splice(i,1);
            hit = true;
            this.bus.emit('score:add', 10);
            this.explode(e.x,e.y,'#ff8a9b');
            break;
          }
        }
        if (hit) continue;
      }

      for (const p of this.entities.powerups) p.update(dt);
      for (let i=this.entities.particles.length-1;i>=0;i--){
        const p = this.entities.particles[i]; p.update(dt);
        if (p.life<=0) this.entities.particles.splice(i,1);
      }

      if (this.level.waves <= 0 && this.entities.enemies.length === 0) {
        this.nextLevel();
      }
    }

    for (const e of this.entities.enemies) e.draw(ctx);
    for (const b of this.entities.bullets) b.draw(ctx);
    this.player.draw(ctx);
    for (const p of this.entities.particles) p.draw(ctx);
  }

  updateHUDAll(){
    this.bus.emit('hud:update', {
      score: this.state.score, lives: this.state.lives,
      high: this.state.high, level: (this.levelIndex||0)+1
    });
  }
}
