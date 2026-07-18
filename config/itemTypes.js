/**
 * 物品类型定义
 * 地面可拾取物品的属性表
 */

const ITEM_TYPES = {
  /** 弹药箱 — 补充当前武器弹药 */
  ammo: {
    name: '弹药箱',
    color: '#f90',
    icon: 'A',
    r: 10,
    ammo: 20,
    desc: '补充 20 发弹药',
  },

  /** 医疗包 — 回复生命值 */
  medkit: {
    name: '医疗包',
    color: '#f44',
    icon: '+',
    r: 10,
    heal: 50,
    desc: '回复 50 点生命值',
  },

  /** 突击步枪 — 替换当前武器 */
  rifle: {
    name: '突击步枪',
    color: '#0cf',
    icon: 'R',
    r: 10,
    weapon: 'rifle',
    desc: '高射速、大弹容量',
  },

  /** 剑 — 近战武器，移速提升 */
  sword: {
    name: '剑',
    color: '#0ff',
    icon: 'S',
    r: 10,
    weapon: 'sword',
    desc: '近战高伤、移速提升',
  },

  /** 金色贵重品 — 高价值，撤离后转化为大量分数 */
  treasure: {
    name: '金色贵重品',
    color: '#fd0',
    icon: '$',
    r: 10,
    treasure: true,
    value: 500,
    desc: '撤离后获得 500 分',
  },
};

module.exports = ITEM_TYPES;
