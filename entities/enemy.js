/**
 * 敌人实体
 * 包含步兵（远程射击）和丧尸（近战抓挠）两类 AI
 */

const C = require('../config/constants.js');
const ET = require('../config/enemyTypes.js');
const { collideWithWorld } = require('../core/collision.js');
const { spawnParticles } = require('./particle.js');
const { addMsg } = require('../systems/weapon.js');
const IT = require('../config/itemTypes.js');

/**
 * 更新所有敌人 AI
 * @param {object} state
 * @param {number} dt
 */
function updateEnemies(state, dt) {
  const p = state.player;

  for (const e of state.enemies) {
    if (!e.alive) continue;

    if (e.type === 'zombie') {
      updateZombieAI(state, e, p, dt);
    } else {
      updateSoldierAI(state, e, p, dt);
    }
  }
}

// ==================== 步兵 AI ====================

function updateSoldierAI(state, e, p, dt) {
  const dp = Math.hypot(e.x - p.x, e.y - p.y);
  const ap = Math.atan2(p.y - e.y, p.x - e.x);
  const def = ET.soldier;

  if (e.state === 'patrol') {
    const dtp = Math.hypot(e.x - e.patrolTarget.x, e.y - e.patrolTarget.y);
    if (dtp < 20) {
      e.patrolTarget = {
        x: Math.max(50, Math.min(C.MAP_W - 50, e.x + (Math.random() - 0.5) * 500)),
        y: Math.max(50, Math.min(C.MAP_H - 50, e.y + (Math.random() - 0.5) * 500)),
      };
    }
    const pa = Math.atan2(e.patrolTarget.y - e.y, e.patrolTarget.x - e.x);
    const pnx = e.x + Math.cos(pa) * e.speed * dt;
    const pny = e.y + Math.sin(pa) * e.speed * dt;
    if (!collideWithWorld(state, pnx, pny, e.r)) { e.x = pnx; e.y = pny; }
    e.angle = pa;
    if (dp < e.viewRange) { e.state = 'alert'; e.alertTimer = def.alertDuration; }
  } else if (e.state === 'alert') {
    e.alertTimer -= dt;
    e.angle = ap;
    if (dp < e.chaseRange) { e.state = 'chase'; }
    else if (e.alertTimer <= 0) { e.state = 'patrol'; }
  } else if (e.state === 'chase') {
    e.angle = ap;
    e.alertTimer = 3;
    const cnx = e.x + Math.cos(ap) * e.speed * def.chaseSpeedMul * dt;
    const cny = e.y + Math.sin(ap) * e.speed * def.chaseSpeedMul * dt;
    if (!collideWithWorld(state, cnx, cny, e.r) && dp > e.attackRange - 20) {
      e.x = cnx; e.y = cny;
    }
    if (dp < e.attackRange) {
      e.shootTimer -= dt;
      if (e.shootTimer <= 0) {
        e.shootTimer = e.shootCooldown;
        const ba = ap + (Math.random() - 0.5) * e.spread;
        state.bullets.push({
          x: e.x + Math.cos(ap) * 16, y: e.y + Math.sin(ap) * 16,
          vx: Math.cos(ba) * C.BULLET_SPEED,
          vy: Math.sin(ba) * C.BULLET_SPEED,
          damage: def.damage + Math.random() * 10,
          fromPlayer: false, life: C.BULLET_LIFE,
        });
      }
    }
    if (dp > e.viewRange * 1.5) { e.state = 'alert'; e.alertTimer = 2; }
  }
}

// ==================== 丧尸 AI ====================

function updateZombieAI(state, e, p, dt) {
  const dp = Math.hypot(e.x - p.x, e.y - p.y);
  const ap = Math.atan2(p.y - e.y, p.x - e.x);
  const def = ET.zombie;

  if (e.state === 'wander') {
    // 漫游：在野外随机移动
    const dtp = Math.hypot(e.x - e.wanderTarget.x, e.y - e.wanderTarget.y);
    if (dtp < 15) {
      // 在群体中心附近重新随机目标
      e.wanderTarget = {
        x: Math.max(50, Math.min(C.MAP_W - 50, e.x + (Math.random() - 0.5) * 300)),
        y: Math.max(50, Math.min(C.MAP_H - 50, e.y + (Math.random() - 0.5) * 300)),
      };
    }
    const wa = Math.atan2(e.wanderTarget.y - e.y, e.wanderTarget.x - e.x);
    const wnx = e.x + Math.cos(wa) * e.speed * dt;
    const wny = e.y + Math.sin(wa) * e.speed * dt;
    if (!collideWithWorld(state, wnx, wny, e.r)) { e.x = wnx; e.y = wny; }
    e.angle = wa;
    // 玩家进入视野
    if (dp < e.viewRange) {
      e.state = 'spot';
      e.alertTimer = def.spotDelay;
      e.angle = ap;
    }
  } else if (e.state === 'spot') {
    // 察觉：短暂停顿后追击
    e.alertTimer -= dt;
    e.angle = ap;
    if (e.alertTimer <= 0) {
      e.state = 'charge';
    }
  } else if (e.state === 'charge') {
    // 冲刺：高速冲向玩家
    e.angle = ap;
    e.alertTimer = def.alertDuration;
    const cnx = e.x + Math.cos(ap) * e.speed * def.chargeSpeedMul * dt;
    const cny = e.y + Math.sin(ap) * e.speed * def.chargeSpeedMul * dt;
    if (!collideWithWorld(state, cnx, cny, e.r) && dp > e.clawRange) {
      e.x = cnx; e.y = cny;
    }

    // 到达近战范围 → 攻击
    if (dp <= e.clawRange + p.r) {
      e.clawTimer -= dt;
      if (e.clawTimer <= 0) {
        e.clawTimer = e.clawCooldown;
        // 伤害玩家
        const dmg = def.clawDamage + Math.random() * 5;
        p.hp -= dmg;
        p.damageFlash = 0.2;
        spawnParticles(state, p.x, p.y, 8, '#f00', 60);
        addMsg(state, `被丧尸抓伤！-${Math.floor(dmg)}`, '#f33');
        if (p.hp <= 0) {
          p.hp = 0;
          const { endGame } = require('./player.js');
          endGame(state, false);
          return;
        }
      }
    }

    // 超出追击范围 → 放弃
    if (dp > e.chaseRange) {
      e.alertTimer -= dt;
      if (e.alertTimer <= 0) {
        e.state = 'wander';
      }
    }
  }
}

/**
 * 渲染敌人
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} e - 敌人对象
 */
function renderEnemy(ctx, e) {
  if (!e.alive) return;

  if (e.type === 'zombie') {
    renderZombie(ctx, e);
  } else {
    renderSoldier(ctx, e);
  }
}

function renderSoldier(ctx, e) {
  // 身体
  ctx.fillStyle = e.state === 'chase' ? '#d44' : '#d84';
  ctx.beginPath();
  ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 武器方向
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(e.x, e.y);
  ctx.lineTo(e.x + Math.cos(e.angle) * e.r * 1.8, e.y + Math.sin(e.angle) * e.r * 1.8);
  ctx.stroke();

  // 血条
  if (e.hp < e.maxHp) {
    const bw = 30;
    ctx.fillStyle = '#333';
    ctx.fillRect(e.x - bw / 2, e.y - e.r - 10, bw, 4);
    ctx.fillStyle = '#f44';
    ctx.fillRect(e.x - bw / 2, e.y - e.r - 10, bw * (e.hp / e.maxHp), 4);
  }

  // 察觉标记
  if (e.state === 'alert') {
    ctx.fillStyle = '#ff0';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', e.x, e.y - e.r - 14);
  }
}

function renderZombie(ctx, e) {
  const def = ET.zombie;

  // 身体（不规则轮廓 — 暗绿）
  ctx.fillStyle = e.state === 'charge' ? '#6d6' : '#4a4';
  ctx.beginPath();
  // 绘制略不规则的圆形
  const segments = 8;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const wobble = e.r * (0.85 + Math.sin(i * 3.7) * 0.15);
    const sx = e.x + Math.cos(a) * wobble;
    const sy = e.y + Math.sin(a) * wobble;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a2';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 眼睛（两个小点）
  ctx.fillStyle = '#f00';
  const eyeOffset = e.r * 0.4;
  ctx.beginPath();
  ctx.arc(e.x + Math.cos(e.angle - 0.3) * eyeOffset, e.y + Math.sin(e.angle - 0.3) * eyeOffset, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(e.x + Math.cos(e.angle + 0.3) * eyeOffset, e.y + Math.sin(e.angle + 0.3) * eyeOffset, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 察觉标记
  if (e.state === 'spot') {
    ctx.fillStyle = '#ff0';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', e.x, e.y - e.r - 12);
  }

  // 冲刺状态 — 外发光
  if (e.state === 'charge') {
    ctx.fillStyle = 'rgba(0,255,0,.1)';
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 血条
  if (e.hp < e.maxHp) {
    const bw = 26;
    ctx.fillStyle = '#333';
    ctx.fillRect(e.x - bw / 2, e.y - e.r - 8, bw, 3);
    ctx.fillStyle = '#4a4';
    ctx.fillRect(e.x - bw / 2, e.y - e.r - 8, bw * (e.hp / e.maxHp), 3);
  }
}

module.exports = { updateEnemies, renderEnemy };
