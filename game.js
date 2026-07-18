/**
 * 搜打撤 — 微信小游戏版
 * 俯视角战术撤离射击游戏
 *
 * 操作说明：
 *   左侧虚拟摇杆 — 移动
 *   右侧区域触摸 — 向触摸方向攻击（远程射击 / 近战挥砍）
 *   顶部按钮 — 换弹 / 使用医疗包 / 冲刺
 *
 * 目标：搜索建筑获取物资 → 消灭敌人 → 到达绿色撤离点并坚守 3 秒
 */

// ==================== 模块引用 ====================
const C = require('./config/constants.js');
const { createState } = require('./core/state.js');
const { generateMap } = require('./core/mapGenerator.js');

const { initInput, registerInput } = require('./systems/input.js');
const { startReload, useMedkit } = require('./systems/weapon.js');
const { tryPickup } = require('./systems/pickUp.js');

const { updatePlayer } = require('./entities/player.js');
const { updateEnemies, renderEnemy } = require('./entities/enemy.js');
const { updateBullets, renderBullets } = require('./entities/bullet.js');
const { renderItems } = require('./entities/item.js');
const { updateParticles, renderParticles } = require('./entities/particle.js');

const { drawHUD } = require('./ui/hud.js');
const { drawMinimap } = require('./ui/minimap.js');
const { drawJoystick, drawButtons } = require('./ui/controls.js');
const { drawGameOver } = require('./ui/gameOver.js');

// ==================== 初始化画布 ====================
var canvas = wx.createCanvas();
var ctx = canvas.getContext('2d');

var sysInfo = wx.getSystemInfoSync();
var W = canvas.width = sysInfo.windowWidth;
var H = canvas.height = sysInfo.windowHeight;

wx.setKeepScreenOn && wx.setKeepScreenOn({ keepScreenOn: true });

// ==================== App 容器 ====================
var app = {};
app.state = null;

// ==================== 创建新游戏 ====================
function newGame() {
  var s = createState(W, H);
  initInput({ state: s });  // 直接传带 state 的对象
  generateMap(s);
  s.gameRunning = true;
  app.state = s;
}

// ==================== 输入注册（仅一次） ====================
registerInput(app, startReload, useMedkit);

// ==================== 游戏结束点击重新开始 ====================
wx.onTouchStart(function(e) {
  if (app.state && app.state.gameOver) {
    newGame();
  }
});

// ==================== 游戏主循环 ====================
var lastTime = Date.now();

setInterval(function() {
  var now = Date.now();
  var dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt > 0.1) dt = 0.1;

  try {
    update(dt);
    render();
  } catch (err) {
    // 静默容错，防止游戏循环中断
    console.log('game loop error:', err);
  }
}, 1000 / 60);

// ==================== 更新 ====================
function update(dt) {
  var state = app.state;
  if (!state || !state.gameRunning || state.gameOver) return;
  if (!state.joystick) return;

  updatePlayer(state, dt);
  updateBullets(state, dt);

  for (var i = state.items.length - 1; i >= 0; i--) {
    if (tryPickup(state, state.items[i])) {
      state.items.splice(i, 1);
    }
  }

  updateEnemies(state, dt);
  updateParticles(state, dt);

  // 消息计时
  for (var j = state.messages.length - 1; j >= 0; j--) {
    state.messages[j].time -= dt;
    state.messages[j].y -= 40 * dt;
    if (state.messages[j].time <= 0) state.messages.splice(j, 1);
  }

  // 相机跟随
  var p = state.player;
  var dx = state.joystick ? state.joystick.dx : 0;
  var dy = state.joystick ? state.joystick.dy : 0;
  state.camera.x = p.x - state.W / 2 + dx * 100;
  state.camera.y = p.y - state.H / 2 + dy * 100;
}

// ==================== 渲染 ====================
function render() {
  var state = app.state;
  if (!state) return;

  var cam = state.camera;
  var p = state.player;

  // 清屏
  ctx.fillStyle = '#2a5a2a';
  ctx.fillRect(0, 0, state.W, state.H);

  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  // ---- 地面（全地图草地底色） ----
  ctx.fillStyle = '#3a6a30';
  ctx.fillRect(0, 0, C.MAP_W, C.MAP_H);

  // ---- 道路 ----
  ctx.fillStyle = '#555';
  if (state.roads && state.roads.length) {
    state.roads.forEach(function(r) {
      ctx.fillRect(r.x, r.y, r.w, r.h);
    });
  }

  // ---- 树木 ----
  if (state.trees) {
    state.trees.forEach(function(t) {
      ctx.fillStyle = '#2a5a1a';
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1a4a0a';
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * 0.6, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ---- 建筑 ----
  if (state.buildings) {
    state.buildings.forEach(function(b) {
      ctx.fillStyle = b.color || '#c8b896';
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = '#444';
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(b.x + 4, b.y + 4, b.w - 8, b.h / 3);
      // 屋顶
      ctx.fillStyle = 'rgba(0,0,0,.08)';
      ctx.fillRect(b.x + 2, b.y + 2, b.w - 4, 6);
      // 门
      ctx.fillStyle = '#5c3a1e';
      ctx.fillRect(b.x + b.w / 2 - 5, b.y + b.h - 18, 10, 14);
      // 窗户
      ctx.fillStyle = '#87ceeb';
      ctx.fillRect(b.x + 8, b.y + b.h / 2 - 4, 10, 8);
      ctx.fillRect(b.x + b.w - 18, b.y + b.h / 2 - 4, 10, 8);
    });
  }

  // ---- 撤离点（脉冲动画） ----
  var ep = state.extractionPoint;
  if (ep) {
    var pulse = 1 + Math.sin(Date.now() / 400) * 0.3;
    ctx.fillStyle = 'rgba(0,255,0,.12)';
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, ep.r * 2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f0';
    ctx.beginPath();
    ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('撤离点', ep.x, ep.y - 55);
  }

  // ---- 地面物品 ----
  if (state.items) renderItems(ctx, state.items);

  // ---- 子弹 ----
  if (state.bullets) renderBullets(ctx, state.bullets);

  // ---- 敌人 ----
  if (state.enemies) {
    state.enemies.forEach(function(e) { renderEnemy(ctx, e); });
  }

  // ---- 玩家 ----
  if (!state.gameOver && p) {
    // 冲刺光环
    if (state.sprintOn && state.joystick && state.joystick.active) {
      ctx.fillStyle = 'rgba(255,255,255,.15)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // 剑光环
    if (p.weapon === 'sword') {
      ctx.fillStyle = 'rgba(0,255,255,.1)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    // 阴影
    ctx.fillStyle = 'rgba(0,0,0,.3)';
    ctx.beginPath();
    ctx.ellipse(p.x + 2, p.y + 3, p.r, p.r * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    // 身体
    ctx.fillStyle = p.damageFlash > 0 ? '#f44' : '#29f';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    // 瞄准线
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + Math.cos(p.angle) * p.r * 3, p.y + Math.sin(p.angle) * p.r * 3);
    ctx.stroke();
    ctx.setLineDash([]);
    // 刀光
    if (state.meleeSwing && state.meleeSwing.active) {
      var a = state.meleeSwing.angle;
      var alpha = state.meleeSwing.timer / 0.15;
      ctx.save();
      ctx.globalAlpha = alpha * 0.7;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.arc(p.x, p.y, 40, a - Math.PI / 6, a + Math.PI / 6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#0ff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  // ---- 粒子 ----
  if (state.particles) renderParticles(ctx, state.particles);

  ctx.restore();

  // ===== 屏幕空间 UI =====
  if (!state.gameOver) {
    drawHUD(ctx, state);
    drawMinimap(ctx, state);
    drawJoystick(ctx, state);
    drawButtons(ctx, state);
  } else {
    drawGameOver(ctx, state);
  }
}

// ==================== 启动 ====================
newGame();
