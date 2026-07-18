/**
 * 游戏结算画面
 * 撤离成功 / 死亡 两种结局的 UI
 */

/**
 * 渲染游戏结算画面
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} state
 */
function drawGameOver(ctx, state) {
  const W = state.W;
  const H = state.H;

  // 半透明遮罩
  ctx.fillStyle = 'rgba(0,0,0,.75)';
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';

  if (state.gameResult === 'win') {
    // 撤离成功
    ctx.fillStyle = '#4f4';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('任务完成！', W / 2, H / 2 - 30);
    ctx.fillText('成功撤离', W / 2, H / 2 + 10);

    // 安全物品加分提示
    if (state.player.secureBag && state.player.secureBag.value) {
      ctx.fillStyle = '#fd0';
      ctx.font = '14px sans-serif';
      ctx.fillText(`贵重品 +${state.player.secureBag.value} 分`, W / 2, H / 2 + 36);
    }
  } else {
    // 任务失败
    ctx.fillStyle = '#f33';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText('任务失败', W / 2, H / 2 - 10);

    // 安全物品保留提示
    if (state.player.secureBag) {
      ctx.fillStyle = '#fd0';
      ctx.font = '14px sans-serif';
      ctx.fillText(`安全背包中的贵重品已保留`, W / 2, H / 2 + 20);
    }
  }

  // 统计数据
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  ctx.fillText(`击杀: ${state.kills}  得分: ${state.score}`, W / 2, H / 2 + 60);
  ctx.font = '14px sans-serif';
  ctx.fillText('点击屏幕重新开始', W / 2, H / 2 + 90);

  // 分享按钮（仅微信环境有效）
  ctx.fillStyle = '#0a0';
  const sbx = W / 2 - 60, sby = H / 2 + 108, sbw = 120, sbh = 36;
  ctx.fillRect(sbx, sby, sbw, sbh);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('分享给好友', W / 2, sby + 25);
}

module.exports = { drawGameOver };
