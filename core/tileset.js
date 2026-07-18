/**
 * 瓦片纹理生成器
 * 启动时在隐藏 Canvas 上编程生成所有瓦片和精灵纹理，
 * 渲染循环通过 drawImage() 贴图获得像素艺术风格的视觉效果。
 *
 * 零外部依赖、包体积零增长、加载零延迟。
 */

const C = require('../config/constants.js');

/** 瓦片尺寸（与 TILE 常量一致） */
const TW = C.TILE;   // 40
const TH = C.TILE;

// ==================== 瓦片索引 ====================
const TILE = {
  GRASS_0:  0,    // 草地变体
  GRASS_1:  1,
  GRASS_2:  2,
  GRASS_3:  3,
  ROAD_H:   4,    // 水平道路
  ROAD_V:   5,    // 垂直道路
  ROAD_X:   6,    // 十字路口
  DIRT_0:   7,    // 泥地变体
  DIRT_1:   8,
};

/** 精灵索引 */
const SPRITE = {
  TREE_0:   0,
  TREE_1:   1,
  BUILDING: 2,
  EXTRACT:  3,
};

// ==================== 每行列的瓦片数 ====================
const TILES_PER_ROW = 8;

/**
 * 生成完整 Tileset
 * @returns {{ canvas: Canvas, ctx: CanvasRenderingContext2D, tw: number, th: number }}
 */
function generateTileset() {
  // 创建隐藏画布
  const sprCanvas = wx.createCanvas();
  const sprCtx = sprCanvas.getContext('2d');

  // 画布尺寸：8列 × 3行瓦片 + 4个精灵
  const cols = TILES_PER_ROW;
  const tileRows = 2;
  const spriteRows = 2;
  const totalRows = tileRows + spriteRows;
  sprCanvas.width = cols * TW;
  sprCanvas.height = totalRows * TH;

  // ====== 第 0 行：草地变体 + 道路 ======
  drawGrassTile(sprCtx, 0, 0, TW, TH, '#4a8c3f', '#3d7534'); // GRASS_0
  drawGrassTile(sprCtx, 1, 0, TW, TH, '#4d9142', '#407a37'); // GRASS_1
  drawGrassTile(sprCtx, 2, 0, TW, TH, '#47873c', '#3b7031'); // GRASS_2
  drawGrassTile(sprCtx, 3, 0, TW, TH, '#509545', '#43803a'); // GRASS_3
  drawRoadHTile(sprCtx, 4, 0, TW, TH);                        // ROAD_H
  drawRoadVTile(sprCtx, 5, 0, TW, TH);                        // ROAD_V
  drawRoadXTile(sprCtx, 6, 0, TW, TH);                        // ROAD_X
  drawDirtTile(sprCtx, 7, 0, TW, TH, '#8b7355', '#7a6348');  // DIRT_0

  // ====== 第 1 行：更多变体 ======
  drawDirtTile(sprCtx, 0, 1, TW, TH, '#917a5c', '#806a4f');  // DIRT_1
  // 其余暂留空

  // ====== 第 2 行：精灵（树木） ======
  drawTreeSprite(sprCtx, 0, 2, TW, TH, '#2d7a2d', '#1a5a1a');  // TREE_0
  drawTreeSprite(sprCtx, 1, 2, TW, TH, '#358535', '#1f6a1f');  // TREE_1

  // ====== 第 2 行剩余：精灵（建筑、撤离点） ======
  drawBuildingSprite(sprCtx, 2, 2, TW, TH);   // BUILDING  (index=2, col=2 row=2)
  drawExtractSprite(sprCtx, 3, 2, TW, TH);    // EXTRACT   (index=3, col=3 row=2)

  return { canvas: sprCanvas, ctx: sprCtx, tw: TW, th: TH };
}

// ==================== 瓦片绘制函数 ====================

/** 草地瓦片（带随机纹理） */
function drawGrassTile(ctx, col, row, w, h, baseColor, darkColor) {
  const x = col * w, y = row * h;
  ctx.fillStyle = baseColor;
  ctx.fillRect(x, y, w, h);

  // 随机草叶纹理
  const seed = col * 100 + row * 37;
  for (let i = 0; i < 18; i++) {
    const sx = x + pseudoRandom(seed + i * 3) * w;
    const sy = y + pseudoRandom(seed + i * 7 + 1) * h;
    const size = 1 + pseudoRandom(seed + i * 11 + 2) * 3;
    ctx.fillStyle = pseudoRandom(seed + i * 5 + 3) > 0.5 ? darkColor : lightenColor(baseColor, 20);
    ctx.fillRect(sx, sy, size, size);
  }
}

/** 水平道路 */
function drawRoadHTile(ctx, col, row, w, h) {
  const x = col * w, y = row * h;
  // 路面
  ctx.fillStyle = '#6b6b6b';
  ctx.fillRect(x, y, w, h);
  // 沥青纹理
  for (let i = 0; i < 10; i++) {
    const dx = x + Math.random() * w;
    const dy = y + Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? '#5e5e5e' : '#787878';
    ctx.fillRect(dx, dy, 2 + Math.random() * 3, 1 + Math.random() * 2);
  }
  // 中央虚线
  ctx.fillStyle = '#ff0';
  ctx.fillRect(x, y + h / 2 - 1, w, 2);
  ctx.fillStyle = '#6b6b6b';
  for (let dx = 0; dx < w; dx += 10) {
    ctx.fillRect(x + dx, y + h / 2 - 1, 5, 2);
  }
  // 路缘
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(x, y, w, 2);
  ctx.fillRect(x, y + h - 2, w, 2);
}

/** 垂直道路 */
function drawRoadVTile(ctx, col, row, w, h) {
  const x = col * w, y = row * h;
  ctx.fillStyle = '#6b6b6b';
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 10; i++) {
    const dx = x + Math.random() * w;
    const dy = y + Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? '#5e5e5e' : '#787878';
    ctx.fillRect(dx, dy, 2 + Math.random() * 3, 1 + Math.random() * 2);
  }
  // 中央虚线
  ctx.fillStyle = '#ff0';
  ctx.fillRect(x + w / 2 - 1, y, 2, h);
  ctx.fillStyle = '#6b6b6b';
  for (let dy = 0; dy < h; dy += 10) {
    ctx.fillRect(x + w / 2 - 1, y + dy, 2, 5);
  }
  // 路缘
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(x, y, 2, h);
  ctx.fillRect(x + w - 2, y, 2, h);
}

/** 十字路口 */
function drawRoadXTile(ctx, col, row, w, h) {
  const x = col * w, y = row * h;
  ctx.fillStyle = '#6b6b6b';
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 8; i++) {
    const dx = x + Math.random() * w;
    const dy = y + Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? '#5e5e5e' : '#787878';
    ctx.fillRect(dx, dy, 2, 1.5);
  }
  // 交叉标记
  ctx.fillStyle = '#4a4a4a';
  ctx.fillRect(x, y, 2, h);
  ctx.fillRect(x + w - 2, y, 2, h);
  ctx.fillRect(x, y, w, 2);
  ctx.fillRect(x, y + h - 2, w, 2);
}

/** 泥地 */
function drawDirtTile(ctx, col, row, w, h, baseColor, darkColor) {
  const x = col * w, y = row * h;
  ctx.fillStyle = baseColor;
  ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 14; i++) {
    const dx = x + Math.random() * w;
    const dy = y + Math.random() * h;
    ctx.fillStyle = Math.random() > 0.5 ? darkColor : lightenColor(baseColor, 15);
    ctx.fillRect(dx, dy, 2 + Math.random() * 4, 1.5 + Math.random() * 3);
  }
}

// ==================== 精灵绘制函数 ====================

/** 树木精灵 */
function drawTreeSprite(ctx, col, row, w, h, crownColor, darkCrown) {
  const cx = col * w + w / 2;
  const cy = row * h + h / 2;
  const r = w * 0.4;

  // 树干
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(cx - 3, cy, 6, h * 0.35);

  // 树冠（3 层圆叠加）
  ctx.fillStyle = crownColor;
  ctx.beginPath();
  ctx.arc(cx, cy - 2, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = darkCrown;
  ctx.beginPath();
  ctx.arc(cx - 4, cy - 3, r * 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = lightenColor(crownColor, 30);
  ctx.beginPath();
  ctx.arc(cx + 5, cy - 6, r * 0.5, 0, Math.PI * 2);
  ctx.fill();
}

/** 建筑精灵（占据 1 个瓦片） */
function drawBuildingSprite(ctx, col, row, w, h) {
  const x = col * w, y = row * h;
  const pad = 4;

  // 阴影
  ctx.fillStyle = 'rgba(0,0,0,.3)';
  ctx.fillRect(x + pad + 2, y + pad + 2, w - pad * 2, h - pad * 2);

  // 墙体
  ctx.fillStyle = '#d4c5a9';
  ctx.fillRect(x + pad, y + pad, w - pad * 2, h - pad * 2);

  // 屋顶（暗色三角效果用梯形替代）
  ctx.fillStyle = '#8b4513';
  ctx.fillRect(x + pad - 1, y + pad, w - pad * 2 + 2, 6);

  // 门
  ctx.fillStyle = '#5c3a1e';
  ctx.fillRect(cx(x, w) - 4, y + h - pad - 14, 8, 12);

  // 窗户
  ctx.fillStyle = '#87ceeb';
  ctx.fillRect(x + pad + 4, y + pad + 10, 7, 6);
  ctx.fillRect(x + w - pad - 11, y + pad + 10, 7, 6);
  // 窗框
  ctx.strokeStyle = '#5c3a1e';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + pad + 4, y + pad + 10, 7, 6);
  ctx.strokeRect(x + w - pad - 11, y + pad + 10, 7, 6);

  // 墙壁纹理
  ctx.fillStyle = 'rgba(0,0,0,.05)';
  for (let iy = pad + 8; iy < h - pad - 6; iy += 4) {
    ctx.fillRect(x + pad + 1, y + iy, w - pad * 2 - 2, 1);
  }
}

/** 撤离点信标 */
function drawExtractSprite(ctx, col, row, w, h) {
  const cx = col * w + w / 2;
  const cy = row * h + h / 2;
  const r = w * 0.42;

  // 光晕
  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 2);
  grad.addColorStop(0, 'rgba(0,255,0,.35)');
  grad.addColorStop(1, 'rgba(0,255,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);

  // 底座
  ctx.fillStyle = '#555';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
  ctx.fill();

  // 绿色信标
  ctx.fillStyle = '#0f0';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.5, 0, Math.PI * 2);
  ctx.fill();

  // H 字母
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', cx, cy + 1);

  // 箭头向上
  ctx.fillStyle = '#0f0';
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.8);
  ctx.lineTo(cx - 4, cy - r * 0.5);
  ctx.lineTo(cx + 4, cy - r * 0.5);
  ctx.closePath();
  ctx.fill();
}

// ==================== 渲染辅助 ====================

/**
 * 从 spritesheet 绘制单个瓦片
 */
function drawTile(ctx, ts, tileIndex, dx, dy, dw, dh) {
  const col = tileIndex % TILES_PER_ROW;
  const row = Math.floor(tileIndex / TILES_PER_ROW);
  ctx.drawImage(
    ts.canvas,
    col * TW, row * TH, TW, TH,
    dx, dy, dw || TW, dh || TH
  );
}

/**
 * 从 spritesheet 绘制精灵（自由位置，非网格对齐）
 */
function drawSprite(ctx, ts, spriteIndex, dx, dy, dw, dh) {
  const spriteRow = 2; // 精灵从第 2 行开始
  const col = spriteIndex % TILES_PER_ROW;
  const row = spriteRow + Math.floor(spriteIndex / TILES_PER_ROW);
  ctx.drawImage(
    ts.canvas,
    col * TW, row * TH, TW, TH,
    dx - (dw || TW) / 2, dy - (dh || TH) / 2, dw || TW, dh || TH
  );
}

// ==================== 工具函数 ====================

function cx(x, w) { return x + w / 2; }

function pseudoRandom(seed) {
  const s = Math.sin(seed * 127.1) * 43758.5453;
  return s - Math.floor(s);
}

function lightenColor(hex, percent) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.min(255, (num >> 16) + percent);
  const g = Math.min(255, ((num >> 8) & 0xff) + percent);
  const b = Math.min(255, (num & 0xff) + percent);
  return `rgb(${r},${g},${b})`;
}

module.exports = {
  TILE,
  SPRITE,
  TILES_PER_ROW,
  TW,
  TH,
  generateTileset,
  drawTile,
  drawSprite,
};
