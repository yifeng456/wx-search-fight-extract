/**
 * 碰撞检测系统
 * 提供圆形与矩形、圆形与圆形的碰撞判定
 */

/**
 * 圆形 vs 矩形碰撞检测
 * @param {number} px - 圆心 x
 * @param {number} py - 圆心 y
 * @param {number} pr - 圆半径
 * @param {number} rx - 矩形左上角 x
 * @param {number} ry - 矩形左上角 y
 * @param {number} rw - 矩形宽度
 * @param {number} rh - 矩形高度
 * @returns {boolean} 是否碰撞
 */
function rectCollide(px, py, pr, rx, ry, rw, rh) {
  const cx = Math.max(rx, Math.min(px, rx + rw));
  const cy = Math.max(ry, Math.min(py, ry + rh));
  return Math.hypot(px - cx, py - cy) < pr;
}

/**
 * 检测某点是否与世界中建筑/树木碰撞
 * @param {object} state - 游戏状态
 * @param {number} px
 * @param {number} py
 * @param {number} r - 碰撞半径
 * @returns {boolean}
 */
function collideWithWorld(state, px, py, r) {
  for (const b of state.buildings) {
    if (rectCollide(px, py, r, b.x, b.y, b.w, b.h)) return true;
  }
  for (const t of state.trees) {
    if (Math.hypot(px - t.x, py - t.y) < r + t.r) return true;
  }
  return false;
}

module.exports = { rectCollide, collideWithWorld };
