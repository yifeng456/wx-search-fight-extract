/**
 * 小地图
 * 右上角缩略图显示玩家、敌人、建筑、撤离点位置
 */

const C = require('../config/constants.js');

/**
 * 渲染小地图
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 */
function drawMinimap(ctx, state) {
  const W = state.W;
  const H = state.H;
  const mx = W - 150, my = H - 110, mw = 135, mh = 100;
  const sx = mw / C.MAP_W, sy = mh / C.MAP_H;

  // 背景
  ctx.fillStyle = 'rgba(0,0,0,.65)';
  ctx.fillRect(mx - 2, my - 2, mw + 4, mh + 4);
  ctx.fillStyle = '#1a3';
  ctx.fillRect(mx, my, mw, mh);

  // 建筑
  ctx.fillStyle = '#654';
  state.buildings.forEach(b => ctx.fillRect(mx + b.x * sx, my + b.y * sy, b.w * sx, b.h * sy));

  // 撤离点
  ctx.fillStyle = '#0f0';
  ctx.beginPath();
  ctx.arc(mx + state.extractionPoint.x * sx, my + state.extractionPoint.y * sy, 4, 0, Math.PI * 2);
  ctx.fill();

  // 敌人（步兵红色/橙色，丧尸绿色）
  state.enemies.forEach(e => {
    if (!e.alive) return;
    if (e.type === 'zombie') {
      ctx.fillStyle = e.state === 'charge' ? '#6f6' : '#4a4';
    } else {
      ctx.fillStyle = e.state === 'chase' ? '#f44' : '#f84';
    }
    ctx.fillRect(mx + e.x * sx - 2, my + e.y * sy - 2, 4, 4);
  });

  // 玩家
  ctx.fillStyle = state.player.damageFlash > 0 ? '#f44' : '#0af';
  ctx.beginPath();
  ctx.arc(mx + state.player.x * sx, my + state.player.y * sy, 3, 0, Math.PI * 2);
  ctx.fill();

  // 边框
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx - 2, my - 2, mw + 4, mh + 4);
  ctx.fillStyle = '#fff';
  ctx.font = '9px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('小地图', mx + 3, my + 11);
}

module.exports = { drawMinimap };
