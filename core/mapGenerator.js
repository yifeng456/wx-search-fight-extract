/**
 * 程序化地图生成
 * 生成瓦片网格 + 道路 + 建筑 + 树木 + 物品 + 敌人（步兵 + 丧尸）
 */

const C = require('../config/constants.js');
const IT = require('../config/itemTypes.js');
const ET = require('../config/enemyTypes.js');
const { TILE: TL } = require('./tileset.js');

/**
 * 判断点位是否在道路上（基于矩形道路定义）
 */
function onRoad(x, y, roads) {
  return roads.some(r =>
    x > r.x - 10 && x < r.x + r.w + 10 && y > r.y - 10 && y < r.y + r.h + 10
  );
}

/**
 * 判断点位是否在建筑内
 */
function inBuilding(x, y, buildings) {
  return buildings.some(b =>
    x > b.x - 10 && x < b.x + b.w + 10 && y > b.y - 10 && y < b.y + b.h + 10
  );
}

/**
 * 生成完整地图
 * @param {object} state - 游戏状态
 */
function generateMap(state) {
  const buildings = [];
  const trees = [];
  const roads = [];

  // ===== 主干道矩形定义（用于碰撞检测和AI导航） =====
  const roadH1Y = Math.floor(C.COLS / 2) * C.TILE;
  const roadH2Y = Math.floor(C.COLS / 3) * C.TILE;
  const roadV1X = Math.floor(C.ROWS / 2) * C.TILE;

  // 水平道路
  for (let y = 0; y < C.COLS; y++) {
    roads.push({ x: roadV1X, y: y * C.TILE, w: 80, h: C.TILE });
    roads.push({ x: roadH2Y, y: y * C.TILE, w: 60, h: C.TILE });
  }
  // 垂直道路
  for (let x = 0; x < C.ROWS; x++) {
    roads.push({ x: x * C.TILE, y: roadH1Y, w: C.TILE, h: 80 });
  }

  // ===== 生成瓦片网格 =====
  // 先确定每个格子的瓦片类型
  const tileGrid = [];
  for (let row = 0; row < C.ROWS; row++) {
    tileGrid[row] = [];
    for (let col = 0; col < C.COLS; col++) {
      const cx = col * C.TILE + C.TILE / 2;
      const cy = row * C.TILE + C.TILE / 2;

      // 检测是否在道路上
      const onH1 = (cy >= roadH1Y && cy < roadH1Y + 80);
      const onH2 = (cy >= roadH2Y && cy < roadH2Y + 60);
      const onV1 = (cx >= roadV1X && cx < roadV1X + 80);
      const onV2 = (cx >= roadH2Y && cx < roadH2Y + 60);

      if (onV1 && onH1) {
        // 十字路口
        tileGrid[row][col] = TL.ROAD_X;
      } else if (onV1 || onV2) {
        tileGrid[row][col] = TL.ROAD_V;
      } else if (onH1 || onH2) {
        tileGrid[row][col] = TL.ROAD_H;
      } else {
        // 草地随机变体
        tileGrid[row][col] = [TL.GRASS_0, TL.GRASS_0, TL.GRASS_1, TL.GRASS_2, TL.GRASS_0, TL.GRASS_1, TL.GRASS_2, TL.GRASS_3][
          Math.floor(Math.random() * 8)
        ];
      }
    }
  }

  // ===== 撤离点（左上角） =====
  state.extractionPoint = { x: C.EXTRACT_X, y: C.EXTRACT_Y, r: C.EXTRACT_R };

  // ===== 建筑 =====
  for (let i = 0; i < C.BUILDING_COUNT; i++) {
    const bw = C.BUILDING_MIN + Math.random() * (C.BUILDING_MAX - C.BUILDING_MIN);
    const bh = C.BUILDING_MIN + Math.random() * (C.BUILDING_MAX - C.BUILDING_MIN);
    const bx = 60 + Math.random() * (C.MAP_W - 120);
    const by = 60 + Math.random() * (C.MAP_H - 120);

    if (roads.some(r =>
      bx + bw > r.x && bx < r.x + r.w && by + bh > r.y && by < r.y + r.h
    )) continue;
    if (Math.hypot(bx - C.EXTRACT_X, by - C.EXTRACT_Y) < 200) continue;
    if (Math.hypot(bx - state.player.x, by - state.player.y) < 300) continue;

    // 标记建筑占用的瓦片为泥地
    const col0 = Math.floor(bx / C.TILE);
    const col1 = Math.floor((bx + bw) / C.TILE);
    const row0 = Math.floor(by / C.TILE);
    const row1 = Math.floor((by + bh) / C.TILE);
    for (let r = row0; r <= row1 && r < C.ROWS; r++) {
      for (let c = col0; c <= col1 && c < C.COLS; c++) {
        if (tileGrid[r][c] >= TL.GRASS_0 && tileGrid[r][c] <= TL.GRASS_3) {
          tileGrid[r][c] = TL.DIRT_0; // 建筑脚下泥地
        }
      }
    }

    buildings.push({
      x: bx, y: by, w: bw, h: bh,
      color: `hsl(${30 + Math.random() * 20}, 20%, ${60 + Math.random() * 20}%)`,
      hasLoot: Math.random() < 0.7,
    });
  }

  // ===== 树木 =====
  for (let i = 0; i < C.TREE_COUNT; i++) {
    const tx = 40 + Math.random() * (C.MAP_W - 80);
    const ty = 40 + Math.random() * (C.MAP_H - 80);
    if (!inBuilding(tx, ty, buildings) && !onRoad(tx, ty, roads)) {
      trees.push({ x: tx, y: ty, r: 8 + Math.random() * 10, variant: Math.random() > 0.5 ? 0 : 1 });
    }
  }

  // ===== 物品生成 =====
  const items = [];
  buildings.filter(b => b.hasLoot).forEach(b => {
    const rand = Math.random();
    let it;
    if (rand < 0.25) {
      it = Object.assign({}, IT.ammo, { x: b.x + 20 + Math.random() * (b.w - 40), y: b.y + 20 + Math.random() * (b.h - 40) });
    } else if (rand < 0.55) {
      it = Object.assign({}, IT.medkit, { x: b.x + 20 + Math.random() * (b.w - 40), y: b.y + 20 + Math.random() * (b.h - 40) });
    } else if (rand < 0.75) {
      it = Object.assign({}, IT.rifle, { x: b.x + 20 + Math.random() * (b.w - 40), y: b.y + 20 + Math.random() * (b.h - 40) });
    } else if (rand < 0.90) {
      it = Object.assign({}, IT.sword, { x: b.x + 20 + Math.random() * (b.w - 40), y: b.y + 20 + Math.random() * (b.h - 40) });
    } else {
      it = Object.assign({}, IT.treasure, { x: b.x + 20 + Math.random() * (b.w - 40), y: b.y + 20 + Math.random() * (b.h - 40) });
    }
    items.push(it);
  });

  // ===== 步兵生成 =====
  const enemies = [];
  const soldierDef = ET.soldier;
  const soldierSpawns = [
    { x: 1200, y: 800 }, { x: 1800, y: 1200 }, { x: 2200, y: 1800 },
    { x: 800, y: 1500 }, { x: 1500, y: 2200 }, { x: 2500, y: 900 },
    { x: 1000, y: 2500 }, { x: 2000, y: 600 },
  ];
  soldierSpawns.forEach((sp, idx) => {
    if (idx >= C.ENEMY_COUNT) return;
    enemies.push({
      x: sp.x, y: sp.y,
      r: soldierDef.r,
      speed: soldierDef.speed + Math.random() * 45,
      hp: soldierDef.hp, maxHp: soldierDef.hp,
      type: 'soldier',
      state: 'patrol',
      angle: Math.random() * Math.PI * 2,
      patrolTarget: { x: sp.x + (Math.random() - 0.5) * 400, y: sp.y + (Math.random() - 0.5) * 400 },
      alertTimer: 0,
      shootTimer: 0,
      shootCooldown: soldierDef.shootCooldown + Math.random() * 0.4,
      viewRange: soldierDef.viewRange,
      chaseRange: soldierDef.chaseRange,
      attackRange: soldierDef.attackRange,
      spread: soldierDef.spread,
      alive: true,
    });
  });

  // ===== 丧尸生成（野外成群分布） =====
  const zombieDef = ET.zombie;
  const zombieCount = C.ZOMBIE_COUNT;
  const groupCount = Math.ceil(zombieCount / C.ZOMBIE_GROUP_SIZE);

  for (let g = 0; g < groupCount; g++) {
    let gx, gy;
    for (let attempt = 0; attempt < 20; attempt++) {
      gx = 100 + Math.random() * (C.MAP_W - 200);
      gy = 100 + Math.random() * (C.MAP_H - 200);
      if (!inBuilding(gx, gy, buildings) && !onRoad(gx, gy, roads)) break;
    }

    const groupSize = Math.min(C.ZOMBIE_GROUP_SIZE, zombieCount - enemies.filter(e => e.type === 'zombie').length);
    for (let j = 0; j < groupSize; j++) {
      enemies.push({
        x: gx + (Math.random() - 0.5) * 120,
        y: gy + (Math.random() - 0.5) * 120,
        r: zombieDef.r,
        hp: zombieDef.hp, maxHp: zombieDef.hp,
        speed: zombieDef.speed + Math.random() * 30,
        type: 'zombie',
        state: 'wander',
        angle: Math.random() * Math.PI * 2,
        wanderTarget: {
          x: gx + (Math.random() - 0.5) * 200,
          y: gy + (Math.random() - 0.5) * 200,
        },
        alertTimer: 0,
        clawTimer: 0,
        clawCooldown: zombieDef.clawCooldown,
        viewRange: zombieDef.viewRange,
        chaseRange: zombieDef.chaseRange,
        clawRange: zombieDef.clawRange,
        alive: true,
      });
    }
  }

  // ===== 写入 state =====
  state.tileGrid = tileGrid;
  state.buildings = buildings;
  state.trees = trees;
  state.roads = roads;
  state.items = items;
  state.enemies = enemies;
}

module.exports = { generateMap, inBuilding, onRoad };
