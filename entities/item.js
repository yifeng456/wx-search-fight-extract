/**
 * 物品渲染
 * 地面物品的视觉表现
 */

/**
 * 渲染所有地面物品
 * @param {CanvasRenderingContext2D} ctx
 * @param {object[]} items
 */
function renderItems(ctx, items) {
  items.forEach(it => {
    // 金色贵重品 — 光晕效果
    if (it.treasure) {
      const glow = 1 + Math.sin(Date.now() / 300) * 0.3;
      ctx.fillStyle = `rgba(255,220,0,${0.12 * glow})`;
      ctx.beginPath();
      ctx.arc(it.x, it.y, it.r * 2 * glow, 0, Math.PI * 2);
      ctx.fill();
    }

    // 物品圆底
    ctx.fillStyle = it.color;
    ctx.beginPath();
    ctx.arc(it.x, it.y, it.r, 0, Math.PI * 2);
    ctx.fill();

    // 物品图标
    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(it.icon, it.x, it.y + 4);
  });
}

module.exports = { renderItems };
