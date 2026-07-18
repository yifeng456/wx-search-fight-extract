/**
 * 敌人类型定义
 * 步兵（远程射击）和丧尸（近战抓挠）两种基本类型
 */

const ENEMY_TYPES = {
  /** 步兵 — 远程射击型，巡逻/察觉/追击 三状态 AI */
  soldier: {
    name: '步兵',
    type: 'ranged',
    r: 13,
    hp: 60,
    speed: 80,                     // 基础移动速度（巡逻时）
    chaseSpeedMul: 1.3,            // 追击时速度倍率
    damage: 18,                    // 子弹伤害（浮动 ±10）
    shootCooldown: 0.8,            // 射击间隔（秒）
    viewRange: 220,                // 视野范围
    chaseRange: 160,               // 进入追击距离
    attackRange: 135,              // 射击距离
    alertDuration: 1.5,            // 察觉状态持续时间
    spread: 0.08,                  // 子弹散布
    bulletSpeed: 600,
    color: '#d84',                 // 主色
    chaseColor: '#d44',            // 追击时颜色
  },

  /** 丧尸 — 近战型，漫游/察觉/冲刺/抓挠 四状态 AI */
  zombie: {
    name: '丧尸',
    type: 'melee',
    r: 12,
    hp: 40,
    speed: 60,                     // 漫游速度
    chargeSpeedMul: 1.5,           // 冲刺速度倍率
    clawDamage: 20,                // 抓挠伤害
    clawCooldown: 0.8,             // 抓挠间隔（秒）
    clawRange: 20,                 // 近战攻击距离
    viewRange: 200,                // 视野范围
    chaseRange: 300,               // 追击范围（超过此距离放弃）
    spotDelay: 0.3,                // 察觉停顿时间
    alertDuration: 2.0,            // 失去目标后追击持续时间
    color: '#4a4',                 // 主色（暗绿）
    chaseColor: '#6d6',            // 冲刺时颜色（亮绿）
    deathParticleColor: '#4a4',    // 死亡粒子颜色（绿色血液）
  },
};

module.exports = ENEMY_TYPES;
