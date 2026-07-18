/**
 * 子弹实体
 * 子弹移动、碰撞检测、杀伤判定
 */

const C = require('../config/constants.js');
const { spawnParticles } = require('./particle.js');
const { addMsg } = require('../systems/weapon.js');
const IT = require('../config/itemTypes.js');

/**
 * 更新所有子弹
 * @param {object} state
 * @param {number} dt
 */
function updateBullets(state, dt) {
  const p = state.player;

  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const b = state.bullets[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;

    // 越界 / 超时 → 移除
    if (b.life <= 0 || b.x < 0 || b.x > C.MAP_W || b.y < 0 || b.y > C.MAP_H) {
      state.bullets.splice(i, 1);
      continue;
    }

    // 建筑碰撞
    const hitB = state.buildings.some(bu =>
      b.x > bu.x && b.x < bu.x + bu.w && b.y > bu.y && b.y < bu.y + bu.h
    );
    if (hitB) {
      spawnParticles(state, b.x, b.y, C.PARTICLE_BULLET_IMPACT, '#ddd', 50);
      state.bullets.splice(i, 1);
      continue;
    }

    // 树木碰撞
    const hitT = state.trees.some(t => Math.hypot(b.x - t.x, b.y - t.y) < t.r + 3);
    if (hitT) {
      spawnParticles(state, b.x, b.y, C.PARTICLE_BULLET_IMPACT, '#3a3', 30);
      state.bullets.splice(i, 1);
      continue;
    }

    if (b.fromPlayer) {
      // 玩家子弹 vs 敌人
      for (const e of state.enemies) {
        if (!e.alive) continue;
        if (Math.hypot(b.x - e.x, b.y - e.y) < e.r + 5) {
          e.hp -= b.damage;
          // 击中粒子（丧尸绿色血液，步兵红色）
          const hitColor = e.type === 'zombie' ? '#4a4' : '#f44';
          spawnParticles(state, b.x, b.y, 6, hitColor, 80);
          e.state = 'chase';
          e.alertTimer = 3;
          state.bullets.splice(i, 1);

          if (e.hp <= 0) {
            e.alive = false;
            state.kills++;
            state.score += 100;
            const deathColor = e.type === 'zombie' ? '#4a4' : '#f00';
            spawnParticles(state, e.x, e.y, C.PARTICLE_DEATH, deathColor, 150);
            addMsg(state, `消灭${e.type === 'zombie' ? '丧尸' : '敌人'}！+100`, '#f66');
            // 掉落
            if (Math.random() < 0.5) {
              state.items.push(Object.assign({}, IT.ammo, { x: e.x, y: e.y }));
            }
          }
          break;
        }
      }
    } else {
      // 敌人子弹 vs 玩家
      if (Math.hypot(b.x - p.x, b.y - p.y) < p.r + 5) {
        const dmg = b.damage || (12 + Math.random() * 16);
        p.hp -= dmg;
        p.damageFlash = 0.2;
        spawnParticles(state, b.x, b.y, C.PARTICLE_DAMAGE, '#f00', 60);
        state.bullets.splice(i, 1);
        if (p.hp <= 20 && p.hp > 0) addMsg(state, '血量过低！撤退！', '#f33');
        if (p.hp <= 0) {
          p.hp = 0;
          const { endGame } = require('./player.js');
          endGame(state, false);
          return;
        }
      }
    }
  }
}

/**
 * 渲染所有子弹
 * @param {CanvasRenderingContext2D} ctx
 * @param {object[]} bullets
 */
function renderBullets(ctx, bullets) {
  bullets.forEach(b => {
    ctx.fillStyle = b.fromPlayer ? '#ff0' : '#f44';
    ctx.shadowColor = b.fromPlayer ? '#ff0' : '#f44';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });
}

module.exports = { updateBullets, renderBullets };
