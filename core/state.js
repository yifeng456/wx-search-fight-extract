/**
 * 全局游戏状态管理
 * 所有模块共享的可变状态集中在此
 */

const C = require('../config/constants.js');

/**
 * 创建初始游戏状态
 * @param {number} W - 屏幕宽度
 * @param {number} H - 屏幕高度
 */
function createState(W, H) {
  // 玩家初始位置
  const px = 2800, py = 2600;

  return {
    // ===== 屏幕 =====
    W: W,
    H: H,

    // ===== 运行状态 =====
    gameRunning: false,
    gameOver: false,
    gameResult: '',
    score: 0,
    kills: 0,

    // ===== 相机（初始即居中玩家，避免首帧看到地图角落） =====
    camera: { x: px - W / 2, y: py - H / 2 },

    // ===== 地图 =====
    buildings: [],
    trees: [],
    roads: [],
    extractionPoint: { x: C.EXTRACT_X, y: C.EXTRACT_Y, r: C.EXTRACT_R },

    // ===== 物品 =====
    items: [],

    // ===== 玩家 =====
    player: {
      x: px, y: py,
      r: C.PLAYER_R,
      speed: C.PLAYER_SPEED,
      hp: C.PLAYER_MAX_HP, maxHp: C.PLAYER_MAX_HP,
      ammo: C.PLAYER_START_AMMO, maxAmmo: C.PISTOL_MAX_AMMO,
      weapon: 'pistol',
      medkits: C.PLAYER_START_MEDKITS,
      angle: 0,
      reloading: false,
      reloadTimer: 0,
      damageFlash: 0,
      // 撤离进度
      extracting: false,
      extractTimer: 0,
      // 安全背包（存放的贵重品死亡不掉落）
      secureBag: null,
    },

    // ===== 子弹 =====
    bullets: [],

    // ===== 敌人 =====
    enemies: [],

    // ===== 粒子 =====
    particles: [],

    // ===== 消息 =====
    messages: [],

    // ===== 战斗状态 =====
    lastShotTime: 0,
    sprintOn: false,
    // 近战攻击状态
    meleeSwing: { active: false, timer: 0, angle: 0 },
  };
}

module.exports = { createState };
