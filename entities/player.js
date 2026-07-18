/**
 * 玩家实体
 * 移动、瞄准、换弹计时、受伤闪烁、撤离检测
 */

const C = require('../config/constants.js');
const { collideWithWorld } = require('../core/collision.js');
const { playerShoot, meleeAttack, finishReload } = require('../systems/weapon.js');

/**
 * 更新玩家逻辑
 * @param {object} state - 游戏状态
 * @param {number} dt - 时间增量
 */
function updatePlayer(state, dt) {
  const p = state.player;

  // ===== 移动（摇杆） =====
  if (state.joystick.active) {
    const spd = p.speed * (state.sprintOn ? 1.6 : 1) * dt;
    const nx = p.x + state.joystick.dx * spd;
    const ny = p.y + state.joystick.dy * spd;
    if (!collideWithWorld(state, nx, p.y, p.r) && nx > 10 && nx < C.MAP_W - 10) p.x = nx;
    if (!collideWithWorld(state, p.x, ny, p.r) && ny > 10 && ny < C.MAP_H - 10) p.y = ny;
  }

  // ===== 瞄准 + 攻击（射击/近战） =====
  if (state.shootInput.active) {
    // 瞄准方向：屏幕触摸点 → 世界坐标
    const wx = state.shootInput.x + state.camera.x;
    const wy = state.shootInput.y + state.camera.y;
    p.angle = Math.atan2(wy - p.y, wx - p.x);

    // 根据武器类型选择攻击方式
    if (p.weapon === 'sword') {
      meleeAttack(state);
    } else {
      playerShoot(state);
    }
  }

  // ===== 换弹计时 =====
  if (p.reloading) {
    p.reloadTimer -= dt;
    if (p.reloadTimer <= 0) finishReload(state);
  }

  // ===== 受伤闪烁递减 =====
  if (p.damageFlash > 0) p.damageFlash -= dt;

  // ===== 近战刀光计时 =====
  if (state.meleeSwing.active) {
    state.meleeSwing.timer -= dt;
    if (state.meleeSwing.timer <= 0) {
      state.meleeSwing.active = false;
    }
  }

  // ===== 撤离检测 =====
  const ep = state.extractionPoint;
  const dte = Math.hypot(p.x - ep.x, p.y - ep.y);

  if (dte < ep.r + p.r) {
    // 进入撤离区域，开始倒计时
    if (!p.extracting) {
      p.extracting = true;
      p.extractTimer = C.EXTRACT_COUNTDOWN;
    }
    p.extractTimer -= dt;
    if (p.extractTimer <= 0) {
      // 撤离成功
      endGame(state, true);
      return;
    }
  } else {
    // 离开撤离区域，重制倒计时
    if (p.extracting) {
      p.extracting = false;
      p.extractTimer = 0;
    }
  }
}

/**
 * 撤离成功 / 死亡
 */
function endGame(state, won) {
  if (won) {
    const p = state.player;
    state.score += 200 + Math.ceil(p.hp) * 5;
    // 安全背包中的贵重品计分
    if (p.secureBag && p.secureBag.value) {
      state.score += p.secureBag.value;
    }
  }
  state.gameOver = true;
  state.gameRunning = false;
  state.gameResult = won ? 'win' : 'lose';
}

module.exports = { updatePlayer, endGame };
