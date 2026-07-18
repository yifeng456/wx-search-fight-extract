/**
 * 粒子特效
 * 用于射击火花、受伤血液、死亡爆炸等视觉反馈
 */

/**
 * 生成粒子组
 * @param {object} state - 游戏状态
 * @param {number} x - 中心 x
 * @param {number} y - 中心 y
 * @param {number} count - 粒子数量
 * @param {string} color - 颜色
 * @param {number} speed - 扩散速度（默认 100）
 */
function spawnParticles(state, x, y, count, color, speed) {
  speed = speed || 100;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.3 + Math.random());
    state.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: 0.3 + Math.random() * 0.5,
      maxLife: 0.3 + Math.random() * 0.5,
      color: color,
      r: 1.5 + Math.random() * 3,
    });
  }
}

/**
 * 更新所有粒子
 * @param {object} state
 * @param {number} dt - 时间增量
 */
function updateParticles(state, dt) {
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
}

/**
 * 渲染所有粒子
 * @param {CanvasRenderingContext2D} ctx
 * @param {object[]} particles
 */
function renderParticles(ctx, particles) {
  particles.forEach(p => {
    ctx.globalAlpha = p.life / p.maxLife;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

module.exports = { spawnParticles, updateParticles, renderParticles };
