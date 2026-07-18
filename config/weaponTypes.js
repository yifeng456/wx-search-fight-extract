/**
 * 武器类型定义
 * 每种武器有独立的冷却时间、伤害、射程、弹容量等属性
 */

const C = require('./constants.js');

const WEAPON_TYPES = {
  /** 手枪 — 初始武器，远程单发 */
  pistol: {
    name: '手枪',
    icon: 'P',
    color: '#aaa',
    type: 'ranged',               // ranged | melee
    cooldown: C.PISTOL_COOLDOWN,
    damage: C.PISTOL_DAMAGE,
    spread: C.PISTOL_SPREAD,
    maxAmmo: C.PISTOL_MAX_AMMO,
    reloadTime: C.PISTOL_RELOAD,
    speedBonus: 0,                // 无移速加成
  },

  /** 突击步枪 — 远程连发，高射速高弹容 */
  rifle: {
    name: '突击步枪',
    icon: 'R',
    color: '#0cf',
    type: 'ranged',
    cooldown: C.RIFLE_COOLDOWN,
    damage: C.RIFLE_DAMAGE,
    spread: C.RIFLE_SPREAD,
    maxAmmo: C.RIFLE_MAX_AMMO,
    reloadTime: C.RIFLE_RELOAD,
    speedBonus: 0,
  },

  /** 剑 — 近战武器，移速提升，攻速快，无弹药限制 */
  sword: {
    name: '剑',
    icon: 'S',
    color: '#0ff',
    type: 'melee',
    cooldown: C.SWORD_COOLDOWN,
    damage: C.SWORD_DAMAGE,
    range: C.SWORD_RANGE,
    arc: C.SWORD_ARC,
    speedBonus: C.SWORD_SPEED_BONUS,  // +60 移速
    // 近战无弹药属性，以下字段为占位
    maxAmmo: Infinity,
    reloadTime: 0,
    spread: 0,
  },
};

module.exports = WEAPON_TYPES;
