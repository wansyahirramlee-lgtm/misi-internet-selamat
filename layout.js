/**
 * Pure layout and hit-testing geometry for the 720x1280 portrait canvas.
 */

export const GAME_WIDTH = 720;
export const GAME_HEIGHT = 1280;

export const TERMINAL_BOUNDS = { minY: 96, maxY: 220 };
export const OPTIONS_BOUNDS = { minY: 640, maxY: 740 };

export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function computeLayout(config = {}) {
  const layoutCfg = config.layout || {};
  const terminalY = clamp(
    typeof layoutCfg.terminalY === 'number' ? layoutCfg.terminalY : 110,
    TERMINAL_BOUNDS.minY,
    TERMINAL_BOUNDS.maxY
  );
  const optionsY = clamp(
    typeof layoutCfg.optionsY === 'number' ? layoutCfg.optionsY : 690,
    OPTIONS_BOUNDS.minY,
    OPTIONS_BOUNDS.maxY
  );

  const terminalRect = {
    x: 40,
    y: terminalY,
    w: 640,
    h: 510
  };

  const optionHeight = 108;
  const optionGap = 20;
  const optionRects = [0, 1, 2].map((i) => ({
    x: 40,
    y: optionsY + i * (optionHeight + optionGap),
    w: 640,
    h: optionHeight
  }));

  const optionsDeckRect = {
    x: 40,
    y: optionsY,
    w: 640,
    h: 3 * optionHeight + 2 * optionGap
  };

  const nextButtonRect = {
    x: 120,
    y: 1104,
    w: 480,
    h: 108
  };

  return {
    terminalRect,
    optionRects,
    optionsDeckRect,
    nextButtonRect
  };
}

export function pointInRect(px, py, rect) {
  return (
    px >= rect.x &&
    px <= rect.x + rect.w &&
    py >= rect.y &&
    py <= rect.y + rect.h
  );
}
