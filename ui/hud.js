/**
 * HUD 界面
 * 血量条、弹药、武器、医疗包、冲刺状态、击杀分数、撤离倒计时、消息提示
 */

const C = require('../config/constants.js');
const WT = require('../config/weaponTypes.js');

/**
 * 渲染 HUD
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 */
function drawHUD(ctx, state) {
  const W = state.W;
  const H = state.H;
  const p = state.player;

  // ===== 血量条 =====
  const hx = 10, hy = 10, hw = 180, hh = 18;
  ctx.fillStyle = '#333';
  ctx.fillRect(hx, hy, hw, hh);
  const r = p.hp / p.maxHp;
  ctx.fillStyle = r > 0.5 ? '#4f4' : r > 0.25 ? '#fa0' : '#f33';
  ctx.fillRect(hx, hy, hw * Math.max(0, r), hh);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.strokeRect(hx, hy, hw, hh);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`HP ${Math.ceil(p.hp)}`, hx + hw / 2, hy + 14);

  // ===== 武器信息 =====
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px sans-serif';
  const cfg = WT[p.weapon];
  const wName = cfg ? cfg.name : '未知';
  const reloadText = p.reloading ? '换弹...' : (cfg && cfg.type === 'melee' ? '∞' : p.ammo + '/' + p.maxAmmo);
  ctx.fillText(`${wName} | ${reloadText}`, 10, 48);

  // ===== 医疗包 =====
  ctx.fillText(`医疗 ×${p.medkits}`, 10, 66);

  // ===== 冲刺状态 =====
  if (state.sprintOn) {
    ctx.fillStyle = '#0ff';
    ctx.fillText('冲刺 ON', 10, 84);
  }

  // ===== 剑移速加成提示 =====
  if (p.weapon === 'sword') {
    ctx.fillStyle = '#0ff';
    ctx.fillText('移速 UP', 10, 84 + (state.sprintOn ? 18 : 0));
  }

  // ===== 击杀 + 分数 =====
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'right';
  ctx.fillText(`击杀:${state.kills} 分:${state.score}`, W - 10, 20);

  // ===== 安全背包 =====
  if (p.secureBag) {
    ctx.fillStyle = '#fd0';
    ctx.fillText(`贵重品:${p.secureBag.value}分`, W - 10, 40);
  }

  // ===== 撤离倒计时 =====
  if (p.extracting) {
    const remain = Math.max(0, Math.ceil(p.extractTimer));
    ctx.fillStyle = '#0f0';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`撤离中... ${remain}`, W / 2, H / 2 - 10);
  } else {
    // 撤离距离提示
    const ep = state.extractionPoint;
    const dte = Math.hypot(p.x - ep.x, p.y - ep.y);
    if (dte < 300) {
      const alpha = 0.5 + Math.sin(Date.now() / 300) * 0.3;
      ctx.fillStyle = `rgba(0,255,0,${alpha})`;
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(`撤离点 ${Math.floor(dte)}m`, W / 2, 40);
    }
  }

  // ===== 消息提示 =====
  ctx.textAlign = 'center';
  state.messages.forEach((m, i) => {
    const a = Math.min(1, m.time / 0.5);
    ctx.fillStyle = resolveColor(m.color, a);
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(m.text, W / 2, H / 2 - 60 - i * 22 + m.y);
  });
}

/**
 * 解析颜色字符串为 rgba
 */
function resolveColor(color, alpha) {
  const map = {
    '#0f0': `rgba(0,255,0,${alpha})`,
    '#f00': `rgba(255,0,0,${alpha})`,
    '#ff0': `rgba(255,255,0,${alpha})`,
    '#f90': `rgba(255,150,0,${alpha})`,
    '#f44': `rgba(255,68,68,${alpha})`,
    '#4f4': `rgba(68,255,68,${alpha})`,
    '#f33': `rgba(255,51,51,${alpha})`,
    '#f66': `rgba(255,102,102,${alpha})`,
    '#0cf': `rgba(0,204,255,${alpha})`,
    '#fd0': `rgba(255,220,0,${alpha})`,
    '#999': `rgba(153,153,153,${alpha})`,
  };
  if (map[color]) return map[color];
  return `rgba(255,255,255,${alpha})`;
}

module.exports = { drawHUD };
