/**
 * 拾取交互系统
 * 处理玩家靠近物品时的自动拾取逻辑
 */

const { addMsg, switchWeapon } = require('./weapon.js');

/**
 * 尝试拾取物品
 * @param {object} state - 游戏状态
 * @param {object} item - 物品对象
 * @returns {boolean} 是否成功拾取
 */
function tryPickup(state, item) {
  const p = state.player;
  const dist = Math.hypot(p.x - item.x, p.y - item.y);
  if (dist > p.r + item.r + 15) return false;

  // 弹药箱
  if (item.ammo) {
    const gained = Math.min(item.ammo, p.maxAmmo - p.ammo);
    if (gained <= 0) {
      addMsg(state, '弹药已满', '#999');
      return false;
    }
    p.ammo += gained;
    addMsg(state, `弹药箱 +${gained}`, '#f90');
    return true;
  }

  // 医疗包
  if (item.heal) {
    p.medkits++;
    addMsg(state, `医疗包 +1 (共${p.medkits})`, '#f44');
    return true;
  }

  // 武器切换
  if (item.weapon) {
    if (p.weapon === item.weapon) {
      addMsg(state, `已有此武器`, '#999');
      return false;
    }
    switchWeapon(state, item.weapon);
    return true;
  }

  // 金色贵重品
  if (item.treasure) {
    // 放入安全背包（只保留一件）
    if (state.player.secureBag) {
      addMsg(state, '安全背包已满', '#999');
      return false;
    }
    state.player.secureBag = item;
    addMsg(state, `获得贵重品！撤离可得 ${item.value} 分`, '#fd0');
    return true;
  }

  return false;
}

module.exports = { tryPickup };
