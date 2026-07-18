/**
 * 触控输入系统
 * 虚拟摇杆 + 射击区域 + 功能按钮
 *
 * 使用 app 容器模式：触摸事件始终通过 app.state 访问最新状态，
 * 避免 restartGame 后旧闭包引用死对象。
 */

/**
 * 初始化输入状态（每次 restartGame 调用，挂到 app.state 上）
 * @param {object} app - { state } 容器
 */
function initInput(app) {
  const state = app.state;
  const H = state.H;
  const W = state.W;

  // 虚拟摇杆
  state.joystick = {
    active: false,
    id: null,
    baseX: 120,
    baseY: H - 120,
    r: 50,
    stickX: 0,
    stickY: 0,
    dx: 0,
    dy: 0,
  };

  // 射击输入
  state.shootInput = {
    active: false,
    id: null,
    x: 0,
    y: 0,
  };

  // 按钮
  state.buttons = {
    reload:  { x: W - 90,  y: 10, w: 70, h: 36, text: '换弹' },
    medkit:  { x: W - 90,  y: 52, w: 70, h: 36, text: '医疗' },
    sprint:  { x: W - 170, y: 10, w: 70, h: 36, text: '冲刺' },
  };
}

/**
 * 注册全局触摸事件（仅调用一次）
 * 所有闭包通过 app.state 访问当前游戏状态
 * @param {object} app - { state } 容器
 * @param {function} startReloadCb
 * @param {function} useMedkitCb
 */
function registerInput(app, startReloadCb, useMedkitCb) {
  wx.onTouchStart((e) => {
    const state = app.state;
    const W = state.W;

    for (const t of e.touches) {
      const tx = t.clientX;
      const ty = t.clientY;

      // 检查按钮点击
      for (const [name, btn] of Object.entries(state.buttons)) {
        if (tx > btn.x && tx < btn.x + btn.w && ty > btn.y && ty < btn.y + btn.h) {
          if (name === 'reload') startReloadCb(state);
          if (name === 'medkit') useMedkitCb(state);
          if (name === 'sprint') state.sprintOn = !state.sprintOn;
          return;
        }
      }

      // 左侧 = 摇杆移动
      if (tx < W / 2 && !state.joystick.active) {
        state.joystick.active = true;
        state.joystick.id = t.identifier;
        state.joystick.baseX = tx;
        state.joystick.baseY = ty;
        state.joystick.stickX = tx;
        state.joystick.stickY = ty;
      }

      // 右侧 = 射击/近战
      if (tx > W / 2 && !state.shootInput.active) {
        state.shootInput.active = true;
        state.shootInput.id = t.identifier;
        state.shootInput.x = tx;
        state.shootInput.y = ty;
      }
    }
  });

  wx.onTouchMove((e) => {
    const state = app.state;

    for (const t of e.touches) {
      if (state.joystick.active && t.identifier === state.joystick.id) {
        state.joystick.stickX = t.clientX;
        state.joystick.stickY = t.clientY;
        const dx = t.clientX - state.joystick.baseX;
        const dy = t.clientY - state.joystick.baseY;
        const dist = Math.hypot(dx, dy);
        const maxDist = state.joystick.r;
        if (dist > maxDist) {
          state.joystick.dx = dx / dist;
          state.joystick.dy = dy / dist;
        } else {
          state.joystick.dx = dx / maxDist;
          state.joystick.dy = dy / maxDist;
        }
      }
      if (state.shootInput.active && t.identifier === state.shootInput.id) {
        state.shootInput.x = t.clientX;
        state.shootInput.y = t.clientY;
      }
    }
  });

  wx.onTouchEnd((e) => {
    const state = app.state;

    for (const t of e.changedTouches) {
      if (state.joystick.active && t.identifier === state.joystick.id) {
        state.joystick.active = false;
        state.joystick.id = null;
        state.joystick.dx = 0;
        state.joystick.dy = 0;
      }
      if (state.shootInput.active && t.identifier === state.shootInput.id) {
        state.shootInput.active = false;
        state.shootInput.id = null;
      }
    }
  });
}

module.exports = { initInput, registerInput };
