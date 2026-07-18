/**
 * 游戏常量配置
 * 所有可调整的数值集中管理
 */

// ==================== 地图 ====================
const MAP_W = 3000;
const MAP_H = 3000;
const TILE = 40;
const COLS = Math.floor(MAP_W / TILE);
const ROWS = Math.floor(MAP_H / TILE);

// ==================== 建筑/环境 ====================
const BUILDING_COUNT = 45;        // 建筑数量
const TREE_COUNT = 250;           // 树木数量
const BUILDING_MIN = 60;          // 建筑最小尺寸
const BUILDING_MAX = 160;         // 建筑最大尺寸

// ==================== 玩家 ====================
const PLAYER_R = 14;              // 玩家碰撞半径
const PLAYER_SPEED = 180;         // 基础移动速度 px/s
const PLAYER_MAX_HP = 100;
const PLAYER_START_AMMO = 30;
const PLAYER_START_MEDKITS = 1;

// ==================== 提取点 ====================
const EXTRACT_X = 150;
const EXTRACT_Y = 150;
const EXTRACT_R = 50;
const EXTRACT_COUNTDOWN = 3;      // 撤离倒计时（秒）

// ==================== 武器冷却（秒） ====================
const PISTOL_COOLDOWN = 0.35;
const RIFLE_COOLDOWN = 0.12;
const SWORD_COOLDOWN = 0.20;

// ==================== 武器参数 ====================
const PISTOL_DAMAGE = 18;
const RIFLE_DAMAGE = 28;
const SWORD_DAMAGE = 35;
const SWORD_RANGE = 40;           // 近战攻击范围
const SWORD_ARC = Math.PI / 3;   // 近战扇形角度（60°）
const SWORD_SPEED_BONUS = 60;    // 持剑移速加成 px/s

const PISTOL_SPREAD = 0.08;
const RIFLE_SPREAD = 0.05;
const RIFLE_MAX_AMMO = 60;
const PISTOL_MAX_AMMO = 30;

const PISTOL_RELOAD = 1.2;       // 换弹时间（秒）
const RIFLE_RELOAD = 1.5;

// ==================== 子弹 ====================
const BULLET_SPEED = 600;
const BULLET_LIFE = 1.2;         // 子弹存活时间（秒）

// ==================== 医疗包 ====================
const MEDKIT_HEAL = 50;

// ==================== 敌人 ====================
const ENEMY_COUNT = 8;           // 步兵数量
const ZOMBIE_COUNT = 15;         // 丧尸数量
const ZOMBIE_GROUP_SIZE = 5;     // 丧尸成群数量

// ==================== 粒子 ====================
const PARTICLE_BULLET_IMPACT = 4;
const PARTICLE_DAMAGE = 8;
const PARTICLE_DEATH = 18;
const PARTICLE_SHOOT = 3;

// ==================== 消息提示 ====================
const MSG_DURATION = 2;          // 消息显示时间（秒）

module.exports = {
  MAP_W, MAP_H, TILE, COLS, ROWS,
  BUILDING_COUNT, TREE_COUNT, BUILDING_MIN, BUILDING_MAX,
  PLAYER_R, PLAYER_SPEED, PLAYER_MAX_HP,
  PLAYER_START_AMMO, PLAYER_START_MEDKITS,
  EXTRACT_X, EXTRACT_Y, EXTRACT_R, EXTRACT_COUNTDOWN,
  PISTOL_COOLDOWN, RIFLE_COOLDOWN, SWORD_COOLDOWN,
  PISTOL_DAMAGE, RIFLE_DAMAGE, SWORD_DAMAGE,
  SWORD_RANGE, SWORD_ARC, SWORD_SPEED_BONUS,
  PISTOL_SPREAD, RIFLE_SPREAD,
  RIFLE_MAX_AMMO, PISTOL_MAX_AMMO,
  PISTOL_RELOAD, RIFLE_RELOAD,
  BULLET_SPEED, BULLET_LIFE,
  MEDKIT_HEAL,
  ENEMY_COUNT, ZOMBIE_COUNT, ZOMBIE_GROUP_SIZE,
  PARTICLE_BULLET_IMPACT, PARTICLE_DAMAGE, PARTICLE_DEATH, PARTICLE_SHOOT,
  MSG_DURATION,
};
