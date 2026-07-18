/**
 * 武器系统
 * 远程射击、近战攻击、换弹逻辑
 */

const C = require('../config/constants.js');
const WT = require('../config/weaponTypes.js');
const { spawnParticles } = require('../entities/particle.js');

/**
 * 获取当前武器配置
 */
function getWeaponCfg(state) {
  return WT[state.player.weapon];
}

/**
 * 玩家远程射击
 */
function playerShoot(state) {
  const p = state.player;
  const cfg = getWeaponCfg(state);

  // 只有远程武器才能射击
  if (cfg.type !== 'ranged') return;
  if (!state.gameRunning || p.reloading || p.ammo <= 0 || state.gameOver) return;

  const now = Date.now() / 1000;
  if (now - state.lastShotTime < cfg.cooldown) return;

  state.lastShotTime = now;
  p.ammo--;

  const a = p.angle + (Math.random() - 0.5) * cfg.spread;

  state.bullets.push({
    x: p.x + Math.cos(p.angle) * 20,
    y: p.y + Math.sin(p.angle) * 20,
    vx: Math.cos(a) * C.BULLET_SPEED,
    vy: Math.sin(a) * C.BULLET_SPEED,
    damage: cfg.damage,
    fromPlayer: true,
    life: C.BULLET_LIFE,
  });

  spawnParticles(
    state,
    p.x + Math.cos(p.angle) * 18,
    p.y + Math.sin(p.angle) * 18,
    C.PARTICLE_SHOOT, '#ff0', 80
  );

  // 枪声震动
  wx.vibrateShort && wx.vibrateShort({ type: 'light' });

  if (p.ammo <= 0) startReload(state);
}

/**
 * 近战攻击（剑）
 */
function meleeAttack(state) {
  const p = state.player;
  const cfg = getWeaponCfg(state);

  if (cfg.type !== 'melee') return;
  if (!state.gameRunning || state.gameOver) return;
  if (state.meleeSwing.active) return;

  const now = Date.now() / 1000;
  if (now - state.lastShotTime < cfg.cooldown) return;

  state.lastShotTime = now;

  // 播放挥砍动画状态
  state.meleeSwing.active = true;
  state.meleeSwing.timer = 0.15;  // 刀光持续 0.15s
  state.meleeSwing.angle = p.angle;

  // 震动反馈（稍强）
  wx.vibrateShort && wx.vibrateShort({ type: 'medium' });

  // 攻击判定：扇形范围
  const range = cfg.range;
  const arc = cfg.arc;
  for (const e of state.enemies) {
    if (!e.alive) continue;
    const dx = e.x - p.x;
    const dy = e.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > range + e.r) continue;

    // 角度判定
    const angleToEnemy = Math.atan2(dy, dx);
    let angleDiff = angleToEnemy - p.angle;
    // 归一化到 [-PI, PI]
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    if (Math.abs(angleDiff) > arc / 2) continue;

    // 命中！
    e.hp -= cfg.damage;
    spawnParticles(state, e.x, e.y, 6, '#ff0', 100);

    if (e.hp <= 0) {
      e.alive = false;
      state.kills++;
      state.score += 100;
      const color = e.type === 'zombie' ? '#4a4' : '#f00';
      spawnParticles(state, e.x, e.y, C.PARTICLE_DEATH, color, 150);
      addMsg(state, `消灭${e.type === 'zombie' ? '丧尸' : '敌人'}！+100`, '#f66');
      // 掉落概率
      if (Math.random() < 0.4) {
        const IT = require('../config/itemTypes.js');
        state.items.push(Object.assign({}, IT.medkit, { x: e.x, y: e.y }));
      }
    }
  }
}

/**
 * 开始换弹
 */
function startReload(state) {
  const p = state.player;
  const cfg = getWeaponCfg(state);
  if (p.reloading || p.ammo === p.maxAmmo) return;
  if (cfg.type === 'melee') return; // 近战无需换弹
  p.reloading = true;
  p.reloadTimer = cfg.reloadTime;
  addMsg(state, '换弹中...', '#ff0');
}

/**
 * 完成换弹
 */
function finishReload(state) {
  const p = state.player;
  p.ammo = p.maxAmmo;
  p.reloading = false;
  addMsg(state, '装弹完成', '#0f0');
}

/**
 * 使用医疗包
 */
function useMedkit(state) {
  const p = state.player;
  if (p.medkits <= 0 || p.hp >= p.maxHp) return;
  p.medkits--;
  p.hp = Math.min(p.maxHp, p.hp + C.MEDKIT_HEAL);
  addMsg(state, `使用医疗包 +${C.MEDKIT_HEAL} (剩余${p.medkits})`, '#4f4');
}

/**
 * 切换武器
 */
function switchWeapon(state, weaponKey) {
  const p = state.player;
  const cfg = WT[weaponKey];
  if (!cfg) return;

  p.weapon = weaponKey;
  p.speed = C.PLAYER_SPEED + cfg.speedBonus;
  p.maxAmmo = cfg.maxAmmo;
  p.ammo = cfg.maxAmmo;
  p.reloading = false;
  p.reloadTimer = 0;

  addMsg(state, `装备 ${cfg.name}！`, cfg.color);
}

/**
 * 发送消息提示
 */
function addMsg(state, text, color) {
  state.messages.push({ text, color, time: C.MSG_DURATION, y: 0 });
}

module.exports = {
  getWeaponCfg,
  playerShoot,
  meleeAttack,
  startReload,
  finishReload,
  useMedkit,
  switchWeapon,
  addMsg,
};
