/**
 * 虚拟摇杆 + 功能按钮渲染
 * 左侧摇杆控制移动，右侧为射击区域，顶部功能按钮
 */

const C = require('../config/constants.js');

/**
 * 渲染虚拟摇杆
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 */
function drawJoystick(ctx, state) {
  const js = state.joystick;

  // 摇杆底座
  ctx.fillStyle = 'rgba(255,255,255,.15)';
  ctx.strokeStyle = 'rgba(255,255,255,.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(js.baseX, js.baseY, js.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 摇杆头（活跃时跟随手指，否则居中）
  const sx = js.active ? js.stickX : js.baseX;
  const sy = js.active ? js.stickY : js.baseY;
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.beginPath();
  ctx.arc(sx, sy, 22, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * 渲染功能按钮
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 */
function drawButtons(ctx, state) {
  const W = state.W;
  const H = state.H;

  // 换弹 / 医疗 / 冲刺 按钮
  for (const [name, btn] of Object.entries(state.buttons)) {
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
    ctx.strokeStyle = 'rgba(255,255,255,.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(btn.text, btn.x + btn.w / 2, btn.y + btn.h / 2 + 4);
  }

  // 右侧射击区域提示
  ctx.strokeStyle = 'rgba(255,255,255,.2)';
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 5]);
  ctx.strokeRect(W / 2, 0, W / 2, H);
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(255,255,255,.15)';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('点击此处攻击', W - W / 4, H - 15);
}

module.exports = { drawJoystick, drawButtons };
